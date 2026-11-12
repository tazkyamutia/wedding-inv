import { Request, Response, NextFunction } from 'express';
import { db } from '../data/store.js';
import { User } from '../types/index.js';

/** Pengguna yang sudah diverifikasi oleh middleware, tersedia di res.locals.user. */
export type AuthedLocals = { user: User };

/**
 * Ambil pengguna dari header `Authorization: Bearer dendang-token-<userId>-<timestamp>`
 * (format token yang dikeluarkan /api/auth/login & /register).
 */
export const userFromRequest = (req: Request): User | undefined => {
  const raw = req.headers.authorization?.replace(/^Bearer\s+/i, '').trim();
  const match = raw?.match(/^dendang-token-(.+)-\d+$/);
  return match ? db.getUserById(match[1]) : undefined;
};

/** Hanya admin berstatus aktif yang boleh mengakses rute di belakang middleware ini. */
export const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
  const user = userFromRequest(req);
  if (!user) {
    return res.status(401).json({ success: false, message: 'Token otorisasi tidak valid atau tidak ada' });
  }
  if (user.peran !== 'admin' || user.status !== 'active') {
    return res.status(403).json({ success: false, message: 'Halaman ini khusus administrator' });
  }
  res.locals.user = user;
  next();
};
