import { HttpError, badRequest } from './http.js';

/**
 * Klien CDNKroombox (lihat https://api-cdn.kroombox.com/api/bridge/endpoints).
 *
 * Foto yang diunggah pengguna dikirim ke CDN lewat POST /api/bridge/upload, lalu
 * undangan menyimpan alamat publiknya: <CDN_PUBLIC_URL>/api/bridge/view/<fileId>.
 *
 * Autentikasi (pilih salah satu, API key diutamakan):
 *  - CDN_API_KEY      → header `x-api-key` (kunci proyek, awalan `kb_`). Disarankan untuk backend.
 *  - CDN_JWT_TOKEN → header `Authorization: Bearer <JWT>`. ID proyek diambil dari CDN_PROJECT_ID
 *    atau dari klaim `projectId` di dalam token.
 *    Bila CDN_REFRESH_TOKEN diisi, token yang kedaluwarsa (401) diperbarui otomatis
 *    lewat /api/auth/refresh (hanya di memori; isi .env tidak diubah).
 */

const env = (name: string) => (process.env[name] || '').trim();
const apiBase = () => env('CDN_API_URL').replace(/\/$/, '');
const publicBase = () => (env('CDN_PUBLIC_URL') || apiBase()).replace(/\/$/, '');
const jwtEnv = () => env('CDN_JWT_TOKEN') || env('CDN_ACCESS_TOKEN');

let accessToken: string | null = null;
let refreshToken: string | null = null;

function authHeaders(): Record<string, string> {
  const apiKey = env('CDN_API_KEY');
  if (apiKey) return { 'x-api-key': apiKey };
  accessToken ??= jwtEnv();
  return accessToken ? { Authorization: `Bearer ${accessToken}` } : {};
}

/** ID proyek: CDN_PROJECT_ID, atau klaim `projectId` di dalam token JWT. */
function projectId(): string {
  const fromEnv = env('CDN_PROJECT_ID');
  if (fromEnv) return fromEnv;
  const token = accessToken || jwtEnv();
  try {
    const claims = JSON.parse(Buffer.from(token.split('.')[1] || '', 'base64url').toString()) as { projectId?: unknown };
    return typeof claims.projectId === 'string' || typeof claims.projectId === 'number' ? String(claims.projectId) : '';
  } catch {
    return '';
  }
}

const usingJwt = () => !env('CDN_API_KEY') && !!(accessToken || jwtEnv());

/** CDN aktif bila alamat API dan salah satu kredensial terisi. */
export function cdnEnabled(): boolean {
  return !!apiBase() && (!!env('CDN_API_KEY') || !!jwtEnv());
}

/** Cek konfigurasi saat server mulai, supaya salah isi .env langsung terlihat. */
export function describeCdn(): string {
  if (!apiBase()) return 'nonaktif (foto disimpan di disk server)';
  if (!cdnEnabled()) return 'nonaktif: CDN_API_URL terisi tetapi CDN_API_KEY / CDN_JWT_TOKEN kosong';
  if (usingJwt() && !projectId()) return 'SALAH KONFIGURASI: token JWT tidak berisi projectId, isi CDN_PROJECT_ID';
  return `aktif (${apiBase()}, ${env('CDN_API_KEY') ? 'API key' : 'JWT'})`;
}

async function refreshJwt(): Promise<boolean> {
  refreshToken ??= env('CDN_REFRESH_TOKEN');
  if (!refreshToken) return false;
  const res = await fetch(`${apiBase()}/api/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
    signal: AbortSignal.timeout(15_000),
  }).catch(() => null);
  if (!res?.ok) return false;
  const body = (await res.json().catch(() => ({}))) as { accessToken?: string; refreshToken?: string };
  if (!body.accessToken) return false;
  accessToken = body.accessToken;
  if (body.refreshToken) refreshToken = body.refreshToken;
  return true;
}

/** fetch ke API CDN dengan kredensial; satu kali coba ulang setelah refresh JWT. */
async function cdnFetch(path: string, init: RequestInit & { timeoutMs?: number } = {}): Promise<Response> {
  const send = () =>
    fetch(`${apiBase()}${path}`, {
      ...init,
      headers: { ...(init.headers as Record<string, string>), ...authHeaders() },
      signal: AbortSignal.timeout(init.timeoutMs ?? 30_000),
    });
  let res: Response;
  try {
    res = await send();
    if (res.status === 401 && usingJwt() && (await refreshJwt())) res = await send();
  } catch (err) {
    console.error('[cdn] gagal menghubungi CDN:', (err as Error).message);
    throw new HttpError(502, 'Server penyimpanan foto sedang tidak bisa dihubungi. Coba lagi sebentar.');
  }
  return res;
}

async function errorFrom(res: Response): Promise<HttpError> {
  const body = (await res.json().catch(() => ({}))) as { error?: string };
  console.error(`[cdn] ${res.status} ${body.error || res.statusText}`);
  if (res.status === 413) return badRequest('Ukuran foto melebihi batas server penyimpanan.');
  if (res.status === 415) return badRequest('Format foto ditolak oleh server penyimpanan.');
  if (res.status === 429) return new HttpError(429, 'Terlalu banyak unggahan. Coba lagi sebentar.');
  return new HttpError(502, 'Foto gagal disimpan ke server penyimpanan. Coba lagi.');
}

/**
 * Tunggu sampai CDN selesai memproses unggahan (SSE /api/bridge/status/<id>).
 * Melempar bila CDN melaporkan `failed`; bila tidak ada kabar dalam batas waktu,
 * dianggap tetap berhasil karena alamat view sudah pasti.
 */
async function waitUntilReady(fileId: string): Promise<void> {
  let res: Response;
  try {
    res = await cdnFetch(`/api/bridge/status/${encodeURIComponent(fileId)}`, {
      headers: { Accept: 'text/event-stream' },
      timeoutMs: 20_000,
    });
  } catch {
    return;
  }
  if (!res.ok || !res.body) return;
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';
      for (const line of lines) {
        if (!/^(event|data):/.test(line)) continue;
        if (/\bfailed\b/i.test(line)) throw new HttpError(502, 'Server penyimpanan gagal memproses foto. Coba lagi.');
        if (/\bready\b/i.test(line)) return;
      }
    }
  } catch (err) {
    if (err instanceof HttpError) throw err;
    // Batas waktu / koneksi putus: lanjut, alamat view tetap valid.
  } finally {
    reader.cancel().catch(() => {});
  }
}

const uploaded = new Map<string, string>(); // hash isi → alamat CDN (hindari unggah ulang file sama)

/** Unggah satu file ke CDN dan kembalikan alamat publiknya. */
export async function uploadToCdn(bytes: Buffer, fileName: string, mimeType: string, hash: string): Promise<string> {
  const cached = uploaded.get(hash);
  if (cached) return cached;
  if (usingJwt() && !projectId()) {
    throw new HttpError(500, 'Konfigurasi CDN belum lengkap: isi CDN_PROJECT_ID (token JWT tidak berisi projectId).');
  }

  const res = await cdnFetch('/api/bridge/upload', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fileName,
      mimeType,
      fileContent: bytes.toString('base64'),
      // API key sudah terikat ke proyeknya; projectId hanya dikirim untuk JWT atau bila diisi manual.
      projectId: (usingJwt() ? projectId() : env('CDN_PROJECT_ID')) || undefined,
      parentId: env('CDN_FOLDER_ID') || undefined,
    }),
    timeoutMs: 60_000,
  });
  if (!res.ok) throw await errorFrom(res);
  const body = (await res.json().catch(() => ({}))) as { fileId?: string };
  if (!body.fileId) throw new HttpError(502, 'Server penyimpanan tidak mengembalikan ID file.');

  await waitUntilReady(body.fileId);
  const url = `${publicBase()}/api/bridge/view/${encodeURIComponent(body.fileId)}`;
  uploaded.set(hash, url);
  return url;
}
