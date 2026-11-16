import { Router, type Request } from 'express';
import { requireAdmin, requireAuth } from '../auth.js';
import { badRequest, forbidden, handle, HttpError, newId, notFound, optionalString } from '../http.js';
import { db } from '../store.js';
import type { Order, PlanTier } from '../types.js';

const router = Router();

/**
 * Mode pembayaran:
 *  - "simulasi": tombol bayar langsung menandai lunas (untuk pengembangan/uji coba).
 *  - "manual"  : pengguna mengonfirmasi sudah transfer, admin memverifikasi di panel admin.
 */
export const paymentMode = () => (process.env.PAYMENT_MODE === 'manual' ? 'manual' : 'simulasi');

/** Rekening tujuan transfer (mode manual). Format env: "BCA|1234567890|PT Undangin;Mandiri|...". */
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
function price(planId: PlanTier, kodePromo?: string) {
  const plan = db.plans.get(planId);
  if (!plan) throw badRequest('Paket tidak ditemukan');
  const promo = kodePromo ? db.promoCodes.get(kodePromo.toUpperCase()) : undefined;
  if (kodePromo && (!promo || !promo.aktif)) throw badRequest('Kode promo tidak ditemukan atau sudah berakhir');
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

/** Buat pesanan untuk satu undangan. Pesanan yang masih menunggu dipakai ulang. */
router.post(
  '/',
  handle((req, res) => {
    const user = requireAuth(req);
    const inv = db.invitations.get(String(req.body?.invitationId));
    if (!inv || (inv.ownerId !== user.id && user.peran !== 'admin')) throw notFound('Undangan tidak ditemukan');
    const planId = req.body?.planId as PlanTier;
    const { jumlah, diskon } = price(planId);

    const existing = db.orders
      .where('invitationId', inv.id)
      .find((o) => o.status === 'menunggu' && o.userId === user.id);
    if (existing) {
      return res.json(db.orders.put({ ...existing, planId, jumlah, diskon, kodePromo: undefined }));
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
    res.json(db.orders.put({ ...order, planId, metode, ...price(planId, kodePromo) }));
  })
);

/** Tombol "Bayar" / "Saya sudah bayar" dari pengguna. */
router.post(
  '/:id/bayar',
  handle((req, res) => {
    const order = loadOrder(req);
    if (order.status === 'lunas') return res.json(order);
    if (order.status !== 'menunggu') throw badRequest('Pesanan ini tidak bisa dibayar');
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
