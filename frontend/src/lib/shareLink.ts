/**
 * Tautan undangan yang DIKIRIM ke tamu (WhatsApp, salin tautan, kode QR).
 *
 * Mengarah ke rute backend `/s/:slug` yang menyajikan tag Open Graph (judul
 * "Sari & Bima" + gambar sampul) lalu meneruskan browser ke `#/u/:slug`.
 * Dengan begitu pratinjau WhatsApp menampilkan nama pasangan, bukan
 * pratinjau umum aplikasi.
 *
 * Basis tautan:
 *  1. VITE_SHARE_URL bila diisi (mis. https://sakralin.id);
 *  2. jika API relatif (VITE_API_URL kosong → `/api`), origin halaman ini
 *     (saat dev, Vite meneruskan `/s` ke backend);
 *  3. selain itu origin dari VITE_API_URL.
 */
function shareBase(): string {
  const explicit = (import.meta.env.VITE_SHARE_URL as string | undefined)?.trim();
  if (explicit) return explicit.replace(/\/+$/, '');

  const api = (import.meta.env.VITE_API_URL as string | undefined)?.trim();
  if (api && /^https?:\/\//i.test(api)) {
    try {
      return new URL(api).origin;
    } catch {
      /* jatuh ke origin halaman */
    }
  }
  return window.location.origin;
}

/** Mengodekan nama tamu untuk query `?to=` (spasi menjadi `+`). */
function encodeTo(value: string): string {
  return encodeURIComponent(value).replace(/%20/g, '+');
}

export function shareUrl(slug: string, to?: string): string {
  const url = `${shareBase()}/s/${encodeURIComponent(slug)}`;
  const nama = to?.trim();
  return nama ? `${url}?to=${encodeTo(nama)}` : url;
}
