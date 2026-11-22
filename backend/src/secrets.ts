import { createCipheriv, createDecipheriv, createHash, randomBytes, timingSafeEqual } from 'node:crypto';

/**
 * Enkripsi data rahasia yang masih perlu dibaca ulang pemiliknya (kata sandi
 * undangan: pasangan perlu melihatnya untuk dibagikan ke tamu). Disimpan
 * sebagai `enc$iv$tag$data` (AES-256-GCM) sehingga isi database saja tidak
 * cukup untuk membacanya.
 *
 * Kunci diturunkan dari DATA_SECRET (atau JWT_SECRET bila kosong). Mengganti
 * kunci membuat kata sandi undangan lama tidak terbaca → pemilik perlu
 * mengaturnya ulang.
 */
function key(): Buffer {
  const base = process.env.DATA_SECRET || process.env.JWT_SECRET || '';
  if (base.length < 16) throw new Error('DATA_SECRET/JWT_SECRET belum diatur (minimal 16 karakter).');
  return createHash('sha256').update(`undangan-rahasia:${base}`).digest();
}

const PREFIX = 'enc$';

export const isSealed = (value: string | undefined): boolean => Boolean(value?.startsWith(PREFIX));

export function sealSecret(plain: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key(), iv);
  const data = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()]);
  return `${PREFIX}${iv.toString('base64url')}$${cipher.getAuthTag().toString('base64url')}$${data.toString('base64url')}`;
}

/** Buka nilai terenkripsi. Nilai lama (teks biasa) dikembalikan apa adanya; kunci salah → undefined. */
export function openSecret(stored: string | undefined): string | undefined {
  if (!stored) return undefined;
  if (!isSealed(stored)) return stored;
  const [iv, tag, data] = stored.slice(PREFIX.length).split('$');
  try {
    const decipher = createDecipheriv('aes-256-gcm', key(), Buffer.from(iv, 'base64url'));
    decipher.setAuthTag(Buffer.from(tag, 'base64url'));
    return Buffer.concat([decipher.update(Buffer.from(data, 'base64url')), decipher.final()]).toString('utf8');
  } catch {
    return undefined;
  }
}

/** Bandingkan kata sandi yang diketik tamu dengan yang tersimpan, waktu konstan. */
export function matchesSecret(given: string, stored: string | undefined): boolean {
  const plain = openSecret(stored);
  if (plain === undefined) return false;
  const a = createHash('sha256').update(given).digest();
  const b = createHash('sha256').update(plain).digest();
  return timingSafeEqual(a, b);
}

/** Token acak untuk tautan sekali pakai; yang disimpan hanya hash-nya. */
export function newOneTimeToken(): { token: string; hash: string } {
  const token = randomBytes(32).toString('base64url');
  return { token, hash: hashToken(token) };
}

export const hashToken = (token: string): string => createHash('sha256').update(token).digest('hex');
