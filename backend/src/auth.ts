import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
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
