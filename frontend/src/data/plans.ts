import { Plan, PlanTier } from '../types';

/**
 * Urutan tingkatan paket dan aturan akses varian sampul berdasarkan paket.
 * Semua komponen membaca konstanta ini (tidak di-hardcode di dalam komponen).
 */
export const PLAN_TIER_RANK: Record<PlanTier, number> = {
  basic: 1,
  premium: 2,
  eksklusif: 3,
};

export const COVER_VARIANT_MIN_PLAN: Record<string, PlanTier> = {
  classic: 'basic',
  parallax3d: 'premium',
  gate3d: 'eksklusif',
  envelope3d: 'eksklusif',
};

export function canAccessCoverVariant(userPlan: PlanTier, variantId: string): boolean {
  const minRequired = COVER_VARIANT_MIN_PLAN[variantId] || 'basic';
  return PLAN_TIER_RANK[userPlan] >= PLAN_TIER_RANK[minRequired];
}

/**
 * Daftar paket harga Undangin.
 * CATATAN: Seluruh nominal harga & hargaCoret di bawah ini adalah CONTOH placeholder.
 */
export const mockPlans: Plan[] = [
  {
    id: 'basic',
    nama: 'Basic',
    deskripsi: 'Cocok untuk acara akad atau pemberkatan intim bersama keluarga terdekat.',
    harga: 99000, // contoh harga placeholder
    hargaCoret: 149000, // contoh harga coret placeholder
    populer: false,
    batas: {
      tamu: 100,
      foto: 6,
      masaAktif: '3 Bulan',
    },
    fitur: [
      { nama: 'Akses tema kategori Basic', termasuk: true },
      { nama: 'Hingga 100 nama tamu khusus (?to=)', termasuk: true },
      { nama: 'Galeri hingga 6 foto', termasuk: true },
      { nama: 'Konfirmasi kehadiran (RSVP) & ucapan', termasuk: true },
      { nama: 'Hitung mundur & tautan Google Maps', termasuk: true },
      { nama: 'Amplop digital & QRIS', termasuk: false },
      { nama: 'Sampul interaktif 3D (Gerbang & Amplop)', termasuk: false },
      { nama: 'Ekspor data tamu ke CSV', termasuk: false },
    ],
  },
  {
    id: 'premium',
    nama: 'Premium',
    deskripsi: 'Pilihan terpopuler dengan fitur lengkap untuk resepsi pernikahan modern.',
    harga: 179000, // contoh harga placeholder
    hargaCoret: 279000, // contoh harga coret placeholder
    populer: true,
    batas: {
      tamu: 500,
      foto: 12,
      masaAktif: '6 Bulan',
    },
    fitur: [
      { nama: 'Akses tema Basic & Premium', termasuk: true },
      { nama: 'Hingga 500 nama tamu khusus (?to=)', termasuk: true },
      { nama: 'Galeri hingga 12 foto + Kisah Cinta', termasuk: true },
      { nama: 'Konfirmasi kehadiran (RSVP) & moderasi ucapan', termasuk: true },
      { nama: 'Musik latar kustom & simpan kalender (.ics)', termasuk: true },
      { nama: 'Amplop digital (2 rekening + QRIS)', termasuk: true },
      { nama: 'Sampul Parallax 3D Dasar', termasuk: true },
      { nama: 'Ekspor data tamu & RSVP ke CSV', termasuk: true },
    ],
  },
  {
    id: 'eksklusif',
    nama: 'Eksklusif',
    deskripsi: 'Pengalaman visual terbaik dengan sampul 3D interaktif dan tamu tanpa batas.',
    harga: 299000, // contoh harga placeholder
    hargaCoret: 449000, // contoh harga coret placeholder
    populer: false,
    batas: {
      tamu: 'Tak Terbatas',
      foto: 24,
      masaAktif: '12 Bulan',
    },
    fitur: [
      { nama: 'Akses seluruh tema termasuk Luxury & Adat 3D', termasuk: true },
      { nama: 'Nama tamu khusus (?to=) tak terbatas', termasuk: true },
      { nama: 'Galeri hingga 24 foto + Kisah Cinta', termasuk: true },
      { nama: 'Konfirmasi kehadiran (RSVP) & moderasi ucapan', termasuk: true },
      { nama: 'Musik latar kustom & simpan kalender (.ics)', termasuk: true },
      { nama: 'Amplop digital lengkap + alamat kirim kado', termasuk: true },
      { nama: 'Sampul 3D Penuh (gate3d, envelope3d, parallax3d)', termasuk: true },
      { nama: 'Proteksi kata sandi & riwayat versi undangan', termasuk: true },
    ],
  },
];
