import { randomBytes } from 'node:crypto';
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
    // WhatsApp opsional: terima 08…, 628…, +628…, simpan seragam sebagai +628…
    const waRaw = typeof req.body?.whatsapp === 'string' ? req.body.whatsapp.replace(/[\s-]/g, '') : '';
    const waLokal = waRaw.replace(/^(?:\+?62|0)/, '');
    if (waRaw && !/^8\d{7,11}$/.test(waLokal)) throw badRequest('Nomor WhatsApp tidak valid');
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
      ...(waRaw ? { whatsapp: `+62${waLokal}` } : {}),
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

/* ---------- Masuk dengan Google ---------- */

/** Client ID OAuth Google (dari Google Cloud Console). Kosong = fitur nonaktif. */
const googleClientId = () => (process.env.GOOGLE_CLIENT_ID || '').trim();

/** Frontend membaca Client ID dari sini, jadi cukup satu variabel di backend/.env. */
router.get(
  '/google/config',
  handle((_req, res) => {
    res.json({ clientId: googleClientId() || null });
  })
);

type GoogleTokenInfo = { aud?: string; azp?: string; email?: string; email_verified?: string | boolean; expires_in?: string };
type GoogleUserInfo = { email?: string; email_verified?: boolean; name?: string };

/**
 * Tukar access token Google (dari popup Google Identity Services) dengan sesi Undangin.
 * Token diverifikasi ke Google: harus diterbitkan untuk Client ID kita dan emailnya terverifikasi.
 * Email yang sudah terdaftar langsung masuk; email baru dibuatkan akun pasangan.
 */
router.post(
  '/google',
  handle(async (req, res) => {
    const clientId = googleClientId();
    if (!clientId) throw new HttpError(503, 'Masuk dengan Google belum diaktifkan di server.');
    const accessToken = typeof req.body?.accessToken === 'string' ? req.body.accessToken : '';
    if (!accessToken) throw badRequest('Token Google tidak ada');

    const infoRes = await fetch(`https://oauth2.googleapis.com/tokeninfo?access_token=${encodeURIComponent(accessToken)}`);
    if (!infoRes.ok) throw new HttpError(401, 'Sesi Google tidak valid. Silakan coba lagi.');
    const info = (await infoRes.json()) as GoogleTokenInfo;
    if (info.aud !== clientId && info.azp !== clientId) {
      throw new HttpError(401, 'Token Google bukan untuk aplikasi ini.');
    }

    const userRes = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!userRes.ok) throw new HttpError(401, 'Gagal membaca profil Google.');
    const profile = (await userRes.json()) as GoogleUserInfo;
    const email = (profile.email || info.email || '').toLowerCase();
    const verified = profile.email_verified === true || info.email_verified === true || info.email_verified === 'true';
    if (!email || !verified) throw new HttpError(401, 'Email Google belum terverifikasi.');

    let record = db.users.findOne('email', email);
    if (record?.status === 'ditangguhkan') {
      throw new HttpError(403, 'Akun ini sedang ditangguhkan oleh administrator.');
    }
    let created = false;
    if (!record) {
      record = db.users.put({
        id: newId('usr'),
        email,
        nama: (profile.name || email.split('@')[0]).slice(0, 80),
        peran: 'pasangan',
        status: 'aktif',
        dibuatPada: new Date().toISOString(),
        // Akun Google tidak memakai kata sandi; isi acak agar login sandi tidak bisa ditebak.
        passwordHash: hashPassword(randomBytes(32).toString('hex')),
      });
      created = true;
    }
    res.status(created ? 201 : 200).json({ token: signToken(record.id), user: toPublicUser(record), created });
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
