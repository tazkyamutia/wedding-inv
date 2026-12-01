import { Router } from 'express';
import { hashPassword, isKnownDefaultPassword, requireAdmin, requireAuth, toPublicUser } from '../auth.js';
import { badRequest, handle, HttpError, newId, notFound, optionalString, requireString } from '../http.js';
import { db } from '../store.js';
import { notifyAdmins } from '../notify.js';
import { deleteUserCascade, EMAIL_RE, issueResetLink, normalizeWhatsapp, WEAK_PASSWORD_MSG } from './auth.routes.js';
import type { ModerationReport, UserRecord, UserRole, UserStatus } from '../types.js';

const router = Router();

// -------------------------------------------------------------------- Users
router.get(
  '/users',
  handle(async (req, res) => {
    requireAdmin(req);
    res.json((await db.users.all()).map(toPublicUser));
  })
);

const ROLES: UserRole[] = ['pasangan', 'admin'];
const STATUSES: UserStatus[] = ['aktif', 'ditangguhkan'];

const parseEmail = (value: unknown) => {
  const email = requireString(value, 'Email', 120).toLowerCase();
  if (!EMAIL_RE.test(email)) throw badRequest('Format email tidak valid');
  return email;
};

const parsePassword = (value: unknown) => {
  const password = typeof value === 'string' ? value : '';
  if (password.length < 8 || password.length > 128) throw badRequest('Kata sandi 8–128 karakter');
  if (isKnownDefaultPassword(password)) throw badRequest(WEAK_PASSWORD_MSG);
  return password;
};

const activeAdminCount = async () =>
  (await db.users.where('peran', 'admin')).filter((u) => u.status === 'aktif').length;

/** Admin menambah pengguna baru dengan kata sandi awal. */
router.post(
  '/users',
  handle(async (req, res) => {
    requireAdmin(req);
    const nama = requireString(req.body?.nama, 'Nama', 80);
    const email = parseEmail(req.body?.email);
    const password = parsePassword(req.body?.password);
    const peran = req.body?.peran as UserRole;
    if (!ROLES.includes(peran)) throw badRequest('Peran tidak valid');
    const whatsapp = normalizeWhatsapp(req.body?.whatsapp);
    if (await db.users.findOne('email', email)) throw new HttpError(409, 'Email ini sudah terdaftar');
    const record: UserRecord = {
      id: newId('usr'),
      email,
      nama,
      peran,
      status: 'aktif',
      dibuatPada: new Date().toISOString(),
      ...(whatsapp ? { whatsapp } : {}),
      passwordHash: hashPassword(password),
    };
    res.status(201).json(toPublicUser(await db.users.put(record)));
  })
);

/** Ubah data pengguna. Field yang tidak dikirim tidak diubah. */
router.patch(
  '/users/:id',
  handle(async (req, res) => {
    const admin = requireAdmin(req);
    const record = await db.users.get(req.params.id);
    if (!record) throw notFound('Pengguna tidak ditemukan');
    const body = req.body ?? {};
    const isSelf = record.id === admin.id;
    const next: UserRecord = { ...record };

    if (body.nama !== undefined) next.nama = requireString(body.nama, 'Nama', 80);
    if (body.email !== undefined) {
      next.email = parseEmail(body.email);
      const other = await db.users.findOne('email', next.email);
      if (other && other.id !== record.id) throw new HttpError(409, 'Email ini sudah dipakai pengguna lain');
    }
    if (body.whatsapp !== undefined) {
      const wa = normalizeWhatsapp(body.whatsapp);
      if (wa) next.whatsapp = wa;
      else delete next.whatsapp;
    }
    if (body.peran !== undefined) {
      if (!ROLES.includes(body.peran)) throw badRequest('Peran tidak valid');
      if (isSelf && body.peran !== 'admin') throw badRequest('Anda tidak bisa menurunkan peran akun sendiri');
      next.peran = body.peran;
    }
    if (body.status !== undefined) {
      if (!STATUSES.includes(body.status)) throw badRequest('Status tidak valid');
      if (isSelf && body.status !== 'aktif') throw badRequest('Anda tidak bisa menangguhkan akun sendiri');
      next.status = body.status;
    }
    // Panel admin tidak boleh kehilangan admin aktif terakhir.
    const wasActiveAdmin = record.peran === 'admin' && record.status === 'aktif';
    const isActiveAdmin = next.peran === 'admin' && next.status === 'aktif';
    if (wasActiveAdmin && !isActiveAdmin && (await activeAdminCount()) <= 1) {
      throw badRequest('Harus ada minimal satu admin aktif');
    }
    // Ganti email/peran/status → cabut sesi lama agar hak akses baru langsung berlaku.
    if (next.email !== record.email || next.peran !== record.peran || next.status !== record.status) {
      next.tokenVersion = (record.tokenVersion || 0) + 1;
    }
    res.json(toPublicUser(await db.users.put(next)));
  })
);

/** Hapus pengguna beserta datanya. Pengguna dengan transaksi lunas cukup ditangguhkan. */
router.delete(
  '/users/:id',
  handle(async (req, res) => {
    const admin = requireAdmin(req);
    const record = await db.users.get(req.params.id);
    if (!record) throw notFound('Pengguna tidak ditemukan');
    if (record.id === admin.id) throw badRequest('Anda tidak bisa menghapus akun sendiri');
    if (record.peran === 'admin' && record.status === 'aktif' && (await activeAdminCount()) <= 1) {
      throw badRequest('Harus ada minimal satu admin aktif');
    }
    const paid = (await db.orders.where('userId', record.id)).some((o) => o.status === 'lunas');
    if (paid) {
      throw new HttpError(409, 'Pengguna ini punya transaksi lunas, jadi riwayatnya harus disimpan. Tangguhkan saja akunnya.');
    }
    await deleteUserCascade(record.id);
    res.status(204).end();
  })
);

/** Tautan reset sandi sekali pakai (1 jam) untuk dikirim admin secara manual, mis. lewat WhatsApp. */
router.post(
  '/users/:id/reset-sandi',
  handle(async (req, res) => {
    requireAdmin(req);
    const record = await db.users.get(req.params.id);
    if (!record) throw notFound('Pengguna tidak ditemukan');
    res.json(await issueResetLink(record));
  })
);

/**
 * Admin mengatur ulang kata sandi pengguna secara langsung (mis. pengguna lupa sandi dan
 * tidak bisa menerima email). Semua sesi lama dicabut dan tautan reset yang masih aktif batal.
 * Akun sendiri tidak lewat sini: pakai ganti sandi biasa yang meminta sandi lama.
 */
router.post(
  '/users/:id/kata-sandi',
  handle(async (req, res) => {
    const admin = requireAdmin(req);
    const record = await db.users.get(req.params.id);
    if (!record) throw notFound('Pengguna tidak ditemukan');
    if (record.id === admin.id) {
      throw badRequest('Ganti kata sandi akun sendiri lewat menu profil → Keamanan Akun');
    }
    const password = parsePassword(req.body?.password);
    const { resetTokenHash: _h, resetBerlakuSampai: _b, ...rest } = record;
    await db.users.put({
      ...rest,
      passwordHash: hashPassword(password),
      tokenVersion: (record.tokenVersion || 0) + 1,
    });
    res.status(204).end();
  })
);

// --------------------------------------------------------------- Moderation
router.get(
  '/moderation-reports',
  handle(async (req, res) => {
    requireAdmin(req);
    res.json(await db.reports.all());
  })
);

/** Laporan dari pengguna yang masuk (mis. ucapan tidak pantas). */
router.post(
  '/moderation-reports',
  handle(async (req, res) => {
    const user = requireAuth(req);
    const tipe = req.body?.tipe === 'undangan' ? 'undangan' : 'ucapan';
    const report: ModerationReport = {
      id: newId('rep'),
      tipe,
      targetId: requireString(req.body?.targetId, 'Target', 80),
      targetRingkasan: requireString(req.body?.targetRingkasan, 'Ringkasan', 300),
      pelapor: user.email,
      alasan: requireString(req.body?.alasan, 'Alasan', 500),
      waktu: new Date().toISOString(),
      status: 'menunggu',
    };
    const saved = await db.reports.put(report);
    await notifyAdmins({
      judul: `Laporan ${tipe} baru`,
      isi: `${report.targetRingkasan.slice(0, 100)} — ${report.alasan.slice(0, 100)}`,
      tautan: '/admin?menu=bantuan',
    });
    res.status(201).json(saved);
  })
);

router.patch(
  '/moderation-reports/:id',
  handle(async (req, res) => {
    requireAdmin(req);
    const report = await db.reports.get(req.params.id);
    if (!report) throw notFound('Laporan tidak ditemukan');
    const status = req.body?.status;
    if (status !== 'ditindak' && status !== 'diabaikan') throw badRequest('Status tidak valid');
    res.json(await db.reports.put({ ...report, status, catatanTindakan: optionalString(req.body?.catatanTindakan, 500) }));
  })
);

export default router;
