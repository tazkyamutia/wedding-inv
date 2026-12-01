import { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { HttpError } from './http.js';
import type { User, UserRecord } from './types.js';

// ---------------------------------------------------------------------------
// Password (scrypt + salt acak)
// ---------------------------------------------------------------------------

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${hash}`;
}

/**
 * Sidik jari SHA-256 kata sandi bawaan akun demo lama yang pernah tertulis di repo
 * (jadi sudah publik). Disimpan sebagai hash agar teks aslinya tidak ada di kode.
 */
const KNOWN_DEFAULT_PASSWORDS = new Set([
  'ac9689e2272427085e35b9d3e3e8bed88cb3434828b43b86fc0596cad4c6e270',
  '0ead2060b65992dca4769af601a1b3a35ef38cfad2c2c465bb160ea764157c5d',
]);

/** true bila kata sandi termasuk kata sandi bawaan yang sudah bocor/publik. */
export function isKnownDefaultPassword(password: string): boolean {
  return KNOWN_DEFAULT_PASSWORDS.has(createHash('sha256').update(password).digest('hex'));
}

export function verifyPassword(password: string, stored: string): boolean {
  const [, salt, hash] = stored.split('$');
  if (!salt || !hash) return false;
  const candidate = scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, 'hex');
  return expected.length === candidate.length && timingSafeEqual(expected, candidate);
}

// ---------------------------------------------------------------------------
// Token sesi (JWT HS256)
// ---------------------------------------------------------------------------

const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 hari

function secret(): string {
  const s = process.env.JWT_SECRET;
  if (!s || s.length < 16) {
    throw new Error('JWT_SECRET belum diatur (minimal 16 karakter). Salin backend/.env.example ke backend/.env.');
  }
  return s;
}

const b64url = (input: Buffer | string) => Buffer.from(input).toString('base64url');

/** `ver` = tokenVersion pengguna; menaikkannya mencabut semua token lama. */
export function signToken(userId: string, ver = 0): string {
  const header = b64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const now = Math.floor(Date.now() / 1000);
  const payload = b64url(JSON.stringify({ sub: userId, ver, iat: now, exp: now + TOKEN_TTL_SECONDS }));
  const sig = createHmac('sha256', secret()).update(`${header}.${payload}`).digest('base64url');
  return `${header}.${payload}.${sig}`;
}

function verifyToken(token: string): { sub: string; ver: number } | null {
  const [header, payload, sig] = token.split('.');
  if (!header || !payload || !sig) return null;
  const expected = createHmac('sha256', secret()).update(`${header}.${payload}`).digest();
  const given = Buffer.from(sig, 'base64url');
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString()) as { sub: string; exp: number; ver?: number };
    if (data.exp < Math.floor(Date.now() / 1000)) return null;
    return { sub: data.sub, ver: Number(data.ver) || 0 };
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Middleware
// ---------------------------------------------------------------------------

declare module 'express-serve-static-core' {
  interface Request {
    user?: User;
  }
}

/** Dipasang di semua rute: mengisi req.user bila token valid. */
export function createAuthenticate(findUser: (id: string) => Promise<UserRecord | undefined>) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const header = req.headers.authorization;
    const claims = header?.startsWith('Bearer ') ? verifyToken(header.slice(7)) : null;
    if (!claims) return next();
    findUser(claims.sub)
      .then((record) => {
        if (record && record.status === 'aktif' && (record.tokenVersion || 0) === claims.ver) {
          req.user = toPublicUser(record);
        }
        next();
      })
      .catch(next);
  };
}

export function requireAuth(req: Request): User {
  if (!req.user) throw new HttpError(401, 'Silakan masuk terlebih dahulu');
  return req.user;
}

export function requireAdmin(req: Request): User {
  const user = requireAuth(req);
  if (user.peran !== 'admin') throw new HttpError(403, 'Khusus administrator');
  return user;
}

export function toPublicUser(record: UserRecord): User {
  const { passwordHash: _p, tokenVersion: _v, resetTokenHash: _r, resetBerlakuSampai: _b, ...user } = record;
  return user;
}
