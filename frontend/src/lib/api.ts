/**
 * Alamat backend dan pemanggil endpoint publik (tanpa login).
 *
 * `fetchPublic` dipakai dataLayer untuk data katalog. Bila backend tidak bisa
 * dihubungi (mati, timeout, CORS), ia melempar galat dan pemanggil kembali ke
 * data lokal. Kegagalan diingat sebentar agar halaman tidak menunggu timeout
 * berulang kali saat backend memang tidak jalan.
 */
export const API_URL: string = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const TIMEOUT_MS = 3000;
const RETRY_AFTER_MS = 30_000;
let offlineUntil = 0;

export class PublicApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

export async function fetchPublic<T>(path: string): Promise<T> {
  if (Date.now() < offlineUntil) throw new PublicApiError('Backend sedang tidak tersedia', 0);
  const ctrl = new AbortController();
  const timer = window.setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, { signal: ctrl.signal });
  } catch {
    offlineUntil = Date.now() + RETRY_AFTER_MS;
    throw new PublicApiError('Backend tidak dapat dihubungi', 0);
  } finally {
    window.clearTimeout(timer);
  }
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.success === false) {
    throw new PublicApiError(json.message || `Permintaan gagal (${res.status})`, res.status);
  }
  return json.data as T;
}
