import express, { Router } from 'express';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { requireAuth } from '../auth.js';
import { badRequest, handle, newId } from '../http.js';

/**
 * Penyimpanan file media (saat ini: rekaman sambutan suara pengantin).
 * File disimpan di disk server dan disajikan ulang lewat GET /api/media/<nama>.
 */
export const UPLOAD_DIR = resolve(process.env.UPLOAD_DIR || 'data/uploads');
mkdirSync(UPLOAD_DIR, { recursive: true });

const MAX_AUDIO_BYTES = 3 * 1024 * 1024; // ±3 MB cukup untuk 60 detik suara
const AUDIO_TYPES: Record<string, string> = {
  'audio/webm': 'webm',
  'audio/ogg': 'ogg',
  'audio/mp4': 'm4a',
  'audio/x-m4a': 'm4a',
  'audio/aac': 'aac',
  'audio/mpeg': 'mp3',
  'audio/mp3': 'mp3',
  'audio/wav': 'wav',
  'audio/x-wav': 'wav',
};

const router = Router();

/** Unggah audio sebagai data URL (base64). Body: { dataUrl } → { url }. */
router.post(
  '/',
  handle((req, res) => {
    requireAuth(req);
    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
    const match = /^data:([\w/+.-]+)(?:;[^,]*)?;base64,(.+)$/s.exec(dataUrl);
    if (!match) throw badRequest('File audio tidak valid');
    const ext = AUDIO_TYPES[match[1].toLowerCase()];
    if (!ext) throw badRequest('Format audio tidak didukung. Gunakan MP3, M4A, WEBM, OGG, atau WAV.');
    const bytes = Buffer.from(match[2], 'base64');
    if (bytes.length === 0) throw badRequest('File audio kosong');
    if (bytes.length > MAX_AUDIO_BYTES) throw badRequest('Ukuran audio maksimal 3 MB (sekitar 60 detik).');

    const fileName = `${newId('aud')}.${ext}`;
    writeFileSync(join(UPLOAD_DIR, fileName), bytes);
    res.status(201).json({ url: `/api/media/${fileName}` });
  })
);

// Nama file berisi id acak + tidak pernah ditimpa, jadi aman di-cache lama.
router.use(express.static(UPLOAD_DIR, { maxAge: '30d', immutable: true, index: false }));

export default router;
