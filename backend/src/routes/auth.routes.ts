import { randomBytes } from 'node:crypto';
import { Router } from 'express';
import { hashPassword, isKnownDefaultPassword, requireAuth, signToken, toPublicUser, verifyPassword } from '../auth.js';

import { transaction } from '../db.js';
import { badRequest, handle, HttpError, newId, requireString } from '../http.js';
import { appUrl, sendMail } from '../mailer.js';
import { assertNotBlocked, clearLimit, clientIp, hit, HOUR, MINUTE, rateLimit } from '../rateLimit.js';
import { hashToken, newOneTimeToken } from '../secrets.js';
import { db } from '../store.js';
import type { UserRecord } from '../types.js';

const router = Router();
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const WEAK_PASSWORD_MSG = 'Kata sandi ini terlalu umum. Gunakan kata sandi lain.';

/** Normalisasi WhatsApp opsional (08…, 628…, +628…) → +628…; '' bila kosong. Melempar 400 bila tidak valid. */
export function normalizeWhatsapp(value: unknown): string {
  const raw = typeof value === 'string' ? value.replace(/[\s-]/g, '') : '';
  if (!raw) return '';
  const lokal = raw.replace(/^(?:\+?62|0)/, '');
  if (!/^8\d{7,11}$/.test(lokal)) throw badRequest('Nomor WhatsApp tidak valid');
  return `+62${lokal}`;
}

/** Hapus pengguna beserta undangan (tamu, RSVP, ucapan), pesanan, tiket, dan notifikasinya. */
export async function deleteUserCascade(userId: string): Promise<void> {
  await transaction(async () => {
    for (const inv of await db.invitations.where('ownerId', userId)) {
      await db.guests.deleteWhere('invitationId', inv.id);
      await db.rsvps.deleteWhere('invitationId', inv.id);
      await db.wishes.deleteWhere('invitationId', inv.id);
      await db.invitations.delete(inv.id);
    }
    for (const t of await db.tickets.where('userId', userId)) {
      await db.ticketMessages.deleteWhere('ticketId', t.id);
      await db.tickets.delete(t.id);
    }
    await db.notifications.deleteWhere('userId', userId);
    await db.orders.deleteWhere('userId', userId);
    await db.users.delete(userId);
  });
}
const RESET_TTL_MS = HOUR;

const session = (record: UserRecord) => ({ token: signToken(record.id, record.tokenVersion || 0), user: toPublicUser(record) });

/** Naikkan versi token: semua sesi lama (perangkat lain) langsung keluar. */
const revokeSessions = (record: UserRecord): UserRecord => ({ ...record, tokenVersion: (record.tokenVersion || 0) + 1 });

/** Buat tautan reset sekali pakai (berlaku 1 jam). Yang disimpan hanya hash token. */
export async function issueResetLink(record: UserRecord): Promise<{ url: string; berlakuSampai: string }> {
  const { token, hash } = newOneTimeToken();
  const berlakuSampai = new Date(Date.now() + RESET_TTL_MS).toISOString();
  await db.users.put({ ...record, resetTokenHash: hash, resetBerlakuSampai: berlakuSampai });
  return { url: `${appUrl()}/#/reset-sandi?token=${token}`, berlakuSampai };
}

router.post(
  '/register',
  rateLimit('register', 10, HOUR),
  handle(async (req, res) => {
    const nama = requireString(req.body?.nama, 'Nama', 80);
    const email = requireString(req.body?.email, 'Email', 120).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!EMAIL_RE.test(email)) throw badRequest('Format email tidak valid');
    if (password.length < 8) throw badRequest('Kata sandi minimal 8 karakter');
    if (isKnownDefaultPassword(password)) throw badRequest(WEAK_PASSWORD_MSG);
    // WhatsApp opsional: terima 08…, 628…, +628…, simpan seragam sebagai +628…
    const waRaw = typeof req.body?.whatsapp === 'string' ? req.body.whatsapp.replace(/[\s-]/g, '') : '';
    const waLokal = waRaw.replace(/^(?:\+?62|0)/, '');
    if (waRaw && !/^8\d{7,11}$/.test(waLokal)) throw badRequest('Nomor WhatsApp tidak valid');
    if (await db.users.findOne('email', email)) {
      throw new HttpError(409, 'Email ini sudah terdaftar. Silakan masuk dengan kata sandi Anda.');
    }

    const record = await db.users.put({
      id: newId('usr'),
      email,
      nama,
      peran: 'pasangan',
      status: 'aktif',
      dibuatPada: new Date().toISOString(),
      ...(waRaw ? { whatsapp: `+62${waLokal}` } : {}),
      passwordHash: hashPassword(password),
    });
    res.status(201).json(session(record));
  })
);

router.post(
  '/login',
  rateLimit('login-ip', 50, 15 * MINUTE),
  handle(async (req, res) => {
    const email = requireString(req.body?.email, 'Email', 120).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    // Kegagalan dihitung per akun + IP: 10 kali salah → tunggu 15 menit.
    const failKey = `login-gagal:${email}:${clientIp(req)}`;
    assertNotBlocked(failKey, 10);
    const record = await db.users.findOne('email', email);
    if (!record || !verifyPassword(password, record.passwordHash)) {
      hit(failKey, 1_000, 15 * MINUTE);
      throw new HttpError(401, 'Email atau kata sandi salah');
    }
    clearLimit(failKey);
    if (record.status === 'ditangguhkan') {
      throw new HttpError(403, 'Akun ini sedang ditangguhkan oleh administrator.');
    }
    // Di produksi, kata sandi bawaan yang sudah publik tidak boleh dipakai masuk.
    if (process.env.NODE_ENV === 'production' && isKnownDefaultPassword(password)) {
      throw new HttpError(403, 'Kata sandi akun ini tidak aman lagi. Atur ulang lewat "Lupa kata sandi".');
    }
    res.json(session(record));
  })
);

/* ---------- Masuk dengan Google ---------- */

/** Client ID OAuth Google (dari Google Cloud Console). Kosong = fitur nonaktif. */
const googleClientId = () => (process.env.GOOGLE_CLIENT_ID || '').trim();

/** Frontend membaca Client ID dari sini, jadi cukup satu variabel di backend/.env. */
router.get(
  '/google/config',
  handle(async (_req, res) => {
    res.json({ clientId: googleClientId() || null });
  })
);

type GoogleTokenInfo = { aud?: string; azp?: string; email?: string; email_verified?: string | boolean; expires_in?: string };
type GoogleUserInfo = { email?: string; email_verified?: boolean; name?: string };

/**
 * Tukar access token Google (dari popup Google Identity Services) dengan sesi Sakralin.
 * Token diverifikasi ke Google: harus diterbitkan untuk Client ID kita dan emailnya terverifikasi.
 * Email yang sudah terdaftar langsung masuk; email baru dibuatkan akun pasangan.
 */
router.post(
  '/google',
  rateLimit('google', 30, 15 * MINUTE),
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

    let record = await db.users.findOne('email', email);
    if (record?.status === 'ditangguhkan') {
      throw new HttpError(403, 'Akun ini sedang ditangguhkan oleh administrator.');
    }
    let created = false;
    if (!record) {
      record = await db.users.put({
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
    res.status(created ? 201 : 200).json({ ...session(record), created });
  })
);

router.get(
  '/me',
  handle(async (req, res) => {
    res.json({ user: requireAuth(req) });
  })
);

/**
 * Ubah profil sendiri. Hanya `nama` dan `whatsapp` yang boleh diubah di sini;
 * email, peran, dan status sengaja tidak diterima (email dipakai untuk masuk & reset sandi).
 */
router.patch(
  '/me',
  rateLimit('profil', 30, 15 * MINUTE),
  handle(async (req, res) => {
    const user = requireAuth(req);
    const record = (await db.users.get(user.id))!;
    const next: UserRecord = { ...record };
    if (req.body?.nama !== undefined) next.nama = requireString(req.body.nama, 'Nama', 80);
    if (req.body?.whatsapp !== undefined) {
      const wa = normalizeWhatsapp(req.body.whatsapp);
      if (wa) next.whatsapp = wa;
      else delete next.whatsapp;
    }
    const saved = await db.users.put(next);
    res.json({ user: toPublicUser(saved) });
  })
);

/* ---------- Lupa / reset / ganti kata sandi ---------- */

/** Selalu menjawab sama, terdaftar atau tidak, agar email tidak bisa ditebak. */
router.post(
  '/lupa-sandi',
  rateLimit('lupa-sandi', 5, HOUR),
  handle(async (req, res) => {
    const email = requireString(req.body?.email, 'Email', 120).toLowerCase();
    if (!EMAIL_RE.test(email)) throw badRequest('Format email tidak valid');
    const record = await db.users.findOne('email', email);
    if (record && record.status === 'aktif') {
      try {
        hit(`lupa-sandi-email:${email}`, 3, HOUR);
        const { url } = await issueResetLink(record);
        await sendMail(
          email,
          'Atur ulang kata sandi Sakralin',
          `Halo ${record.nama},\n\nKami menerima permintaan untuk mengatur ulang kata sandi akun Anda. Buka tautan berikut dalam 1 jam:\n\n${url}\n\nAbaikan email ini bila Anda tidak memintanya; kata sandi Anda tidak berubah.\n\nSalam,\nTim Sakralin`
        );
      } catch {
        // batas per email terlampaui: tetap jawab sama
      }
    }
    res.json({
      message: 'Bila email tersebut terdaftar, tautan untuk mengatur ulang kata sandi sudah kami kirim. Periksa kotak masuk dan folder spam.',
    });
  })
);

router.post(
  '/reset-sandi',
  rateLimit('reset-sandi', 10, 15 * MINUTE),
  handle(async (req, res) => {
    const token = typeof req.body?.token === 'string' ? req.body.token.trim() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (password.length < 8) throw badRequest('Kata sandi minimal 8 karakter');
    if (isKnownDefaultPassword(password)) throw badRequest(WEAK_PASSWORD_MSG);
    const invalid = badRequest('Tautan reset tidak valid atau sudah kedaluwarsa. Minta tautan baru.');
    if (!token) throw invalid;
    const record = await db.users.findOne('resetTokenHash', hashToken(token));
    if (!record || !record.resetBerlakuSampai || Date.parse(record.resetBerlakuSampai) < Date.now()) throw invalid;
    if (record.status !== 'aktif') throw new HttpError(403, 'Akun ini sedang ditangguhkan oleh administrator.');
    const { resetTokenHash: _h, resetBerlakuSampai: _b, ...rest } = revokeSessions(record);
    const updated = await db.users.put({ ...rest, passwordHash: hashPassword(password) });
    res.json(session(updated));
  })
);

router.post(
  '/ganti-sandi',
  rateLimit('ganti-sandi', 10, 15 * MINUTE),
  handle(async (req, res) => {
    const user = requireAuth(req);
    const record = (await db.users.get(user.id))!;
    const lama = typeof req.body?.sandiLama === 'string' ? req.body.sandiLama : '';
    const baru = typeof req.body?.sandiBaru === 'string' ? req.body.sandiBaru : '';
    if (!verifyPassword(lama, record.passwordHash)) throw badRequest('Kata sandi lama salah');
    if (baru.length < 8) throw badRequest('Kata sandi baru minimal 8 karakter');
    if (isKnownDefaultPassword(baru)) throw badRequest(WEAK_PASSWORD_MSG);
    const updated = await db.users.put({ ...revokeSessions(record), passwordHash: hashPassword(baru) });
    res.json(session(updated));
  })
);

/** Cabut semua sesi lain; perangkat ini mendapat token baru. */
router.post(
  '/keluar-semua',
  handle(async (req, res) => {
    const user = requireAuth(req);
    const updated = await db.users.put(revokeSessions((await db.users.get(user.id))!));
    res.json({ token: session(updated).token });
  })
);

/** Hapus akun beserta seluruh undangan, tamu, RSVP, ucapan, dan pesanan miliknya. */
router.delete(
  '/me',
  handle(async (req, res) => {
    const user = requireAuth(req);
    await deleteUserCascade(user.id);
    res.status(204).end();
  })
);

export default router;
