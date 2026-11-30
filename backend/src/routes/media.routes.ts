import express, { Router } from 'express';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { requireAuth } from '../auth.js';
import { cdnEnabled, uploadToCdn } from '../cdn.js';
import { badRequest, handle } from '../http.js';
import { HOUR, rateLimit } from '../rateLimit.js';

/**
 * Penyimpanan file media: rekaman sambutan suara dan foto undangan.
 * Foto dikirim ke CDN bila CDN_API_URL + kredensial terisi (lihat cdn.ts);
 * selain itu (dan untuk audio) file disimpan di disk server dan disajikan ulang
 * lewat GET /api/media/<nama>. Nama file = hash isinya, jadi unggahan yang sama
 * tidak menambah file baru.
 */
export const UPLOAD_DIR = resolve(process.env.UPLOAD_DIR || 'data/uploads');
mkdirSync(UPLOAD_DIR, { recursive: true });

const MAX_AUDIO_BYTES = 8 * 1024 * 1024; // sambutan suara & lagu latar pilihan sendiri
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

type Kind = 'audio' | 'image';

const MIME_BY_EXT: Record<string, string> = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif' };

const TYPES: Record<string, { ext: string; kind: Kind }> = {
  'audio/webm': { ext: 'webm', kind: 'audio' },
  'audio/ogg': { ext: 'ogg', kind: 'audio' },
  'audio/mp4': { ext: 'm4a', kind: 'audio' },
  'audio/x-m4a': { ext: 'm4a', kind: 'audio' },
  'audio/aac': { ext: 'aac', kind: 'audio' },
  'audio/mpeg': { ext: 'mp3', kind: 'audio' },
  'audio/mp3': { ext: 'mp3', kind: 'audio' },
  'audio/wav': { ext: 'wav', kind: 'audio' },
  'audio/x-wav': { ext: 'wav', kind: 'audio' },
  'image/jpeg': { ext: 'jpg', kind: 'image' },
  'image/jpg': { ext: 'jpg', kind: 'image' },
  'image/png': { ext: 'png', kind: 'image' },
  'image/webp': { ext: 'webp', kind: 'image' },
  'image/gif': { ext: 'gif', kind: 'image' },
};

const ascii = (b: Buffer, start: number, end: number) => b.subarray(start, end).toString('latin1');

/** Cek tanda tangan biner file, bukan hanya tipe yang diklaim klien. */
function matchesSignature(bytes: Buffer, ext: string): boolean {
  switch (ext) {
    case 'jpg':
      return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    case 'png':
      return bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    case 'webp':
      return ascii(bytes, 0, 4) === 'RIFF' && ascii(bytes, 8, 12) === 'WEBP';
    case 'gif':
      return ascii(bytes, 0, 4) === 'GIF8';
    case 'webm':
      return bytes.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]));
    case 'ogg':
      return ascii(bytes, 0, 4) === 'OggS';
    case 'm4a':
      return ascii(bytes, 4, 8) === 'ftyp';
    case 'wav':
      return ascii(bytes, 0, 4) === 'RIFF' && ascii(bytes, 8, 12) === 'WAVE';
    case 'mp3':
      return ascii(bytes, 0, 3) === 'ID3' || (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0);
    case 'aac':
      return bytes[0] === 0xff && (bytes[1] & 0xf6) === 0xf0;
    default:
      return false;
  }
}

const DATA_URL_RE = /^data:([\w/+.-]+)(?:;[^,]*)?;base64,(.+)$/s;

/**
 * Simpan data URL (base64). Foto → CDN (alamat absolut) bila aktif, selain itu
 * file lokal dengan alamat /api/media/<nama>.
 * Melempar 400 bila format/ukuran/isi tidak sesuai.
 */
export async function storeDataUrl(dataUrl: string, allowed: Kind[] = ['audio', 'image']): Promise<string> {
  const match = DATA_URL_RE.exec(dataUrl);
  if (!match) throw badRequest('File tidak valid');
  const type = TYPES[match[1].toLowerCase()];
  if (!type || !allowed.includes(type.kind)) {
    throw badRequest(
      allowed.includes('image')
        ? 'Format tidak didukung. Gunakan foto JPG, PNG, WebP, GIF atau audio MP3, M4A, WEBM, OGG, WAV.'
        : 'Format audio tidak didukung. Gunakan MP3, M4A, WEBM, OGG, atau WAV.'
    );
  }
  const bytes = Buffer.from(match[2], 'base64');
  if (bytes.length === 0) throw badRequest('File kosong');
  if (type.kind === 'audio' && bytes.length > MAX_AUDIO_BYTES) {
    throw badRequest('Ukuran audio maksimal 8 MB.');
  }
  if (type.kind === 'image' && bytes.length > MAX_IMAGE_BYTES) throw badRequest('Ukuran foto maksimal 5 MB.');
  if (!matchesSignature(bytes, type.ext)) throw badRequest('Isi file tidak sesuai dengan formatnya.');

  const prefix = type.kind === 'audio' ? 'aud' : 'img';
  const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 32);
  const fileName = `${prefix}-${hash}.${type.ext}`;
  if (type.kind === 'image' && cdnEnabled()) return uploadToCdn(bytes, fileName, MIME_BY_EXT[type.ext], hash);
  const path = join(UPLOAD_DIR, fileName);
  if (!existsSync(path)) writeFileSync(path, bytes);
  return `/api/media/${fileName}`;
}

/**
 * Ganti setiap string `data:image/...` / `data:audio/...` di dalam konfigurasi undangan dengan
 * alamat file media. Membuat data undangan kecil walau klien lama masih
 * mengirim foto base64.
 */
export async function externalizeDataUrls<T>(value: T, depth = 0): Promise<T> {
  if (depth > 12) return value;
  if (typeof value === 'string') {
    return (/^data:(image|audio)\//.test(value) ? await storeDataUrl(value) : value) as T;
  }
  if (Array.isArray(value)) return (await Promise.all(value.map((v) => externalizeDataUrls(v, depth + 1)))) as T;
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) out[k] = await externalizeDataUrls(v, depth + 1);
    return out as T;
  }
  return value;
}

const router = Router();

/** Unggah audio atau foto sebagai data URL (base64). Body: { dataUrl } → { url }. */
router.post(
  '/',
  rateLimit('media', 60, HOUR, (req) => req.user?.id || req.ip || ''),
  handle(async (req, res) => {
    requireAuth(req);
    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
    res.status(201).json({ url: await storeDataUrl(dataUrl) });
  })
);

// Nama file berisi hash isi + tidak pernah ditimpa, jadi aman di-cache lama.
router.use(
  express.static(UPLOAD_DIR, {
    maxAge: '30d',
    immutable: true,
    index: false,
    setHeaders: (res) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    },
  })
);

export default router;
