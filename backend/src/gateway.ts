import { createHash } from 'node:crypto';
import { transaction } from './db.js';
import { assertSingleActivePlan } from './entitlements.js';
import { HttpError } from './http.js';
import { failure, kroomoney, KroomoneyError, sourceApplication } from './kroomoney.js';
import { notify, notifyAdmins } from './notify.js';
import { db } from './store.js';
import type { GatewayPayment, Order } from './types.js';

/**
 * Pembayaran online lewat Kroomoney untuk pesanan paket.
 *
 * Bukti lunas HANYA dari webhook bertanda tangan valid atau
 * GET /payments/gateway/status (data.paid === true) — tidak pernah dari return_url.
 */

const METODE_RE = /^[A-Za-z0-9_.-]{1,30}$/;
const MAX_REF_LAMA = 10;

/** Pesan ramah untuk galat Kroomoney; detail teknis hanya di log server. */
export function toHttpError(err: unknown): unknown {
  if (!(err instanceof KroomoneyError)) return err;
  switch (err.code) {
    case 'PAYMENT_METHOD_REQUIRED':
      return new HttpError(400, 'Pilih metode pembayaran terlebih dahulu.');
    case 'PAYMENT_METHOD_UNAVAILABLE':
      return new HttpError(400, 'Metode pembayaran ini sedang tidak tersedia. Pilih metode lain.');
    case 'INVALID_AMOUNT':
      return new HttpError(400, 'Nominal pesanan tidak bisa dibayar secara online.');
    case 'GATEWAY_NOT_CONFIGURED':
    case 'NOT_CONFIGURED':
    case 'MAINTENANCE':
      return new HttpError(503, 'Pembayaran online sedang tidak tersedia. Silakan bayar lewat QRIS/transfer manual.');
  }
  if (err.status === 429) return new HttpError(429, 'Terlalu banyak permintaan pembayaran. Coba lagi sebentar.');
  return new HttpError(502, 'Layanan pembayaran sedang bermasalah. Coba lagi beberapa saat.');
}

/** "ord-abc123" + percobaan 2 → "ord-abc123-k2". */
const refFor = (orderId: string, percobaan: number) => `${orderId}-k${percobaan}`;

/** Ambil id pesanan dari ref tagihan, lalu pastikan ref memang milik pesanan itu. */
async function orderForRef(ref: string): Promise<Order | undefined> {
  const m = /^(ord-[a-z0-9]+)-k\d{1,6}$/.exec(ref);
  if (!m) return undefined;
  const order = await db.orders.get(m[1]);
  const g = order?.gateway;
  if (!order || !g || (g.ref !== ref && !(g.refLama || []).includes(ref))) return undefined;
  return order;
}

// ---------------------------------------------------------------------------
// Daftar metode
// ---------------------------------------------------------------------------

export interface GatewayMethod {
  code: string;
  name: string;
  image?: string;
  group?: string | null;
  fee: number;
  total: number;
}

const methodCache = new Map<number, { at: number; data: { sandbox: boolean; methods: GatewayMethod[] } }>();

/** Metode gateway untuk nominal tertentu (di-cache 5 menit agar hemat rate limit). */
export async function gatewayMethods(amount: number): Promise<{ sandbox: boolean; methods: GatewayMethod[] }> {
  const hit = methodCache.get(amount);
  if (hit && Date.now() - hit.at < 5 * 60_000) return hit.data;
  const res = await kroomoney('GET', `/payments/gateway/methods?amount=${encodeURIComponent(String(amount))}`);
  if (res.status !== 200) throw failure(res);
  const list: unknown[] = Array.isArray(res.body?.data?.methods) ? res.body.data.methods : [];
  const methods = list
    .map((m: any) => ({
      code: String(m?.code ?? ''),
      name: String(m?.name ?? m?.code ?? '').slice(0, 80),
      image: typeof m?.image === 'string' && /^https:\/\//.test(m.image) ? m.image.slice(0, 500) : undefined,
      group: typeof m?.group === 'string' ? m.group.slice(0, 40) : null,
      fee: Number.isFinite(Number(m?.fee)) ? Number(m.fee) : 0,
      total: Number.isFinite(Number(m?.total_amount)) ? Number(m.total_amount) : amount,
    }))
    .filter((m) => METODE_RE.test(m.code));
  const data = { sandbox: Boolean(res.body?.data?.sandbox), methods };
  if (methodCache.size > 50) methodCache.clear();
  methodCache.set(amount, { at: Date.now(), data });
  return data;
}

// ---------------------------------------------------------------------------
// Buat tagihan
// ---------------------------------------------------------------------------

/** Tanggal jatuh tempo (besok, waktu Jakarta) dalam format YYYY-MM-DD. */
const dueDate = () => new Date(Date.now() + 7 * 3600_000 + 24 * 3600_000).toISOString().slice(0, 10);

/**
 * Buat (atau pakai ulang) tagihan gateway untuk pesanan. Mengembalikan pesanan
 * yang sudah menyimpan URL bayar. Tagihan lama dibatalkan bila nominal/metode berubah.
 */
export async function createGatewayPayment(order: Order, metodeInput: unknown, returnUrl: string): Promise<Order> {
  const metode = typeof metodeInput === 'string' && metodeInput.trim() ? metodeInput.trim() : undefined;
  if (metode && !METODE_RE.test(metode)) throw new HttpError(400, 'Metode pembayaran tidak valid.');
  if (order.jumlah <= 0) throw new HttpError(400, 'Nominal pesanan tidak bisa dibayar secara online.');

  const prev = order.gateway;
  const masihBerlaku =
    prev &&
    prev.status === 'pending' &&
    prev.url &&
    prev.jumlah === order.jumlah &&
    prev.metode === metode &&
    (!prev.kedaluwarsa || Date.parse(prev.kedaluwarsa) - Date.now() > 2 * 60_000);
  if (masihBerlaku) return order;

  const user = await db.users.get(order.userId);
  if (!user) throw new HttpError(404, 'Akun pemesan tidak ditemukan');
  const plan = await db.plans.get(order.planId);
  const percobaan = (prev?.percobaan || 0) + 1;
  const ref = refFor(order.id, percobaan);

  const payload = {
    external_transaction_id: ref,
    ...(metode ? { payment_method: metode } : {}),
    return_url: returnUrl,
    expiry_minutes: 60,
    source_application: sourceApplication(),
    customer: {
      external_customer_id: user.id,
      name: (user.nama || user.email).slice(0, 100),
      email: user.email,
    },
    transaction: {
      service_name: `Paket ${plan?.nama || order.planId} Sakralin`.slice(0, 100),
      description: (order.judulUndangan ? `Undangan ${order.judulUndangan}` : `Pesanan ${order.id}`).slice(0, 200),
      amount: order.jumlah,
      quantity: 1,
      due_date: dueDate(),
    },
  };
  const res = await kroomoney('POST', '/payments/gateway/create', payload, { idempotencyKey: `pay-${ref}` });
  if (res.status !== 200 && res.status !== 201) {
    if (res.status === 409 && res.body?.code === 'ALREADY_PAID') {
      // Sudah lunas di Kroomoney: konfirmasi lewat endpoint status, bukan dari respons ini.
      const fresh = (await checkGatewayStatus(order)) || order;
      if (fresh.status === 'lunas') return fresh;
    }
    throw failure(res);
  }
  const p = res.body?.data?.payment || {};
  const url = typeof p.payment_url === 'string' && /^https?:\/\//i.test(p.payment_url) ? p.payment_url : '';
  if (!url) {
    console.error('[kroomoney] respons create tanpa payment_url yang valid');
    throw new KroomoneyError(502, 'NO_PAYMENT_URL', 'URL pembayaran tidak tersedia');
  }

  const gateway: GatewayPayment = {
    ref,
    percobaan,
    jumlah: order.jumlah,
    metode,
    metodeNama: typeof p.payment_method_name === 'string' ? p.payment_method_name.slice(0, 80) : metode,
    url: url.slice(0, 1000),
    biaya: Number.isFinite(Number(p.fee_amount)) ? Number(p.fee_amount) : undefined,
    total: Number.isFinite(Number(p.total_amount)) ? Number(p.total_amount) : undefined,
    kedaluwarsa: typeof p.expires_at === 'string' ? p.expires_at : undefined,
    sandbox: Boolean(res.body?.data?.sandbox),
    status: typeof p.status === 'string' ? p.status.slice(0, 30) : 'pending',
    dibuatPada: new Date().toISOString(),
    refLama: prev ? [prev.ref, ...(prev.refLama || [])].slice(0, MAX_REF_LAMA) : undefined,
  };
  const saved = await db.orders.put({ ...order, gateway });

  // Tagihan sebelumnya tidak dipakai lagi; batalkan sebisanya (gagal pun tidak apa-apa:
  // bila tetap dibayar, webhook-nya dicek terhadap nominal pesanan saat ini).
  if (prev && prev.ref !== ref) {
    void kroomoney(
      'POST',
      '/transactions/cancel',
      { external_transaction_id: prev.ref, reason: 'Diganti tagihan baru' },
      { idempotencyKey: `cancel-${prev.ref}` }
    ).catch(() => undefined);
  }
  return saved;
}

// ---------------------------------------------------------------------------
// Tandai lunas
// ---------------------------------------------------------------------------

/**
 * Tandai pesanan lunas dari bukti gateway (webhook valid / status paid).
 * `paidAmount` dicek terhadap nominal pesanan; bila kurang atau bentrok aturan
 * satu paket aktif, admin diberi tahu untuk ditinjau manual.
 */
export async function markGatewayPaid(ref: string, paidAmount: number | null, paidAt?: string): Promise<Order | undefined> {
  return transaction(async () => {
    const order = await orderForRef(ref);
    if (!order || !order.gateway) return undefined;
    if (order.status === 'lunas') return order;

    const isCurrent = order.gateway.ref === ref;
    const cukup =
      paidAmount === null
        ? isCurrent && order.gateway.jumlah === order.jumlah
        : paidAmount >= order.jumlah;
    const gateway: GatewayPayment = isCurrent ? { ...order.gateway, status: 'paid' } : order.gateway;

    const tinjau = async (alasan: string) => {
      await db.orders.put({ ...order, gateway });
      await notifyAdmins({
        judul: 'Pembayaran online perlu ditinjau',
        isi: `${order.judulUndangan || order.id}: ${alasan} (ref ${ref}).`,
        tautan: '/admin?menu=transaksi',
      });
      return order;
    };

    if (!cukup) return tinjau(`dibayar Rp${(paidAmount ?? 0).toLocaleString('id-ID')}, tagihan Rp${order.jumlah.toLocaleString('id-ID')}`);
    const plan = await db.plans.get(order.planId);
    if (plan) {
      try {
        await assertSingleActivePlan(order.userId, order.invitationId, plan, order.id);
      } catch {
        return tinjau('sudah dibayar, tetapi akun ini sudah punya paket aktif lain');
      }
    }

    const dibayarPada = paidAt && !Number.isNaN(Date.parse(paidAt)) ? new Date(paidAt).toISOString() : new Date().toISOString();
    const metodeNama = (isCurrent ? order.gateway.metodeNama : undefined) || 'Pembayaran online';
    const updated = await db.orders.put({
      ...order,
      status: 'lunas',
      metode: `${metodeNama} (Kroomoney)`.slice(0, 60),
      dibayarPada,
      gateway,
    });
    await notify(order.userId, {
      judul: 'Pembayaran diterima',
      isi: `Paket ${order.planId} untuk ${order.judulUndangan || 'undangan Anda'} sudah aktif.`,
      tautan: '/app/paket',
    });
    return updated;
  });
}

/** Cek status tagihan aktif ke Kroomoney (refresh dari provider). Lunas hanya bila data.paid === true. */
export async function checkGatewayStatus(order: Order): Promise<Order | undefined> {
  const g = order.gateway;
  if (!g || order.status === 'lunas') return order;
  const res = await kroomoney('GET', `/payments/gateway/status/${encodeURIComponent(g.ref)}?refresh=1`);
  if (res.status === 404) return order;
  if (res.status !== 200) throw failure(res);
  const data = res.body?.data || {};
  if (data.paid === true) {
    const latest = data.latest_payment || {};
    const paidAmount = Number.isFinite(Number(data.paid_amount)) ? Number(data.paid_amount) : null;
    return markGatewayPaid(g.ref, paidAmount, typeof latest.paid_at === 'string' ? latest.paid_at : undefined);
  }
  const status = typeof data.latest_payment?.status === 'string' ? data.latest_payment.status.slice(0, 30) : g.status;
  if (status !== g.status) return db.orders.put({ ...order, gateway: { ...g, status } });
  return order;
}

// ---------------------------------------------------------------------------
// Webhook
// ---------------------------------------------------------------------------

/** Proses satu webhook yang tanda tangannya SUDAH diverifikasi. Idempoten. */
export async function handleGatewayEvent(payload: Record<string, unknown>): Promise<string> {
  const event = typeof payload.event === 'string' ? payload.event.slice(0, 60) : '';
  const ref = typeof payload.external_transaction_id === 'string' ? payload.external_transaction_id.slice(0, 100) : '';
  const timestamp = typeof payload.timestamp === 'string' ? payload.timestamp.slice(0, 40) : '';
  if (!event) return 'diabaikan';
  if (event === 'test') return 'test';
  if (!ref) return 'diabaikan';

  const id = createHash('sha256').update(`${event}|${ref}|${timestamp}`).digest('hex');
  if (await db.gatewayEvents.get(id)) return 'duplikat';

  const paidAmount =
    payload.paid_amount === null || payload.paid_amount === undefined || !Number.isFinite(Number(payload.paid_amount))
      ? null
      : Number(payload.paid_amount);
  const newStatus = typeof payload.new_status === 'string' ? payload.new_status : '';

  if (event === 'transaction.paid' || (event === 'transaction.status_changed' && newStatus === 'lunas')) {
    await markGatewayPaid(ref, paidAmount, typeof payload.paid_at === 'string' ? payload.paid_at : undefined);
  } else if (event === 'transaction.expired' || event === 'transaction.cancelled') {
    const order = await orderForRef(ref);
    if (order?.gateway && order.gateway.ref === ref && order.status === 'menunggu') {
      await db.orders.put({ ...order, gateway: { ...order.gateway, status: event === 'transaction.expired' ? 'expired' : 'cancelled' } });
    }
  }

  // Dicatat setelah berhasil diproses: bila gagal, percobaan ulang Kroomoney tetap diproses.
  await db.gatewayEvents.put({ id, event, ref, diterimaPada: new Date().toISOString() });
  return 'diproses';
}
