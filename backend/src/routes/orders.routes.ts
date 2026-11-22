import { Router, type Request } from 'express';
import { requireAdmin, requireAuth } from '../auth.js';
import { badRequest, forbidden, handle, HttpError, newId, notFound, optionalString } from '../http.js';
import { db } from '../store.js';
import { assertPlanFitsTemplate, isPlanTier } from '../entitlements.js';
import type { Invitation, Order, PlanTier } from '../types.js';

const router = Router();

/**
 * Mode pembayaran:
 *  - "simulasi": tombol bayar langsung menandai lunas (untuk pengembangan/uji coba).
 *  - "manual"  : pengguna mengonfirmasi sudah transfer, admin memverifikasi di panel admin.
 *
 * Bawaannya "manual" agar server yang lupa diatur tidak membiarkan pengguna
 * menandai pesanannya sendiri lunas. "simulasi" hanya aktif bila diminta
 * eksplisit (PAYMENT_MODE=simulasi) atau saat NODE_ENV=development, dan tidak
 * pernah di produksi.
 */
export const paymentMode = (): 'manual' | 'simulasi' => {
  if (process.env.NODE_ENV === 'production') return 'manual';
  const mode = (process.env.PAYMENT_MODE || '').trim().toLowerCase();
  if (mode === 'simulasi') return 'simulasi';
  if (mode === 'manual') return 'manual';
  return process.env.NODE_ENV === 'development' ? 'simulasi' : 'manual';
};

/** Rekening tujuan transfer (mode manual). Format env: "BCA|1234567890|PT Sakralin;Mandiri|...". */
export const paymentAccounts = () =>
  (process.env.PAYMENT_ACCOUNTS || '')
    .split(';')
    .map((entry) => entry.split('|').map((s) => s.trim()))
    .filter((parts) => parts.length === 3 && parts.every(Boolean))
    .map(([bank, nomor, atasNama]) => ({ bank, nomor, atasNama }));

function loadOrder(req: Request): Order {
  const user = requireAuth(req);
  const order = db.orders.get(req.params.id);
  if (!order) throw notFound('Pesanan tidak ditemukan');
  if (order.userId !== user.id && user.peran !== 'admin') throw forbidden();
  return order;
}

/** Hitung ulang total dari harga paket di server — nominal dari klien tidak dipercaya. */
function price(planId: PlanTier, kodePromo?: string, userId?: string) {
  const plan = isPlanTier(planId) ? db.plans.get(planId) : undefined;
  if (!plan) throw badRequest('Paket tidak ditemukan');
  const promo = kodePromo ? db.promoCodes.get(kodePromo.trim().toUpperCase()) : undefined;
  if (kodePromo && (!promo || !promo.aktif)) throw badRequest('Kode promo tidak ditemukan atau sudah berakhir');
  if (promo) {
    const terpakai = db.orders.all().filter((o) => o.status === 'lunas' && o.kodePromo === promo.kode);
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
  handle((req, res) => {
    const user = requireAuth(req);
    const all = req.query.semua === '1' && user.peran === 'admin';
    res.json(all ? db.orders.all() : db.orders.where('userId', user.id));
  })
);

router.get(
  '/:id',
  handle((req, res) => {
    res.json(loadOrder(req));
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
  handle((req, res) => {
    const user = requireAuth(req);
    const inv = db.invitations.get(String(req.body?.invitationId));
    if (!inv || (inv.ownerId !== user.id && user.peran !== 'admin')) throw notFound('Undangan tidak ditemukan');
    const planId = req.body?.planId as PlanTier;
    const { jumlah, diskon } = price(planId);
    assertPlanFitsTemplate(planId, inv.templateId);

    const existing = db.orders
      .where('invitationId', inv.id)
      .find((o) => o.status === 'menunggu' && o.userId === user.id);
    if (existing) {
      return res.json(
        db.orders.put({ ...existing, planId, jumlah, diskon, kodePromo: undefined, judulUndangan: judulUndangan(inv) })
      );
    }

    const order: Order = {
      id: newId('ord'),
      userId: user.id,
      invitationId: inv.id,
      planId,
      jumlah,
      diskon,
      status: 'menunggu',
      metode: optionalString(req.body?.metode, 60) || 'QRIS',
      waktu: new Date().toISOString(),
      judulUndangan: judulUndangan(inv),
    };
    res.status(201).json(db.orders.put(order));
  })
);

router.patch(
  '/:id',
  handle((req, res) => {
    const order = loadOrder(req);
    if (order.status !== 'menunggu') throw badRequest('Pesanan ini sudah diproses');
    const planId = (req.body?.planId as PlanTier) || order.planId;
    const kodePromo =
      req.body?.kodePromo === undefined ? order.kodePromo : optionalString(req.body.kodePromo, 30);
    const metode = optionalString(req.body?.metode, 60) || order.metode;
    const inv = db.invitations.get(order.invitationId);
    if (inv) assertPlanFitsTemplate(planId, inv.templateId);
    res.json(
      db.orders.put({
        ...order,
        planId,
        metode,
        ...price(planId, kodePromo, order.userId),
        ...(inv ? { judulUndangan: judulUndangan(inv) } : {}),
      })
    );
  })
);

/** Tombol "Bayar" / "Saya sudah bayar" dari pengguna. */
router.post(
  '/:id/bayar',
  handle((req, res) => {
    const order = loadOrder(req);
    if (order.status === 'lunas') return res.json(order);
    if (order.status !== 'menunggu') throw badRequest('Pesanan ini tidak bisa dibayar');
    // Promo dicek ulang saat bayar: bisa saja sudah dipakai di pesanan lain sejak dimasukkan.
    if (order.kodePromo) price(order.planId, order.kodePromo, order.userId);
    if (paymentMode() === 'simulasi') {
      return res.json(db.orders.put({ ...order, status: 'lunas', dibayarPada: new Date().toISOString() }));
    }
    res.json(db.orders.put({ ...order, konfirmasiPada: new Date().toISOString() }));
  })
);

/** Admin: verifikasi pembayaran manual (lunas) atau tolak (gagal). */
router.post(
  '/:id/verifikasi',
  handle((req, res) => {
    requireAdmin(req);
    const order = db.orders.get(req.params.id);
    if (!order) throw notFound('Pesanan tidak ditemukan');
    const terima = req.body?.terima !== false;
    if (order.status === 'lunas' && terima) throw new HttpError(409, 'Pesanan sudah lunas');
    res.json(
      db.orders.put({
        ...order,
        status: terima ? 'lunas' : 'gagal',
        dibayarPada: terima ? new Date().toISOString() : order.dibayarPada,
      })
    );
  })
);

export default router;
