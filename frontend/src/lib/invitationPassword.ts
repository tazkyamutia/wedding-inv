/**
 * Kata sandi undangan terkunci yang sudah berhasil dibuka tamu.
 *
 * Disimpan di sessionStorage (hilang saat tab ditutup) dengan kunci per
 * undangan — slug dan id — agar:
 *  - bingkai HP (iframe) di desktop tidak meminta kata sandi kedua kalinya,
 *  - muat ulang halaman tidak meminta lagi,
 *  - panggilan publik (daftar ucapan, RSVP, kirim ucapan) bisa mengirim
 *    header `X-Kata-Sandi` secara otomatis.
 */
const PREFIX = 'sakralin_sandi_undangan:';

export function ambilKataSandiUndangan(key: string | undefined | null): string | undefined {
  if (!key) return undefined;
  try {
    return window.sessionStorage.getItem(PREFIX + key) || undefined;
  } catch {
    return undefined;
  }
}

export function simpanKataSandiUndangan(keys: Array<string | undefined | null>, kataSandi: string): void {
  for (const key of keys) {
    if (!key) continue;
    try {
      window.sessionStorage.setItem(PREFIX + key, kataSandi);
    } catch {
      // penyimpanan diblokir: tamu cukup memasukkan ulang kata sandi
    }
  }
}

export function hapusKataSandiUndangan(keys: Array<string | undefined | null>): void {
  for (const key of keys) {
    if (!key) continue;
    try {
      window.sessionStorage.removeItem(PREFIX + key);
    } catch {
      // abaikan
    }
  }
}

/** Header `X-Kata-Sandi` untuk panggilan publik bila kata sandinya tersimpan. */
export function headerKataSandi(key: string | undefined | null): Record<string, string> {
  const kataSandi = ambilKataSandiUndangan(key);
  return kataSandi ? { 'X-Kata-Sandi': kataSandi } : {};
}
