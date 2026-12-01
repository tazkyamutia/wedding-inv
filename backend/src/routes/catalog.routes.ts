import { Router } from 'express';
import { requireAdmin } from '../auth.js';
import { isPlanTier, planTier, tierRank } from '../entitlements.js';
import { badRequest, handle, HttpError, notFound, requireString } from '../http.js';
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
    const list = (await db.plans.all())
      .map((p) => ({ ...p, tingkat: planTier(p) }))
      .sort((a, b) => tierRank(a.tingkat) - tierRank(b.tingkat) || a.harga - b.harga);
    // Paket yang dinonaktifkan admin tidak ditampilkan ke pengunjung & pengguna.
    res.json(req.user?.peran === 'admin' ? list : list.filter((p) => p.aktif !== false));
  })
);

/** Validasi & whitelist field paket dari body admin. */
function parsePlan(body: Partial<Plan> | undefined, id: string, fallbackMasaAktif = '6 Bulan'): Plan {
  const harga = Number(body?.harga);
  const hargaCoret = Number(body?.hargaCoret ?? 0);
  if (!Number.isFinite(harga) || harga < 0 || harga > 100_000_000) throw badRequest('Harga tidak valid');
  if (!Number.isFinite(hargaCoret) || hargaCoret < 0 || hargaCoret > 100_000_000) throw badRequest('Harga coret tidak valid');
  const tingkat = body?.tingkat;
  if (!isPlanTier(tingkat)) throw badRequest('Tingkat akses tidak valid');
  const foto = Number(body?.batas?.foto);
  if (!Number.isInteger(foto) || foto < 1 || foto > 500) throw badRequest('Batas foto harus 1–500');
  const tamuRaw = body?.batas?.tamu;
  const unlimited = tamuRaw === 'Tak Terbatas' || (tamuRaw as unknown) === 'Tanpa Batas';
  const tamu = unlimited ? 'Tak Terbatas' : Number(tamuRaw);
  if (tamu !== 'Tak Terbatas' && (!Number.isInteger(tamu) || tamu < 1 || tamu > 100_000)) {
    throw badRequest('Batas tamu tidak valid');
  }
  const fitur: PlanFeature[] = (Array.isArray(body?.fitur) ? body.fitur : [])
    .slice(0, 30)
    .map((f) => ({ nama: String(f?.nama || '').trim().slice(0, 120), termasuk: f?.termasuk !== false }))
    .filter((f) => f.nama);
  return {
    id,
    tingkat,
    nama: requireString(body?.nama, 'Nama paket', 40),
    deskripsi: String(body?.deskripsi || '').trim().slice(0, 300),
    harga: Math.round(harga),
    hargaCoret: Math.round(hargaCoret),
    populer: Boolean(body?.populer),
    aktif: body?.aktif !== false,
    batas: {
      foto,
      tamu,
      masaAktif: String(body?.batas?.masaAktif || fallbackMasaAktif).trim().slice(0, 40) || fallbackMasaAktif,
    },
    fitur,
  };
}

/** Hanya satu paket yang ditandai "Rekomendasi". */
async function keepSinglePopular(saved: Plan) {
  if (!saved.populer) return;
  for (const other of await db.plans.all()) {
    if (other.id !== saved.id && other.populer) await db.plans.put({ ...other, populer: false });
  }
}

/** Paket tidak boleh membuat sebuah tingkat akses kosong (template & kuota butuh paket per tingkat). */
async function assertTierStillCovered(removed: Plan, nextTier?: string) {
  const tier = planTier(removed);
  if (nextTier === tier) return;
  const others = (await db.plans.all()).filter((p) => p.id !== removed.id && planTier(p) === tier);
  if (others.length === 0) {
    throw badRequest(`Ini satu-satunya paket bertingkat ${tier}. Buat paket ${tier} lain dulu.`);
  }
}

const slugify = (s: string) =>
  s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'paket';

router.post(
  '/plans',
  handle(async (req, res) => {
    requireAdmin(req);
    const base = slugify(String(req.body?.nama || ''));
    let id = base;
    for (let n = 2; await db.plans.get(id); n++) id = `${base}-${n}`;
    const saved = parsePlan(req.body, id);
    await keepSinglePopular(saved);
    res.status(201).json(await db.plans.put(saved));
  })
);

router.put(
  '/plans/:id',
  handle(async (req, res) => {
    requireAdmin(req);
    const existing = await db.plans.get(req.params.id);
    if (!existing) throw notFound('Paket tidak ditemukan');
    const body = { tingkat: planTier(existing), ...(req.body as Partial<Plan>) };
    const saved = parsePlan(body, existing.id, existing.batas.masaAktif);
    await assertTierStillCovered(existing, saved.tingkat);
    await keepSinglePopular(saved);
    res.json(await db.plans.put(saved));
  })
);

router.delete(
  '/plans/:id',
  handle(async (req, res) => {
    requireAdmin(req);
    const existing = await db.plans.get(req.params.id);
    if (!existing) throw notFound('Paket tidak ditemukan');
    const dipakai = (await db.orders.all()).some((o) => o.planId === existing.id);
    if (dipakai) {
      throw new HttpError(409, 'Paket ini sudah dipakai di transaksi, jadi riwayatnya harus disimpan. Sembunyikan saja paketnya.');
    }
    await assertTierStillCovered(existing);
    await db.plans.delete(existing.id);
    res.status(204).end();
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

const PROMO_RE = /^[A-Z0-9_-]{3,30}$/;

const parsePromoKode = (value: unknown) => {
  const kode = String(value || '').trim().toUpperCase();
  if (!PROMO_RE.test(kode)) throw badRequest('Kode promo 3–30 karakter: huruf, angka, - atau _');
  return kode;
};

/** Validasi & whitelist field kode promo dari body admin. */
function parsePromo(body: Partial<PromoCodeRecord> | undefined, kode: string): PromoCodeRecord {
  const diskon = Number(body?.diskonPersen);
  if (!Number.isInteger(diskon) || diskon < 1 || diskon > 100) throw badRequest('Diskon harus 1–100%');
  const batas = body?.batasPakai === undefined || body?.batasPakai === null ? 0 : Number(body.batasPakai);
  if (!Number.isInteger(batas) || batas < 0 || batas > 1_000_000) throw badRequest('Batas pemakaian tidak valid');
  return {
    kode,
    diskonPersen: diskon,
    deskripsi: String(body?.deskripsi || '').trim().slice(0, 200),
    aktif: body?.aktif !== false,
    ...(batas > 0 ? { batasPakai: batas } : {}),
  };
}

router.post(
  '/promo-codes',
  handle(async (req, res) => {
    requireAdmin(req);
    const kode = parsePromoKode(req.body?.kode);
    if (await db.promoCodes.get(kode)) throw new HttpError(409, `Kode ${kode} sudah ada`);
    res.status(201).json(await db.promoCodes.put(parsePromo(req.body, kode)));
  })
);

router.put(
  '/promo-codes/:kode',
  handle(async (req, res) => {
    requireAdmin(req);
    const kode = parsePromoKode(req.params.kode);
    res.json(await db.promoCodes.put(parsePromo(req.body, kode)));
  })
);

router.delete(
  '/promo-codes/:kode',
  handle(async (req, res) => {
    requireAdmin(req);
    const kode = parsePromoKode(req.params.kode);
    if (!(await db.promoCodes.get(kode))) throw notFound('Kode promo tidak ditemukan');
    // Riwayat pesanan menyimpan teks kodenya sendiri, jadi aman dihapus.
    await db.promoCodes.delete(kode);
    res.status(204).end();
  })
);

export default router;
