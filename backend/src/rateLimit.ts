import type { Request, RequestHandler } from 'express';
import { TooManyRequests } from './http.js';

/**
 * Pembatas percobaan sederhana di memori (jendela tetap). Cukup untuk satu
 * proses server; bila nanti berjalan di beberapa instance, ganti dengan
 * penyimpanan bersama (mis. Redis) dengan antarmuka yang sama.
 */
interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();

setInterval(() => {
  const now = Date.now();
  for (const [key, bucket] of buckets) if (bucket.resetAt <= now) buckets.delete(key);
}, 60_000).unref();

/** Alamat IP klien. Di balik proxy, atur TRUST_PROXY agar req.ip membaca X-Forwarded-For. */
export const clientIp = (req: Request): string => req.ip || req.socket.remoteAddress || 'unknown';

/** Catat satu percobaan; lempar 429 bila sudah melewati batas dalam jendela waktu. */
export function hit(key: string, max: number, windowMs: number): void {
  const now = Date.now();
  let bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    bucket = { count: 0, resetAt: now + windowMs };
    buckets.set(key, bucket);
  }
  bucket.count += 1;
  if (bucket.count > max) throw new TooManyRequests(Math.ceil((bucket.resetAt - now) / 1000));
}

/** Cek tanpa menambah hitungan (untuk batas yang hanya menghitung kegagalan). */
export function assertNotBlocked(key: string, max: number): void {
  const bucket = buckets.get(key);
  const now = Date.now();
  if (bucket && bucket.resetAt > now && bucket.count >= max) {
    throw new TooManyRequests(Math.ceil((bucket.resetAt - now) / 1000));
  }
}

export function clearLimit(key: string): void {
  buckets.delete(key);
}

/** Middleware: batasi per IP (atau kunci lain) untuk satu nama aturan. */
export function rateLimit(
  name: string,
  max: number,
  windowMs: number,
  key: (req: Request) => string = clientIp
): RequestHandler {
  return (req, _res, next) => {
    try {
      hit(`${name}:${key(req)}`, max, windowMs);
      next();
    } catch (err) {
      next(err);
    }
  };
}

export const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;
