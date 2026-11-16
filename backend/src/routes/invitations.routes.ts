import { Router, type Request } from 'express';
import { requireAdmin, requireAuth } from '../auth.js';
import { transaction } from '../db.js';
import { badRequest, forbidden, handle, HttpError, newId, notFound, optionalString, requireString } from '../http.js';
import { db } from '../store.js';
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

/** Undangan terbit yang boleh diakses tamu (untuk RSVP & ucapan). */
function loadPublic(key: string): Invitation {
  const inv = findInvitation(key);
  if (!inv || inv.status !== 'terbit') throw notFound('Undangan tidak ditemukan atau belum diterbitkan');
  return inv;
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

const hasPaidOrder = (invitationId: string) =>
  db.orders.where('invitationId', invitationId).some((o) => o.status === 'lunas');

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
    res.json(all ? db.invitations.all() : db.invitations.where('ownerId', user.id));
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
    const given = String(req.headers['x-kata-sandi'] || '');
    const kataSandi = inv.privasi?.kataSandi;
    if (kataSandi && given && given !== kataSandi) throw new HttpError(403, 'Kata sandi undangan salah');
    res.json(toPublicInvitation(inv, Boolean(isManager) || !kataSandi || given === kataSandi));
  })
);

router.get(
  '/:id',
  handle((req, res) => {
    res.json(loadManaged(req, req.params.id));
  })
);

router.post(
  '/',
  handle((req, res) => {
    const user = requireAuth(req);
    const body = req.body as Partial<Invitation>;
    if (!body?.config || typeof body.config !== 'object') throw badRequest('Data undangan tidak lengkap');
    const template = db.templates.get(String(body.templateId)) || db.templates.findOne('slug', String(body.templateId));
    if (!template) throw badRequest('Template tidak ditemukan');

    const m = body.config.mempelai;
    const created: Invitation = {
      id: newId('inv'),
      ownerId: user.id,
      templateId: template.id,
      slug: uniqueSlug(body.slug || `${m?.wanita?.namaPanggilan || ''}-${m?.pria?.namaPanggilan || ''}`),
      status: 'draf',
      tanggalAcara: String(body.tanggalAcara || ''),
      privasi: {},
      config: body.config,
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
    if (!body?.config) throw badRequest('Data undangan tidak lengkap');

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
    if (status === 'terbit' && current.status !== 'terbit' && user.peran !== 'admin' && !hasPaidOrder(current.id)) {
      throw new HttpError(402, 'Selesaikan pembayaran paket terlebih dahulu untuk menerbitkan undangan ini.');
    }

    const templateId = db.templates.get(body.templateId) ? body.templateId : current.templateId;
    const updated: Invitation = {
      ...current,
      templateId,
      slug,
      status,
      tanggalAcara: body.tanggalAcara || current.tanggalAcara,
      privasi: {
        kataSandi: optionalString(body.privasi?.kataSandi, 60),
        kedaluwarsa: optionalString(body.privasi?.kedaluwarsa, 40),
      },
      config: body.config,
      versi: Array.isArray(body.versi) ? body.versi.slice(0, 20) : current.versi,
    };
    res.json(db.invitations.put(updated));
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
    res.status(201).json(db.invitations.put(copy));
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
    res.json(db.invitations.get(inv.id));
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
    kontak: optionalString(row.kontak, 40),
    kodeLink: kodeLink(nama),
    statusKirim: 'belum_dikirim',
  };
}

router.post(
  '/:id/tamu',
  handle((req, res) => {
    const inv = loadManaged(req, req.params.id);
    res.status(201).json(db.guests.put(buildGuest(inv.id, req.body || {})));
  })
);

router.post(
  '/:id/tamu/impor',
  handle((req, res) => {
    const inv = loadManaged(req, req.params.id);
    const rows = Array.isArray(req.body?.rows) ? req.body.rows : [];
    if (rows.length > 5000) throw badRequest('Maksimal 5.000 tamu per impor');
    const created = transaction(() =>
      rows
        .filter((r: { nama?: unknown }) => typeof r?.nama === 'string' && r.nama.trim())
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
  handle((req, res) => {
    const inv = loadPublic(req.params.id);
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
    if (!inv) return res.json([]);
    res.json(db.wishes.where('invitationId', inv.id).filter((w) => w.tampil));
  })
);

router.post(
  '/:id/ucapan',
  handle((req, res) => {
    const inv = loadPublic(req.params.id);
    const wish: Wish = {
      id: newId('wsh'),
      invitationId: inv.id,
      nama: requireString(req.body?.nama, 'Nama', 100),
      isi: requireString(req.body?.isi, 'Ucapan', 1000),
      tampil: true,
      waktu: new Date().toISOString(),
    };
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
