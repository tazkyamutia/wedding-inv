import { randomBytes } from 'node:crypto';
import type { NextFunction, Request, RequestHandler, Response } from 'express';

export class HttpError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
  }
}

/** 429: terlalu banyak percobaan. `retryAfter` (detik) dikirim sebagai header Retry-After. */
export class TooManyRequests extends HttpError {
  constructor(public readonly retryAfter: number) {
    const menit = Math.max(1, Math.ceil(retryAfter / 60));
    super(429, `Terlalu banyak percobaan. Coba lagi dalam ${menit} menit.`);
  }
}

export const badRequest =(msg: string) => new HttpError(400, msg);
export const notFound = (msg = 'Data tidak ditemukan') => new HttpError(404, msg);
export const forbidden = (msg = 'Anda tidak memiliki akses ke data ini') => new HttpError(403, msg);

/** Bungkus handler supaya error (sinkron maupun async) diteruskan ke error handler. */
export const handle =
  (fn: (req: Request, res: Response) => unknown): RequestHandler =>
  (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = fn(req, res);
      if (result instanceof Promise) result.catch(next);
    } catch (err) {
      next(err);
    }
  };

export const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}${randomBytes(3).toString('hex')}`;

export function requireString(value: unknown, field: string, max = 200): string {
  if (typeof value !== 'string' || value.trim() === '') throw badRequest(`${field} wajib diisi`);
  const clean = value.trim();
  if (clean.length > max) throw badRequest(`${field} terlalu panjang (maks. ${max} karakter)`);
  return clean;
}

export function optionalString(value: unknown, max = 500): string | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  if (typeof value !== 'string') throw badRequest('Format teks tidak valid');
  return value.trim().slice(0, max);
}
