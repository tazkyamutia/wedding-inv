import type { User } from '../types';

/**
 * Klien HTTP tipis untuk backend Node (folder backend/).
 * Saat dev, Vite meneruskan /api ke http://localhost:5000 (lihat vite.config.ts).
 * Untuk produksi dengan domain API terpisah, isi VITE_API_URL.
 */
const API_BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') || '/api';

/**
 * Ubah alamat media dari server ("/api/media/...") menjadi URL yang bisa diputar,
 * termasuk saat API berada di domain lain (VITE_API_URL).
 */
export function resolveMediaUrl(url: string | undefined): string | undefined {
  if (!url) return undefined;
  return url.startsWith('/api/') ? `${API_BASE}${url.slice(4)}` : url;
}

/**
 * Salinan config di mana setiap string "/api/media/..." (foto, galeri, musik, dll.)
 * sudah dilewatkan ke resolveMediaUrl. Mengembalikan objek yang sama bila tidak ada
 * yang berubah (misalnya saat dev, API_BASE = "/api"), jadi aman dipakai di useMemo.
 */
export function resolveConfigMediaUrls<T>(config: T): T {
  if (API_BASE === '/api') return config;
  const walk = (node: unknown): unknown => {
    if (typeof node === 'string') {
      return node.startsWith('/api/media/') ? resolveMediaUrl(node) : node;
    }
    if (Array.isArray(node)) {
      let changed = false;
      const next = node.map((item) => {
        const r = walk(item);
        if (r !== item) changed = true;
        return r;
      });
      return changed ? next : node;
    }
    if (node && typeof node === 'object') {
      let changed = false;
      const next: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(node as Record<string, unknown>)) {
        const r = walk(v);
        if (r !== v) changed = true;
        next[k] = r;
      }
      return changed ? next : node;
    }
    return node;
  };
  return walk(config) as T;
}

const TOKEN_KEY = 'undangin_token';
const USER_KEY = 'undangin_user';
export const AUTH_EVENT = 'undangin:auth-change';

export class ApiError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
  }
}

// ---------------------------------------------------------------- sesi lokal

function read<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export const session = {
  token(): string | null {
    return read<string>(TOKEN_KEY);
  },
  user(): User | null {
    return session.token() ? read<User>(USER_KEY) : null;
  },
  save(token: string, user: User) {
    try {
      window.localStorage.setItem(TOKEN_KEY, JSON.stringify(token));
      window.localStorage.setItem(USER_KEY, JSON.stringify(user));
    } catch {
      // penyimpanan diblokir: sesi hanya bertahan sampai tab ditutup
    }
    window.dispatchEvent(new CustomEvent(AUTH_EVENT));
  },
  updateUser(user: User) {
    try {
      window.localStorage.setItem(USER_KEY, JSON.stringify(user));
    } catch {
      // abaikan
    }
    window.dispatchEvent(new CustomEvent(AUTH_EVENT));
  },
  clear() {
    try {
      window.localStorage.removeItem(TOKEN_KEY);
      window.localStorage.removeItem(USER_KEY);
    } catch {
      // abaikan
    }
    window.dispatchEvent(new CustomEvent(AUTH_EVENT));
  },
};

// ---------------------------------------------------------------- request

export async function api<T>(
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
  path: string,
  body?: unknown,
  extraHeaders: Record<string, string> = {}
): Promise<T> {
  const token = session.token();
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...extraHeaders,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda lalu coba lagi.');
  }

  // Proxy Vite mengembalikan 502/504 bila backend (port 5000) belum dijalankan.
  if (res.status === 502 || res.status === 503 || res.status === 504) {
    throw new ApiError(
      res.status,
      'Server sedang tidak dapat dihubungi. Coba lagi beberapa saat. (Pengembang: pastikan backend berjalan — `npm run dev` di folder utama.)'
    );
  }
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => ({}));
  if (res.status === 429) {
    // Terlalu banyak percobaan: tampilkan pesan server apa adanya (tanpa mencoba ulang otomatis).
    const serverMsg = (data as { message?: string }).message;
    const retryAfter = Number(res.headers.get('Retry-After'));
    const tunggu =
      Number.isFinite(retryAfter) && retryAfter > 0
        ? retryAfter >= 60
          ? ` Coba lagi dalam ${Math.ceil(retryAfter / 60)} menit.`
          : ` Coba lagi dalam ${Math.ceil(retryAfter)} detik.`
        : ' Coba lagi beberapa saat lagi.';
    throw new ApiError(429, serverMsg || `Terlalu banyak percobaan.${tunggu}`);
  }
  if (!res.ok) {
    // Token kedaluwarsa / akun ditangguhkan: keluarkan sesi supaya diarahkan ke halaman masuk.
    if (res.status === 401 && token && !path.startsWith('/auth/login')) session.clear();
    throw new ApiError(res.status, (data as { message?: string }).message || 'Terjadi kesalahan. Silakan coba lagi.');
  }
  return data as T;
}
