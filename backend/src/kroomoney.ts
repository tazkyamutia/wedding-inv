import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';

/**
 * Klien Kroomoney API v1 (payment gateway). Semua panggilan hanya dari server.
 *
 * Konfigurasi dari environment (lihat .env.example), tidak ada nilai di kode:
 *   KROOMONEY_BASE_URL, KROOMONEY_CLIENT_ID, KROOMONEY_API_KEY,
 *   KROOMONEY_API_SECRET, KROOMONEY_CALLBACK_SECRET
 *
 * Secret tidak pernah dicetak ke log; galat hanya mencatat status HTTP dan `code`.
 */

const env = (name: string) => (process.env[name] || '').trim();
const baseUrl = () => env('KROOMONEY_BASE_URL').replace(/\/+$/, '');

/** Gateway aktif hanya bila semua variabel wajib terisi. */
export const kroomoneyEnabled = (): boolean =>
  Boolean(baseUrl() && env('KROOMONEY_API_KEY') && env('KROOMONEY_API_SECRET') && env('KROOMONEY_CALLBACK_SECRET'));

/** Nama aplikasi sumber di Kroomoney (bukan rahasia). */
export const sourceApplication = () => env('KROOMONEY_SOURCE_APP') || 'sakralin';

const hmacHex = (secret: string, message: string) => createHmac('sha256', secret).update(message, 'utf8').digest('hex');

/** Header tanda tangan untuk rawBody (string JSON yang persis dikirim). Skema timestamp + nonce. */
export function signHeaders(
  rawBody: string,
  secret: string,
  timestamp: string = String(Date.now()),
  nonce: string = randomUUID()
): Record<string, string> {
  return { 'X-Timestamp': timestamp, 'X-Nonce': nonce, 'X-Signature': hmacHex(secret, `${timestamp}.${nonce}.${rawBody}`) };
}

/** Verifikasi X-Callback-Signature atas body mentah, perbandingan waktu-konstan. */
export function verifyCallbackSignature(rawBody: Buffer | string, given: string, secret: string): boolean {
  if (!secret || !/^[0-9a-f]{64}$/i.test(given)) return false;
  const expected = createHmac('sha256', secret).update(rawBody).digest('hex');
  return timingSafeEqual(Buffer.from(expected, 'utf8'), Buffer.from(given.toLowerCase(), 'utf8'));
}

export const callbackSecret = () => env('KROOMONEY_CALLBACK_SECRET');

/** Galat dari Kroomoney, membawa status HTTP dan `code` agar bisa dipetakan ke pesan pengguna. */
export class KroomoneyError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly body?: unknown
  ) {
    super(message);
  }
}

// ---------------------------------------------------------------------------
// Token (berlaku 24 jam, /auth/token dibatasi 15 request / 15 menit per IP)
// ---------------------------------------------------------------------------

let cached: { token: string; exp: number } | null = null;
let pending: Promise<string> | null = null;

const TIMEOUT_MS = 15_000;

async function fetchJson(url: string, init: RequestInit): Promise<{ status: number; body: Record<string, any> }> {
  const res = await fetch(url, { ...init, redirect: 'error', signal: AbortSignal.timeout(TIMEOUT_MS) });
  const body = (await res.json().catch(() => ({}))) as Record<string, any>;
  return { status: res.status, body: body && typeof body === 'object' ? body : {} };
}

const errorCode = (body: Record<string, any>): string =>
  String(body?.code || body?.error?.code || '').slice(0, 60);

async function requestToken(): Promise<string> {
  const { status, body } = await fetchJson(`${baseUrl()}/auth/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ api_key: env('KROOMONEY_API_KEY'), api_secret: env('KROOMONEY_API_SECRET') }),
  });
  const token = body?.data?.token;
  const exp = Date.parse(body?.data?.expires_at);
  if (status !== 200 || typeof token !== 'string' || !Number.isFinite(exp)) {
    const code = errorCode(body);
    console.error(`[kroomoney] gagal mengambil token: HTTP ${status} ${code}`);
    throw new KroomoneyError(status || 502, code || 'AUTH_FAILED', 'Autentikasi ke Kroomoney gagal');
  }
  cached = { token, exp };
  return token;
}

async function getToken(force = false): Promise<string> {
  if (!force && cached && cached.exp - Date.now() > 5 * 60_000) return cached.token;
  // Satu permintaan token untuk semua request yang datang bersamaan.
  if (!pending) pending = requestToken().finally(() => (pending = null));
  return pending;
}

// ---------------------------------------------------------------------------
// Request umum
// ---------------------------------------------------------------------------

export interface KroomoneyResponse {
  status: number;
  body: Record<string, any>;
}

/**
 * Panggil API. POST/PUT ditandatangani (nonce baru setiap percobaan).
 * Token diambil ulang satu kali bila 401 TOKEN_EXPIRED / TOKEN_INVALID.
 * Tidak melempar untuk status non-2xx; pemanggil memeriksa `status`.
 */
export async function kroomoney(
  method: 'GET' | 'POST' | 'PUT',
  path: string,
  body?: unknown,
  opts: { idempotencyKey?: string } = {},
  retried = false
): Promise<KroomoneyResponse> {
  if (!kroomoneyEnabled()) throw new KroomoneyError(503, 'NOT_CONFIGURED', 'Pembayaran online belum dikonfigurasi');
  const rawBody = method === 'GET' ? undefined : JSON.stringify(body ?? {});
  const headers: Record<string, string> = { Authorization: `Bearer ${await getToken(retried)}`, Accept: 'application/json' };
  if (rawBody !== undefined) {
    Object.assign(headers, { 'Content-Type': 'application/json' }, signHeaders(rawBody, env('KROOMONEY_API_SECRET')));
  }
  if (opts.idempotencyKey) headers['X-Idempotency-Key'] = opts.idempotencyKey.slice(0, 100);
  let res: KroomoneyResponse;
  try {
    res = await fetchJson(`${baseUrl()}${path}`, { method, headers, body: rawBody });
  } catch (err) {
    console.error(`[kroomoney] ${method} ${path.split('?')[0]} gagal terhubung: ${(err as Error).name}`);
    throw new KroomoneyError(502, 'NETWORK_ERROR', 'Tidak dapat terhubung ke layanan pembayaran');
  }
  const code = errorCode(res.body);
  if (res.status === 401 && !retried && (code === 'TOKEN_EXPIRED' || code === 'TOKEN_INVALID')) {
    cached = null;
    return kroomoney(method, path, body, opts, true);
  }
  if (res.status >= 400) console.warn(`[kroomoney] ${method} ${path.split('?')[0]} → HTTP ${res.status} ${code}`);
  return res;
}

/** Ubah respons gagal menjadi KroomoneyError. */
export function failure(res: KroomoneyResponse): KroomoneyError {
  const code = errorCode(res.body);
  const message = String(res.body?.message || res.body?.error?.message || 'Permintaan ke layanan pembayaran gagal').slice(0, 200);
  return new KroomoneyError(res.status, code, message, res.body);
}
