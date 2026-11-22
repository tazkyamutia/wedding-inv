import { Router } from 'express';
import { requireAdmin } from '../auth.js';
import { badRequest, handle, notFound, requireString } from '../http.js';
import { db } from '../store.js';
import type { Plan, PromoCodeRecord, Template } from '../types.js';

const router = Router();

// ---------------------------------------------------------------- Templates
router.get(
  '/templates',
  handle((req, res) => {
    const list = db.templates.all();
    // Pengunjung hanya melihat template aktif; admin melihat semuanya.
    res.json(req.user?.peran === 'admin' ? list : list.filter((t) => t.aktif));
  })
);

router.get(
  '/templates/:slugOrId',
  handle((req, res) => {
    const key = req.params.slugOrId;
    const tpl = db.templates.get(key) || db.templates.findOne('slug', key);
    if (!tpl) throw notFound('Template tidak ditemukan');
    res.json(tpl);
  })
);

router.put(
  '/templates/:id',
  handle((req, res) => {
    requireAdmin(req);
    const body = req.body as Template;
    requireString(body?.nama, 'Nama template');
    requireString(body?.slug, 'Slug template');
    res.json(db.templates.put({ ...body, id: req.params.id }));
  })
);

// -------------------------------------------------------------------- Plans
router.get(
  '/plans',
  handle((_req, res) => {
    const order = { basic: 0, premium: 1, eksklusif: 2 } as Record<string, number>;
    res.json(db.plans.all().sort((a, b) => order[a.id] - order[b.id]));
  })
);

router.put(
  '/plans/:id',
  handle((req, res) => {
    requireAdmin(req);
    if (!db.plans.get(req.params.id)) throw notFound('Paket tidak ditemukan');
    const body = req.body as Plan;
    if (typeof body?.harga !== 'number' || body.harga < 0) throw badRequest('Harga tidak valid');
    res.json(db.plans.put({ ...body, id: req.params.id as Plan['id'] }));
  })
);

// -------------------------------------------------------------- Promo codes
router.get(
  '/promo-codes',
  handle((req, res) => {
    requireAdmin(req);
    res.json(db.promoCodes.all());
  })
);

/** Cek satu kode promo (halaman harga & pembayaran). */
router.get(
  '/promo-codes/:kode',
  handle((req, res) => {
    const promo = db.promoCodes.get(req.params.kode.trim().toUpperCase());
    if (!promo || !promo.aktif) throw notFound('Kode promo tidak ditemukan atau sudah berakhir');
    res.json(promo);
  })
);

router.put(
  '/promo-codes/:kode',
  handle((req, res) => {
    requireAdmin(req);
    const body = req.body as PromoCodeRecord;
    const diskon = Number(body?.diskonPersen);
    if (!Number.isFinite(diskon) || diskon < 1 || diskon > 100) throw badRequest('Diskon harus 1–100%');
    res.json(
      db.promoCodes.put({
        kode: requireString(req.params.kode, 'Kode', 30).toUpperCase(),
        diskonPersen: diskon,
        deskripsi: String(body.deskripsi || ''),
        aktif: Boolean(body.aktif),
        ...(Number(body.batasPakai) > 0 ? { batasPakai: Math.floor(Number(body.batasPakai)) } : {}),
      })
    );
  })
);

export default router;
