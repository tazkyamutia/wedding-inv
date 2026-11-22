import { Router } from 'express';
import { requireAdmin, requireAuth, toPublicUser } from '../auth.js';
import { badRequest, handle, newId, notFound, optionalString, requireString } from '../http.js';
import { db } from '../store.js';
import { issueResetLink } from './auth.routes.js';
import type { ModerationReport, UserStatus } from '../types.js';

const router = Router();

// -------------------------------------------------------------------- Users
router.get(
  '/users',
  handle((req, res) => {
    requireAdmin(req);
    res.json(db.users.all().map(toPublicUser));
  })
);

router.patch(
  '/users/:id',
  handle((req, res) => {
    const admin = requireAdmin(req);
    const record = db.users.get(req.params.id);
    if (!record) throw notFound('Pengguna tidak ditemukan');
    const status = req.body?.status as UserStatus;
    if (status !== 'aktif' && status !== 'ditangguhkan') throw badRequest('Status tidak valid');
    if (record.id === admin.id) throw badRequest('Anda tidak bisa menangguhkan akun sendiri');
    res.json(toPublicUser(db.users.put({ ...record, status })));
  })
);

/** Tautan reset sandi sekali pakai (1 jam) untuk dikirim admin secara manual, mis. lewat WhatsApp. */
router.post(
  '/users/:id/reset-sandi',
  handle((req, res) => {
    requireAdmin(req);
    const record = db.users.get(req.params.id);
    if (!record) throw notFound('Pengguna tidak ditemukan');
    res.json(issueResetLink(record));
  })
);

// --------------------------------------------------------------- Moderation
router.get(
  '/moderation-reports',
  handle((req, res) => {
    requireAdmin(req);
    res.json(db.reports.all());
  })
);

/** Laporan dari pengguna yang masuk (mis. ucapan tidak pantas). */
router.post(
  '/moderation-reports',
  handle((req, res) => {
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
    res.status(201).json(db.reports.put(report));
  })
);

router.patch(
  '/moderation-reports/:id',
  handle((req, res) => {
    requireAdmin(req);
    const report = db.reports.get(req.params.id);
    if (!report) throw notFound('Laporan tidak ditemukan');
    const status = req.body?.status;
    if (status !== 'ditindak' && status !== 'diabaikan') throw badRequest('Status tidak valid');
    res.json(db.reports.put({ ...report, status, catatanTindakan: optionalString(req.body?.catatanTindakan, 500) }));
  })
);

export default router;
