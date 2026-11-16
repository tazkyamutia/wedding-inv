/**
 * Masuk dengan Google lewat Google Identity Services (popup akun Google).
 *
 * Alur: `prepareGoogle(clientId)` memuat skrip Google lebih awal dan menyiapkan
 * token client; saat tombol ditekan, `requestGoogleToken()` membuka popup
 * (harus dipanggil langsung dari klik agar tidak diblokir browser) dan
 * menghasilkan access token yang kemudian diverifikasi oleh backend.
 */

type TokenResponse = { access_token?: string; error?: string; error_description?: string };
type TokenClient = { requestAccessToken: (overrides?: { prompt?: string }) => void };
type GoogleOAuth2 = {
  initTokenClient: (config: {
    client_id: string;
    scope: string;
    callback: (resp: TokenResponse) => void;
    error_callback?: (err: { type?: string; message?: string }) => void;
  }) => TokenClient;
};

declare global {
  interface Window {
    google?: { accounts?: { oauth2?: GoogleOAuth2 } };
  }
}

const GIS_SRC = 'https://accounts.google.com/gsi/client';

/** Error khusus saat pengguna menutup popup: tidak perlu ditampilkan sebagai kegagalan. */
export class GoogleCancelled extends Error {
  constructor() {
    super('Masuk dengan Google dibatalkan.');
  }
}

let scriptPromise: Promise<void> | null = null;
function loadScript(): Promise<void> {
  if (window.google?.accounts?.oauth2) return Promise.resolve();
  scriptPromise ??= new Promise<void>((resolve, reject) => {
    const el = document.createElement('script');
    el.src = GIS_SRC;
    el.async = true;
    el.defer = true;
    el.onload = () => resolve();
    el.onerror = () => {
      scriptPromise = null;
      reject(new Error('Gagal memuat layanan Google. Periksa koneksi internet Anda.'));
    };
    document.head.appendChild(el);
  });
  return scriptPromise;
}

let client: TokenClient | null = null;
let clientFor = '';
let pending: { resolve: (token: string) => void; reject: (err: Error) => void } | null = null;

/** Muat skrip & siapkan token client untuk Client ID ini (aman dipanggil berulang). */
export async function prepareGoogle(clientId: string): Promise<void> {
  await loadScript();
  if (client && clientFor === clientId) return;
  const oauth2 = window.google?.accounts?.oauth2;
  if (!oauth2) throw new Error('Layanan Google tidak tersedia.');
  client = oauth2.initTokenClient({
    client_id: clientId,
    scope: 'openid email profile',
    callback: (resp) => {
      const p = pending;
      pending = null;
      if (!p) return;
      if (resp.error || !resp.access_token) p.reject(new Error(resp.error_description || 'Google menolak permintaan masuk.'));
      else p.resolve(resp.access_token);
    },
    error_callback: (err) => {
      const p = pending;
      pending = null;
      if (!p) return;
      p.reject(err.type === 'popup_closed' ? new GoogleCancelled() : new Error(err.message || 'Popup Google tidak bisa dibuka.'));
    },
  });
  clientFor = clientId;
}

/** Buka popup Google dan tunggu access token. Panggil langsung dari handler klik. */
export function requestGoogleToken(): Promise<string> {
  if (!client) return Promise.reject(new Error('Layanan Google belum siap, coba sebentar lagi.'));
  pending?.reject(new GoogleCancelled());
  return new Promise<string>((resolve, reject) => {
    pending = { resolve, reject };
    client!.requestAccessToken({ prompt: '' });
  });
}
