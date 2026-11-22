/**
 * Kontak resmi Sakralin (footer situs, dsb.) dari variabel lingkungan Vite.
 * Kontak yang variabelnya tidak diisi bernilai null dan tautannya
 * disembunyikan — tidak ada nomor/akun contoh palsu.
 *
 *   VITE_CONTACT_WHATSAPP  nomor WA CS, mis. 6281234567890 atau 0812-3456-7890
 *   VITE_CONTACT_INSTAGRAM nama akun (@sakralin) atau URL lengkap profil
 *   VITE_CONTACT_EMAIL     alamat email, mis. halo@sakralin.id
 */
const env = (key: string): string => ((import.meta.env[key] as string | undefined) || '').trim();

function whatsappUrl(raw: string): string | null {
  const digits = raw.replace(/[^0-9]/g, '');
  if (digits.length < 8) return null;
  const normal = digits.startsWith('0') ? `62${digits.slice(1)}` : digits;
  return `https://wa.me/${normal}`;
}

function instagramUrl(raw: string): string | null {
  if (!raw) return null;
  if (/^https?:\/\//i.test(raw)) return raw;
  const handle = raw.replace(/^@/, '').replace(/[^a-zA-Z0-9._]/g, '');
  return handle ? `https://instagram.com/${handle}` : null;
}

function emailUrl(raw: string): string | null {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw) ? `mailto:${raw}` : null;
}

export const CONTACT = {
  /** URL wa.me atau null bila VITE_CONTACT_WHATSAPP kosong/tidak valid. */
  whatsappUrl: whatsappUrl(env('VITE_CONTACT_WHATSAPP')),
  /** URL profil Instagram atau null. */
  instagramUrl: instagramUrl(env('VITE_CONTACT_INSTAGRAM')),
  /** Alamat email mentah (untuk ditampilkan) atau null. */
  email: env('VITE_CONTACT_EMAIL') || null,
  /** URL mailto: atau null. */
  emailUrl: emailUrl(env('VITE_CONTACT_EMAIL')),
} as const;

export const hasAnyContact = Boolean(CONTACT.whatsappUrl || CONTACT.instagramUrl || CONTACT.emailUrl);
