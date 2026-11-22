import { Router, type Request } from 'express';
import { requireAdmin, requireAuth } from '../auth.js';
import { transaction } from '../db.js';
import { badRequest, forbidden, handle, HttpError, newId, notFound, optionalString, requireString } from '../http.js';
import { db } from '../store.js';
import { assertCanPublish, assertGuestQuota, isPlanExpired } from '../entitlements.js';
import { assertNotBlocked, clearLimit, clientIp, hit, MINUTE, rateLimit } from '../rateLimit.js';
import { matchesSecret, openSecret, sealSecret } from '../secrets.js';
import { sanitizeVersions, validateConfig } from '../validation.js';
import { externalizeDataUrls } from './media.routes.js';
import type { Guest, GuestStatusKirim, Invitation, Rsvp, RsvpAttendance, Wish } from '../types.js';

const router = Router();

const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{1,58}[a-z0-9])?$/;
const GUEST_STATUSES: GuestStatusKirim[] = ['belum_dikirim', 'terkirim', 'dibuka'];
const ATTENDANCE: RsvpAttendance[] = ['hadir', 'tidak', 'ragu'];

// ---------------------------------------------------------------- helpers

function findInvitation(key: string): Invitation | undefined {
  return db.invitations.get(key) || db.invitations.findOne('slug', key);
}

/** Undangan yang boleh dikelola user saat ini (pemilik atau admin). */
function loadManaged(req: Request, key: string): Invitation {
  const user = requireAuth(req);
  const inv = findInvitation(key);
  if (!inv) throw notFound('Undangan tidak ditemukan');
  if (inv.ownerId !== user.id && user.peran !== 'admin') throw forbidden();
  return inv;
}

const isManagerOf = (req: Request, inv: Invitation) =>
  Boolean(req.user && (inv.ownerId === req.user.id || req.user.peran === 'admin'));

/** Tanggal kedaluwarsa dari pengaturan privasi (tanggal saja = akhir hari itu, WIB). */
function privacyExpired(inv: Invitation): boolean {
  const raw = inv.privasi?.kedaluwarsa?.trim();
  if (!raw) return false;
  const at = Date.parse(/^\d{4}-\d{2}-\d{2}$/.test(raw) ? `${raw}T23:59:59+07:00` : raw);
  return !Number.isNaN(at) && at < Date.now();
}

function assertNotExpired(inv: Invitation): void {
  if (isPlanExpired(inv) || privacyExpired(inv)) throw new HttpError(410, 'Masa aktif undangan ini telah berakhir.');
}

/** Batas tebakan kata sandi undangan: 10 kali salah per IP per undangan → tunggu 15 menit. */
const MAX_PASSWORD_FAILS = 10;

/**
 * Cek kata sandi undangan dari header X-Kata-Sandi. Mengembalikan true bila
 * terbuka (tanpa sandi, pengelola, atau sandi benar); false bila tidak dikirim.
 * Sandi salah → 403 (dan dihitung untuk pembatas tebakan).
 */
function checkUnlock(req: Request, inv: Invitation): boolean {
  if (!inv.privasi?.kataSandi || isManagerOf(req, inv)) return true;
  const given = String(req.headers['x-kata-sandi'] || '');
  if (!given) return false;
  const failKey = `sandi-undangan:${inv.id}:${clientIp(req)}`;
  assertNotBlocked(failKey, MAX_PASSWORD_FAILS);
  if (!matchesSecret(given, inv.privasi.kataSandi)) {
    hit(failKey, 1_000, 15 * MINUTE);
    throw new HttpError(403, 'Kata sandi undangan salah');
  }
  clearLimit(failKey);
  return true;
}

function assertUnlocked(req: Request, inv: Invitation): void {
  if (!checkUnlock(req, inv)) throw new HttpError(403, 'Kata sandi undangan diperlukan');
}

/** Undangan terbit yang boleh diakses tamu (untuk RSVP & ucapan). */
function loadPublic(req: Request, key: string): Invitation {
  const inv = findInvitation(key);
  if (!inv || inv.status !== 'terbit') throw notFound('Undangan tidak ditemukan atau belum diterbitkan');
  assertNotExpired(inv);
  assertUnlocked(req, inv);
  return inv;
}

/** Versi untuk pemilik/admin: kata sandi undangan dibuka agar bisa dilihat & dibagikan. */
function forManager(inv: Invitation): Invitation {
  if (!inv.privasi?.kataSandi) return inv;
  return { ...inv, privasi: { ...inv.privasi, kataSandi: openSecret(inv.privasi.kataSandi) } };
}

/** Kolom honeypot "website": bot mengisinya, manusia tidak melihatnya. */
const isBot = (body: unknown) => typeof (body as { website?: unknown })?.website === 'string' && Boolean((body as { website: string }).website.trim());

/** Nomor kontak tamu: simpan hanya bila berbentuk nomor telepon. */
function cleanPhone(value: unknown): string | undefined {
  const raw = optionalString(value, 40)?.replace(/[\s().-]/g, '');
  if (!raw) return undefined;
  if (/^8\d{7,12}$/.test(raw)) return `0${raw}`;
  return /^\+?\d{8,15}$/.test(raw) ? raw : undefined;
}

/**
 * Nomor rekening & QRIS dari isi contoh undangan baru. Undangan tidak boleh terbit
 * dengan data ini: tamu bisa mentransfer uang ke rekening yang bukan milik mempelai.
 */
const SAMPLE_ACCOUNT_NUMBERS = new Set(['8720194821', '1240098271625']);
const SAMPLE_QRIS_MARKER = 'qris-sample-code';

function hasSampleGiftData(config: unknown): boolean {
  const amplop = (config as { amplopDigital?: { rekening?: unknown; qris?: unknown } } | null)?.amplopDigital;
  const rekening = Array.isArray(amplop?.rekening) ? amplop.rekening : [];
  const sampleAccount = rekening.some((r: { nomor?: unknown }) =>
    SAMPLE_ACCOUNT_NUMBERS.has(String(r?.nomor ?? '').replace(/\D/g, ''))
  );
  return sampleAccount || String(amplop?.qris ?? '').includes(SAMPLE_QRIS_MARKER);
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50);
}

function uniqueSlug(base: string, exceptId?: string): string {
  const root = slugify(base) || 'undangan';
  let candidate = root;
  for (let i = 2; ; i++) {
    const taken = db.invitations.findOne('slug', candidate);
    if (!taken || taken.id === exceptId) return candidate;
    candidate = `${root}-${i}`;
  }
}


/** Versi aman untuk tamu: kata sandi tidak pernah dikirim ke peramban. */
function toPublicInvitation(inv: Invitation, unlocked: boolean) {
  const { kataSandi, ...privasiLain } = inv.privasi || {};
  const terkunci = Boolean(kataSandi) && !unlocked;
  const m = inv.config?.mempelai;
  return {
    ...inv,
    privasi: { ...privasiLain, terkunci },
    versi: [],
    namaPasangan: `${m?.wanita?.namaPanggilan || ''} & ${m?.pria?.namaPanggilan || ''}`,
    config: terkunci ? null : inv.config,
  };
}

const kodeLink = (nama: string) => encodeURIComponent(nama.trim()).replace(/%20/g, '+');

// ---------------------------------------------------------------- invitations

router.get(
  '/',
  handle((req, res) => {
    const user = requireAuth(req);
    const all = req.query.semua === '1' && user.peran === 'admin';
    res.json((all ? db.invitations.all() : db.invitations.where('ownerId', user.id)).map(forManager));
  })
);

/** Halaman undangan untuk tamu: hanya yang sudah terbit. */
router.get(
  '/publik/:slug',
  handle((req, res) => {
    const inv = findInvitation(req.params.slug);
    const viewer = req.user;
    const isManager = viewer && inv && (inv.ownerId === viewer.id || viewer.peran === 'admin');
    if (!inv || (inv.status !== 'terbit' && !isManager)) {
      throw notFound('Undangan tidak ditemukan atau belum diterbitkan');
    }
    if (!isManager) assertNotExpired(inv);
    res.json(toPublicInvitation(inv, checkUnlock(req, inv)));
  })
);

router.get(
  '/:id',
  handle((req, res) => {
    res.json(forManager(loadManaged(req, req.params.id)));
  })
);

router.post(
  '/',
  handle((req, res) => {
    const user = requireAuth(req);
    const body = req.body as Partial<Invitation>;
    const config = validateConfig(externalizeDataUrls(body?.config));
    const template = db.templates.get(String(body.templateId)) || db.templates.findOne('slug', String(body.templateId));
    if (!template) throw badRequest('Template tidak ditemukan');

    const m = config.mempelai;
    const created: Invitation = {
      id: newId('inv'),
      ownerId: user.id,
      templateId: template.id,
      slug: uniqueSlug(body.slug || `${m?.wanita?.namaPanggilan || ''}-${m?.pria?.namaPanggilan || ''}`),
      status: 'draf',
      tanggalAcara: String(body.tanggalAcara || '').slice(0, 40),
      privasi: {},
      config,
      versi: [],
    };
    res.status(201).json(db.invitations.put(created));
  })
);

router.put(
  '/:id',
  handle((req, res) => {
    const user = requireAuth(req);
    const current = loadManaged(req, req.params.id);
    const body = req.body as Invitation;
    const config = validateConfig(externalizeDataUrls(body?.config));

    const slug = String(body.slug || current.slug).trim().toLowerCase();
    if (!SLUG_RE.test(slug)) {
      throw badRequest('Tautan hanya boleh berisi huruf kecil, angka, dan tanda hubung (3–60 karakter)');
    }
    const taken = db.invitations.findOne('slug', slug);
    if (taken && taken.id !== current.id) throw new HttpError(409, `Tautan "${slug}" sudah dipakai. Coba variasi lain.`);

    let status = body.status || current.status;
    if (status === 'kedaluwarsa' && current.status !== 'kedaluwarsa' && user.peran !== 'admin') status = current.status;
    if (current.status === 'kedaluwarsa' && user.peran !== 'admin') {
      throw forbidden('Undangan ini dinonaktifkan oleh administrator. Hubungi kami untuk bantuan.');
    }
    const requestedTemplate = typeof body.templateId === 'string' ? body.templateId : '';
    const templateId = requestedTemplate && db.templates.get(requestedTemplate) ? requestedTemplate : current.templateId;

    // Terbit (atau tetap terbit dengan template baru) hanya bila paket lunas mencukupi template.
    const publishing = status === 'terbit' && (current.status !== 'terbit' || templateId !== current.templateId);
    if (publishing && user.peran !== 'admin') assertCanPublish(current, templateId);
    // Saat menerbitkan, atau bila rekening contoh baru ditambahkan ke undangan yang sudah terbit.
    // Undangan lama yang sudah terbit dengan data contoh tetap bisa disimpan otomatis.
    const newSampleGift =
      hasSampleGiftData(config) && (current.status !== 'terbit' || !hasSampleGiftData(current.config));
    if (status === 'terbit' && user.peran !== 'admin' && newSampleGift) {
      throw badRequest(
        'Rekening atau QRIS amplop digital masih berisi data contoh. Ganti dengan milik Anda atau kosongkan sebelum menerbitkan.'
      );
    }

    const kataSandiBaru = optionalString(body.privasi?.kataSandi, 60);
    const kedaluwarsa = optionalString(body.privasi?.kedaluwarsa, 40);
    if (kedaluwarsa && Number.isNaN(Date.parse(kedaluwarsa))) throw badRequest('Tanggal kedaluwarsa tidak valid');

    const updated: Invitation = {
      ...current,
      templateId,
      slug,
      status,
      tanggalAcara: typeof body.tanggalAcara === 'string' && body.tanggalAcara ? body.tanggalAcara.slice(0, 40) : current.tanggalAcara,
      privasi: {
        kataSandi: kataSandiBaru ? sealSecret(kataSandiBaru) : undefined,
        kedaluwarsa,
      },
      config,
      versi: (sanitizeVersions(externalizeDataUrls(body.versi)) as Invitation['versi'] | undefined) ?? current.versi,
    };
    res.json(forManager(db.invitations.put(updated)));
  })
);

router.post(
  '/:id/duplikat',
  handle((req, res) => {
    const source = loadManaged(req, req.params.id);
    const copy: Invitation = {
      ...structuredClone(source),
      id: newId('inv'),
      ownerId: requireAuth(req).id,
      slug: uniqueSlug(`${source.slug}-salinan`),
      status: 'draf',
      versi: [],
    };
    res.status(201).json(forManager(db.invitations.put(copy)));
  })
);

router.delete(
  '/:id',
  handle((req, res) => {
    const inv = loadManaged(req, req.params.id);
    transaction(() => {
      db.guests.deleteWhere('invitationId', inv.id);
      db.rsvps.deleteWhere('invitationId', inv.id);
      db.wishes.deleteWhere('invitationId', inv.id);
      db.invitations.delete(inv.id);
    });
    res.status(204).end();
  })
);

router.post(
  '/:id/takedown',
  handle((req, res) => {
    requireAdmin(req);
    const inv = findInvitation(req.params.id);
    if (!inv) throw notFound('Undangan tidak ditemukan');
    const alasan = optionalString(req.body?.alasan, 300) || 'Pelanggaran ketentuan';
    db.invitations.put({ ...inv, status: 'kedaluwarsa' });
    const reportId = optionalString(req.body?.reportId, 80);
    const report = reportId ? db.reports.get(reportId) : undefined;
    if (report) db.reports.put({ ...report, status: 'ditindak', catatanTindakan: `Takedown: ${alasan}` });
    res.json(forManager(db.invitations.get(inv.id)!));
  })
);

// ---------------------------------------------------------------- guests

router.get(
  '/:id/tamu',
  handle((req, res) => {
    res.json(db.guests.where('invitationId', loadManaged(req, req.params.id).id));
  })
);

function buildGuest(invitationId: string, row: { nama?: unknown; kelompok?: unknown; kontak?: unknown }): Guest {
  const nama = requireString(row.nama, 'Nama tamu', 100);
  return {
    id: newId('gst'),
    invitationId,
    nama,
    kelompok: optionalString(row.kelompok, 60) || 'Umum',
    kontak: cleanPhone(row.kontak),
    kodeLink: kodeLink(nama),
    statusKirim: 'belum_dikirim',
  };
}

router.post(
  '/:id/tamu',
  handle((req, res) => {
    const inv = loadManaged(req, req.params.id);
    assertGuestQuota(inv, 1);
    res.status(201).json(db.guests.put(buildGuest(inv.id, req.body || {})));
  })
);

router.post(
  '/:id/tamu/impor',
  handle((req, res) => {
    const inv = loadManaged(req, req.params.id);
    const rows = Array.isArray(req.body?.rows) ? req.body.rows : [];
    if (rows.length > 5000) throw badRequest('Maksimal 5.000 tamu per impor');
    const valid = rows.filter((r: { nama?: unknown }) => typeof r?.nama === 'string' && r.nama.trim());
    assertGuestQuota(inv, valid.length);
    const created = transaction(() =>
      valid
        .map((r: Record<string, unknown>) => db.guests.put(buildGuest(inv.id, r)))
    );
    res.status(201).json(created);
  })
);

router.delete(
  '/:id/tamu',
  handle((req, res) => {
    db.guests.deleteWhere('invitationId', loadManaged(req, req.params.id).id);
    res.status(204).end();
  })
);

export const guestRouter = Router();

function loadGuest(req: Request): Guest {
  const guest = db.guests.get(req.params.id);
  if (!guest) throw notFound('Tamu tidak ditemukan');
  loadManaged(req, guest.invitationId);
  return guest;
}

guestRouter.patch(
  '/:id',
  handle((req, res) => {
    const guest = loadGuest(req);
    const status = req.body?.statusKirim as GuestStatusKirim;
    if (!GUEST_STATUSES.includes(status)) throw badRequest('Status kirim tidak valid');
    res.json(db.guests.put({ ...guest, statusKirim: status }));
  })
);

guestRouter.delete(
  '/:id',
  handle((req, res) => {
    db.guests.delete(loadGuest(req).id);
    res.status(204).end();
  })
);

// ---------------------------------------------------------------- RSVP

router.get(
  '/:id/rsvp',
  handle((req, res) => {
    res.json(db.rsvps.where('invitationId', loadManaged(req, req.params.id).id));
  })
);

router.post(
  '/:id/rsvp',
  rateLimit('rsvp', 20, 10 * MINUTE, (req) => `${req.params.id}:${clientIp(req)}`),
  handle((req, res) => {
    const inv = loadPublic(req, req.params.id);
    const hadir = req.body?.hadir as RsvpAttendance;
    if (!ATTENDANCE.includes(hadir)) throw badRequest('Pilih status kehadiran');
    const jumlah = Math.max(0, Math.min(20, Math.round(Number(req.body?.jumlah) || 0)));
    const rsvp: Rsvp = {
      id: newId('rsvp'),
      invitationId: inv.id,
      guestId: optionalString(req.body?.guestId, 80),
      nama: requireString(req.body?.nama, 'Nama', 100),
      hadir,
      jumlah: hadir === 'tidak' ? 0 : Math.max(1, jumlah),
      catatan: optionalString(req.body?.catatan, 500) || '',
      waktu: new Date().toISOString(),
    };
    if (isBot(req.body)) return res.status(201).json(rsvp);
    res.status(201).json(db.rsvps.put(rsvp));
  })
);

// ---------------------------------------------------------------- wishes

router.get(
  '/:id/ucapan',
  handle((req, res) => {
    if (req.query.semua === '1') {
      return res.json(db.wishes.where('invitationId', loadManaged(req, req.params.id).id));
    }
    const inv = findInvitation(req.params.id);
    if (!inv || (inv.status !== 'terbit' && !isManagerOf(req, inv))) return res.json([]);
    if (!isManagerOf(req, inv)) {
      assertNotExpired(inv);
      assertUnlocked(req, inv);
    }
    res.json(db.wishes.where('invitationId', inv.id).filter((w) => w.tampil));
  })
);

router.post(
  '/:id/ucapan',
  rateLimit('ucapan', 10, 10 * MINUTE, (req) => `${req.params.id}:${clientIp(req)}`),
  handle((req, res) => {
    const inv = loadPublic(req, req.params.id);
    const wish: Wish = {
      id: newId('wsh'),
      invitationId: inv.id,
      nama: requireString(req.body?.nama, 'Nama', 100),
      isi: requireString(req.body?.isi, 'Ucapan', 1000),
      tampil: true,
      waktu: new Date().toISOString(),
    };
    if (isBot(req.body)) return res.status(201).json(wish);
    res.status(201).json(db.wishes.put(wish));
  })
);

export const wishRouter = Router();

function loadWish(req: Request): Wish {
  const wish = db.wishes.get(req.params.id);
  if (!wish) throw notFound('Ucapan tidak ditemukan');
  loadManaged(req, wish.invitationId);
  return wish;
}

wishRouter.patch(
  '/:id',
  handle((req, res) => {
    const wish = loadWish(req);
    res.json(db.wishes.put({ ...wish, tampil: Boolean(req.body?.tampil) }));
  })
);

wishRouter.delete(
  '/:id',
  handle((req, res) => {
    db.wishes.delete(loadWish(req).id);
    res.status(204).end();
  })
);

export default router;
