import { Router, type Request } from 'express';
import { requireAdmin, requireAuth } from '../auth.js';
import { badRequest, forbidden, handle, HttpError, newId, notFound, optionalString } from '../http.js';
import { db } from '../store.js';
import { notify, notifyAdmins } from '../notify.js';
import { assertPlanFitsTemplate, assertSingleActivePlan, isPlanTier, planForTier, planTier } from '../entitlements.js';
import type { Invitation, Order, Plan } from '../types.js';
import { kroomoneyEnabled } from '../kroomoney.js';
import { checkGatewayStatus, createGatewayPayment, gatewayMethods, toHttpError } from '../gateway.js';
import { appUrl } from '../mailer.js';
import { MINUTE, rateLimit } from '../rateLimit.js';

const router = Router();

/**
 * Mode pembayaran:
 *  - "simulasi": tombol bayar langsung menandai lunas (untuk pengembangan/uji coba).
 *  - "manual"  : pengguna mengonfirmasi sudah transfer, admin memverifikasi di panel admin.
 *
 * Bawaannya "manual" agar server yang lupa diatur tidak membiarkan pengguna
 * menandai pesanannya sendiri lunas. "simulasi" hanya aktif bila diminta
 * eksplisit (PAYMENT_MODE=simulasi), dan tidak pernah di produksi.
 */
export const paymentMode = (): 'manual' | 'simulasi' => {
  if (process.env.NODE_ENV === 'production') return 'manual';
  const mode = (process.env.PAYMENT_MODE || '').trim().toLowerCase();
  if (mode === 'simulasi') return 'simulasi';
  if (mode === 'manual') return 'manual';
  // Bawaan: manual (QRIS dari menu Pembayaran admin). Mode uji hanya bila PAYMENT_MODE=simulasi.
  return 'manual';
};

/** Rekening tujuan transfer (mode manual). Format env: "BCA|1234567890|PT Sakralin;Mandiri|...". */
export const paymentAccounts = () =>
  (process.env.PAYMENT_ACCOUNTS || '')
    .split(';')
    .map((entry) => entry.split('|').map((s) => s.trim()))
    .filter((parts) => parts.length === 3 && parts.every(Boolean))
    .map(([bank, nomor, atasNama]) => ({ bank, nomor, atasNama }));

async function loadOrder(req: Request): Promise<Order> {
  const user = requireAuth(req);
  const order = await db.orders.get(req.params.id);
  if (!order) throw notFound('Pesanan tidak ditemukan');
  if (order.userId !== user.id && user.peran !== 'admin') throw forbidden();
  return order;
}

/** Hitung ulang total dari harga paket di server — nominal dari klien tidak dipercaya. */
async function loadPlan(planId: unknown): Promise<Plan> {
  let plan = typeof planId === 'string' && planId.length <= 60 ? await db.plans.get(planId) : undefined;
  // Klien lama (editor) boleh mengirim tingkat akses; pakai paket tampil untuk tingkat itu.
  if (!plan && isPlanTier(planId)) plan = await planForTier(planId);
  if (!plan) throw badRequest('Paket tidak ditemukan');
  return plan;
}

async function price(plan: Plan, kodePromo?: string, userId?: string) {
  const promo = kodePromo ? await db.promoCodes.get(kodePromo.trim().toUpperCase()) : undefined;
  if (kodePromo && (!promo || !promo.aktif)) throw badRequest('Kode promo tidak ditemukan atau sudah berakhir');
  if (promo) {
    const terpakai = (await db.orders.all()).filter((o) => o.status === 'lunas' && o.kodePromo === promo.kode);
    if (userId && terpakai.some((o) => o.userId === userId)) {
      throw badRequest('Kode promo ini sudah pernah Anda gunakan.');
    }
    if (promo.batasPakai && terpakai.length >= promo.batasPakai) {
      throw badRequest('Kuota kode promo ini sudah habis.');
    }
  }
  const diskon = promo ? Math.round((plan.harga * promo.diskonPersen) / 100) : 0;
  return { jumlah: Math.max(0, plan.harga - diskon), diskon, kodePromo: promo?.kode };
}

router.get(
  '/',
  handle(async (req, res) => {
    const user = requireAuth(req);
    const all = req.query.semua === '1' && user.peran === 'admin';
    res.json(all ? await db.orders.all() : await db.orders.where('userId', user.id));
  })
);

router.get(
  '/:id',
  handle(async (req, res) => {
    res.json(await loadOrder(req));
  })
);

/** Nama pasangan untuk riwayat transaksi (tetap ada walau undangan dihapus). */
function judulUndangan(inv: Invitation): string {
  const m = inv.config?.mempelai;
  const nama = [m?.wanita?.namaPanggilan, m?.pria?.namaPanggilan].filter(Boolean).join(' & ');
  return (nama || inv.slug).slice(0, 120);
}

/** Buat pesanan untuk satu undangan. Pesanan yang masih menunggu dipakai ulang. */
router.post(
  '/',
  handle(async (req, res) => {
    const user = requireAuth(req);
    const inv = await db.invitations.get(String(req.body?.invitationId));
    if (!inv || (inv.ownerId !== user.id && user.peran !== 'admin')) throw notFound('Undangan tidak ditemukan');
    const plan = await loadPlan(req.body?.planId);
    if (plan.aktif === false) throw badRequest('Paket ini sedang tidak tersedia');
    const { jumlah, diskon } = await price(plan);
    await assertPlanFitsTemplate(plan, inv.templateId);
    await assertSingleActivePlan(user.id, inv.id, plan);
    const planId = plan.id;
    const tingkat = planTier(plan);

    const existing = (await db.orders.where('invitationId', inv.id)).find((o) => o.status === 'menunggu' && o.userId === user.id);
    if (existing) {
      return res.json(
        await db.orders.put({ ...existing, planId, tingkat, jumlah, diskon, kodePromo: undefined, judulUndangan: judulUndangan(inv) })
      );
    }

    const order: Order = {
      id: newId('ord'),
      userId: user.id,
      invitationId: inv.id,
      planId,
      tingkat,
      jumlah,
      diskon,
      status: 'menunggu',
      metode: optionalString(req.body?.metode, 60) || 'QRIS',
      waktu: new Date().toISOString(),
      judulUndangan: judulUndangan(inv),
    };
    res.status(201).json(await db.orders.put(order));
  })
);

router.patch(
  '/:id',
  handle(async (req, res) => {
    const order = await loadOrder(req);
    if (order.status !== 'menunggu') throw badRequest('Pesanan ini sudah diproses');
    const plan = await loadPlan(req.body?.planId || order.planId);
    if (plan.id !== order.planId && plan.aktif === false) throw badRequest('Paket ini sedang tidak tersedia');
    const kodePromo =
      req.body?.kodePromo === undefined ? order.kodePromo : optionalString(req.body.kodePromo, 30);
    const metode = optionalString(req.body?.metode, 60) || order.metode;
    const inv = await db.invitations.get(order.invitationId);
    if (inv) await assertPlanFitsTemplate(plan, inv.templateId);
    await assertSingleActivePlan(order.userId, order.invitationId, plan, order.id);
    const harga = await price(plan, kodePromo, order.userId);
    res.json(
      await db.orders.put({
        ...order,
        planId: plan.id,
        tingkat: planTier(plan),
        metode,
        ...harga,
        ...(inv ? { judulUndangan: judulUndangan(inv) } : {}),
      })
    );
  })
);

/** Tombol "Bayar" / "Saya sudah bayar" dari pengguna. */
router.post(
  '/:id/bayar',
  handle(async (req, res) => {
    const order = await loadOrder(req);
    if (order.status === 'lunas') return res.json(order);
    if (order.status !== 'menunggu') throw badRequest('Pesanan ini tidak bisa dibayar');
    // Bisa saja pesanan lain sudah lunas sejak pesanan ini dibuat.
    await assertSingleActivePlan(order.userId, order.invitationId, await loadPlan(order.planId), order.id);
    // Promo dicek ulang saat bayar: bisa saja sudah dipakai di pesanan lain sejak dimasukkan.
    if (order.kodePromo) await price(await loadPlan(order.planId), order.kodePromo, order.userId);
    if (paymentMode() === 'simulasi') {
      return res.json(await db.orders.put({ ...order, status: 'lunas', dibayarPada: new Date().toISOString() }));
    }
    const confirmed = await db.orders.put({ ...order, konfirmasiPada: new Date().toISOString() });
    if (!order.konfirmasiPada) {
      await notifyAdmins({
        judul: 'Konfirmasi transfer menunggu verifikasi',
        isi: `${order.judulUndangan || order.invitationId}: paket ${order.planId}, Rp${order.jumlah.toLocaleString('id-ID')}.`,
        tautan: '/admin?menu=transaksi',
      });
    }
    res.json(confirmed);
  })
);

// ---------------------------------------------------------------------------
// Pembayaran online (Kroomoney). Semua panggilan ke Kroomoney dari server.
// ---------------------------------------------------------------------------

const gatewayLimit = rateLimit('gateway', 30, MINUTE);

/** Pesanan milik pengguna yang masih bisa dibayar lewat gateway. */
async function loadPayableOrder(req: Request): Promise<Order> {
  if (!kroomoneyEnabled()) throw new HttpError(503, 'Pembayaran online belum aktif. Silakan bayar lewat QRIS/transfer manual.');
  const order = await loadOrder(req);
  if (order.status !== 'menunggu') throw badRequest('Pesanan ini sudah diproses');
  return order;
}

/** Daftar metode pembayaran online untuk nominal pesanan ini. */
router.get(
  '/:id/gateway/metode',
  gatewayLimit,
  handle(async (req, res) => {
    const order = await loadPayableOrder(req);
    try {
      res.json(await gatewayMethods(order.jumlah));
    } catch (err) {
      throw toHttpError(err);
    }
  })
);

/** Buat tagihan online lalu kembalikan pesanan berisi URL bayar (gateway.url). */
router.post(
  '/:id/gateway',
  gatewayLimit,
  handle(async (req, res) => {
    const order = await loadPayableOrder(req);
    await assertSingleActivePlan(order.userId, order.invitationId, await loadPlan(order.planId), order.id);
    if (order.kodePromo) await price(await loadPlan(order.planId), order.kodePromo, order.userId);
    // Kembali ke halaman checkout. Ini hanya tujuan kembali pembeli, BUKAN bukti bayar.
    const returnUrl = `${appUrl()}/app/checkout/${encodeURIComponent(order.id)}?kembali=1`;
    try {
      res.json(await createGatewayPayment(order, req.body?.metode, returnUrl));
    } catch (err) {
      throw toHttpError(err);
    }
  })
);

/** Cek status tagihan online ke Kroomoney (mis. setelah pembeli kembali dari halaman bayar). */
router.post(
  '/:id/gateway/cek',
  gatewayLimit,
  handle(async (req, res) => {
    const order = await loadOrder(req);
    if (!order.gateway || order.status === 'lunas' || !kroomoneyEnabled()) return res.json(order);
    try {
      res.json((await checkGatewayStatus(order)) || order);
    } catch (err) {
      throw toHttpError(err);
    }
  })
);

/** Admin: verifikasi pembayaran manual (lunas) atau tolak (gagal). */
router.post(
  '/:id/verifikasi',
  handle(async (req, res) => {
    requireAdmin(req);
    const order = await db.orders.get(req.params.id);
    if (!order) throw notFound('Pesanan tidak ditemukan');
    const terima = req.body?.terima !== false;
    if (order.status === 'lunas' && terima) throw new HttpError(409, 'Pesanan sudah lunas');
    // Jaga aturan satu paket aktif per akun juga di sisi verifikasi admin.
    if (terima) {
      const plan = await db.plans.get(order.planId);
      if (plan) await assertSingleActivePlan(order.userId, order.invitationId, plan, order.id);
    }
    const updated = await db.orders.put({
      ...order,
      status: terima ? 'lunas' : 'gagal',
      dibayarPada: terima ? new Date().toISOString() : order.dibayarPada,
    });
    await notify(order.userId, {
      judul: terima ? 'Pembayaran diterima' : 'Pembayaran ditolak',
      isi: terima
        ? `Paket ${order.planId} untuk ${order.judulUndangan || 'undangan Anda'} sudah aktif.`
        : `Pembayaran untuk ${order.judulUndangan || 'undangan Anda'} tidak dapat diverifikasi. Hubungi kami lewat menu Bantuan.`,
      tautan: terima ? '/app/paket' : '/app/bantuan',
    });
    res.json(updated);
  })
);

export default router;
