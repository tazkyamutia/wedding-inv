import { Router } from 'express';
import { requireAdmin } from '../auth.js';
import { badRequest, handle, notFound, requireString } from '../http.js';
import { db } from '../store.js';
import { getPaymentSettings, savePaymentSettings } from '../settings.js';
import type { PaymentSettings, Plan, PlanFeature, PromoCodeRecord, Template } from '../types.js';

const router = Router();

// ---------------------------------------------------------------- Templates
router.get(
  '/templates',
  handle(async (req, res) => {
    const list = await db.templates.all();
    // Pengunjung hanya melihat template aktif; admin melihat semuanya.
    res.json(req.user?.peran === 'admin' ? list : list.filter((t) => t.aktif));
  })
);

router.get(
  '/templates/:slugOrId',
  handle(async (req, res) => {
    const key = req.params.slugOrId;
    const tpl = (await db.templates.get(key)) || (await db.templates.findOne('slug', key));
    if (!tpl) throw notFound('Template tidak ditemukan');
    res.json(tpl);
  })
);

router.put(
  '/templates/:id',
  handle(async (req, res) => {
    requireAdmin(req);
    const body = req.body as Template;
    requireString(body?.nama, 'Nama template');
    requireString(body?.slug, 'Slug template');
    res.json(await db.templates.put({ ...body, id: req.params.id }));
  })
);

// -------------------------------------------------------------------- Plans
router.get(
  '/plans',
  handle(async (req, res) => {
    const order = { basic: 0, premium: 1, eksklusif: 2 } as Record<string, number>;
    const list = (await db.plans.all()).sort((a, b) => order[a.id] - order[b.id]);
    // Paket yang dinonaktifkan admin tidak ditampilkan ke pengunjung & pengguna.
    res.json(req.user?.peran === 'admin' ? list : list.filter((p) => p.aktif !== false));
  })
);

router.put(
  '/plans/:id',
  handle(async (req, res) => {
    requireAdmin(req);
    const existing = await db.plans.get(req.params.id);
    if (!existing) throw notFound('Paket tidak ditemukan');
    const body = req.body as Plan;
    const harga = Number(body?.harga);
    const hargaCoret = Number(body?.hargaCoret ?? 0);
    if (!Number.isFinite(harga) || harga < 0) throw badRequest('Harga tidak valid');
    if (!Number.isFinite(hargaCoret) || hargaCoret < 0) throw badRequest('Harga coret tidak valid');
    const foto = Number(body?.batas?.foto);
    if (!Number.isInteger(foto) || foto < 1 || foto > 500) throw badRequest('Batas foto harus 1–500');
    const tamuRaw = body?.batas?.tamu;
    const unlimited = tamuRaw === 'Tak Terbatas' || (tamuRaw as unknown) === 'Tanpa Batas';
    const tamu = unlimited ? 'Tak Terbatas' : Number(tamuRaw);
    if (tamu !== 'Tak Terbatas' && (!Number.isInteger(tamu) || tamu < 1)) throw badRequest('Batas tamu tidak valid');
    const fitur: PlanFeature[] = (Array.isArray(body?.fitur) ? body.fitur : [])
      .slice(0, 30)
      .map((f) => ({ nama: String(f?.nama || '').trim().slice(0, 120), termasuk: f?.termasuk !== false }))
      .filter((f) => f.nama);
    const saved: Plan = {
      id: existing.id,
      nama: requireString(body?.nama, 'Nama paket', 40),
      deskripsi: String(body?.deskripsi || '').trim().slice(0, 300),
      harga: Math.round(harga),
      hargaCoret: Math.round(hargaCoret),
      populer: Boolean(body?.populer),
      aktif: body?.aktif !== false,
      batas: {
        foto,
        tamu,
        masaAktif: String(body?.batas?.masaAktif || existing.batas.masaAktif).trim().slice(0, 40),
      },
      fitur,
    };
    // Hanya satu paket yang ditandai "Rekomendasi".
    if (saved.populer) {
      for (const other of await db.plans.all()) {
        if (other.id !== saved.id && other.populer) await db.plans.put({ ...other, populer: false });
      }
    }
    res.json(await db.plans.put(saved));
  })
);

// ------------------------------------------------------- Payment settings
router.get(
  '/pengaturan/pembayaran',
  handle(async (req, res) => {
    requireAdmin(req);
    res.json(await getPaymentSettings());
  })
);

router.put(
  '/pengaturan/pembayaran',
  handle(async (req, res) => {
    requireAdmin(req);
    const body = req.body as PaymentSettings;
    const gambarUrl = String(body?.qris?.gambarUrl || '').trim();
    if (gambarUrl && !/^(https:\/\/|http:\/\/localhost|\/api\/media\/)/i.test(gambarUrl)) {
      throw badRequest('Gambar QRIS harus diunggah lewat panel admin');
    }
    const aktif = Boolean(body?.qris?.aktif);
    if (aktif && !gambarUrl) throw badRequest('Unggah gambar QRIS sebelum mengaktifkannya');
    res.json(
      await savePaymentSettings({
        metode: 'manual',
        qris: {
          aktif,
          gambarUrl,
          namaMerchant: String(body?.qris?.namaMerchant || '').trim().slice(0, 80),
          catatan: String(body?.qris?.catatan || '').trim().slice(0, 300),
        },
      })
    );
  })
);

// -------------------------------------------------------------- Promo codes
router.get(
  '/promo-codes',
  handle(async (req, res) => {
    requireAdmin(req);
    res.json(await db.promoCodes.all());
  })
);

/** Cek satu kode promo (halaman harga & pembayaran). */
router.get(
  '/promo-codes/:kode',
  handle(async (req, res) => {
    const promo = await db.promoCodes.get(req.params.kode.trim().toUpperCase());
    if (!promo || !promo.aktif) throw notFound('Kode promo tidak ditemukan atau sudah berakhir');
    res.json(promo);
  })
);

router.put(
  '/promo-codes/:kode',
  handle(async (req, res) => {
    requireAdmin(req);
    const body = req.body as PromoCodeRecord;
    const diskon = Number(body?.diskonPersen);
    if (!Number.isFinite(diskon) || diskon < 1 || diskon > 100) throw badRequest('Diskon harus 1–100%');
    res.json(
      await db.promoCodes.put({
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
