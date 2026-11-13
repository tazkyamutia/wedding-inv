import { Router } from 'express';
import { hashPassword, requireAuth, signToken, toPublicUser, verifyPassword } from '../auth.js';
import { transaction } from '../db.js';
import { badRequest, handle, HttpError, newId, requireString } from '../http.js';
import { db } from '../store.js';

const router = Router();
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post(
  '/register',
  handle((req, res) => {
    const nama = requireString(req.body?.nama, 'Nama', 80);
    const email = requireString(req.body?.email, 'Email', 120).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!EMAIL_RE.test(email)) throw badRequest('Format email tidak valid');
    if (password.length < 8) throw badRequest('Kata sandi minimal 8 karakter');
    if (db.users.findOne('email', email)) {
      throw new HttpError(409, 'Email ini sudah terdaftar. Silakan masuk dengan kata sandi Anda.');
    }

    const record = db.users.put({
      id: newId('usr'),
      email,
      nama,
      peran: 'pasangan',
      status: 'aktif',
      dibuatPada: new Date().toISOString(),
      passwordHash: hashPassword(password),
    });
    res.status(201).json({ token: signToken(record.id), user: toPublicUser(record) });
  })
);

router.post(
  '/login',
  handle((req, res) => {
    const email = requireString(req.body?.email, 'Email', 120).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const record = db.users.findOne('email', email);
    if (!record || !verifyPassword(password, record.passwordHash)) {
      throw new HttpError(401, 'Email atau kata sandi salah');
    }
    if (record.status === 'ditangguhkan') {
      throw new HttpError(403, 'Akun ini sedang ditangguhkan oleh administrator.');
    }
    res.json({ token: signToken(record.id), user: toPublicUser(record) });
  })
);

router.get(
  '/me',
  handle((req, res) => {
    res.json({ user: requireAuth(req) });
  })
);

router.patch(
  '/me',
  handle((req, res) => {
    const user = requireAuth(req);
    const record = db.users.get(user.id)!;
    if (req.body?.nama !== undefined) record.nama = requireString(req.body.nama, 'Nama', 80);
    db.users.put(record);
    res.json({ user: toPublicUser(record) });
  })
);

/** Hapus akun beserta seluruh undangan, tamu, RSVP, ucapan, dan pesanan miliknya. */
router.delete(
  '/me',
  handle((req, res) => {
    const user = requireAuth(req);
    transaction(() => {
      for (const inv of db.invitations.where('ownerId', user.id)) {
        db.guests.deleteWhere('invitationId', inv.id);
        db.rsvps.deleteWhere('invitationId', inv.id);
        db.wishes.deleteWhere('invitationId', inv.id);
        db.invitations.delete(inv.id);
      }
      db.orders.deleteWhere('userId', user.id);
      db.users.delete(user.id);
    });
    res.status(204).end();
  })
);

export default router;
