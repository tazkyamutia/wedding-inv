import type { SambutanSuara } from '../types';

/**
 * Sambutan contoh untuk pratinjau template. Tidak ada file rekaman: teksnya
 * dibacakan oleh suara peramban, supaya calon pengguna bisa merasakan alur
 * sampul → sambutan pengantin → isi undangan sebelum merekam suaranya sendiri.
 */
export function sampleSambutan(namaWanita: string, namaPria: string): SambutanSuara {
  const baris = [
    'Hai, terima kasih sudah membuka undangan kami.',
    `Kami, ${namaWanita} dan ${namaPria}, akan segera menikah.`,
    'Rasanya belum lengkap tanpa kehadiran dan doamu.',
    'Sampai bertemu di hari bahagia kami, ya!',
  ];
  return {
    aktif: true,
    audioUrl: '',
    subtitle: baris.map((teks, i) => ({ mulai: i * 3, teks })),
  };
}
