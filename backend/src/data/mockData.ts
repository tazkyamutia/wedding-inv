import {
  User,
  Template,
  Invitation,
  Guest,
  Rsvp,
  Wish,
  Order,
  PromoCode,
  Plan,
  ModerationReport,
} from '../types/index.js';
import TEMPLATE_SEED from './templates.seed.json' with { type: 'json' };

/**
 * Pengguna — ID & email sama dengan data frontend (frontend/src/data/users.ts)
 * supaya akun demo frontend bisa login ke backend. Peran "pasangan" = 'user'.
 */
export const INITIAL_USERS: User[] = [
  { id: 'usr-01', nama: 'Laras & Bima', email: 'laras.bima@contoh.id', peran: 'user', status: 'active', dibuatPada: '2026-10-01', nomorTelepon: '6281234567890' },
  { id: 'usr-02', nama: 'Adia & Raka', email: 'adia.raka@contoh.id', peran: 'user', status: 'active', dibuatPada: '2026-10-03' },
  { id: 'usr-03', nama: 'Nina & Farhan', email: 'nina.farhan@contoh.id', peran: 'user', status: 'active', dibuatPada: '2026-10-05' },
  { id: 'usr-04', nama: 'Siska & Dion', email: 'siska.dion@contoh.id', peran: 'user', status: 'active', dibuatPada: '2026-10-08' },
  { id: 'usr-05', nama: 'Maya & Kevin', email: 'maya.kevin@contoh.id', peran: 'user', status: 'active', dibuatPada: '2026-10-11' },
  { id: 'usr-06', nama: 'Putri & Reza', email: 'putri.reza@contoh.id', peran: 'user', status: 'active', dibuatPada: '2026-10-12' },
  { id: 'usr-07', nama: 'Intan & Bagus', email: 'intan.bagus@contoh.id', peran: 'user', status: 'active', dibuatPada: '2026-10-15' },
  { id: 'usr-08', nama: 'Dewi & Satria', email: 'dewi.satria@contoh.id', peran: 'user', status: 'active', dibuatPada: '2026-10-17' },
  { id: 'usr-09', nama: 'Hana & Gilang', email: 'hana.gilang@contoh.id', peran: 'user', status: 'suspended', dibuatPada: '2026-10-19' },
  { id: 'usr-10', nama: 'Kiara & Ariel', email: 'kiara.ariel@contoh.id', peran: 'user', status: 'active', dibuatPada: '2026-10-21' },
  { id: 'usr-11', nama: 'Studio Senja Desain', email: 'studio.senja@contoh.id', peran: 'kreator', status: 'active', dibuatPada: '2026-09-10' },
  { id: 'usr-12', nama: 'Atelier Kembang', email: 'atelier.kembang@contoh.id', peran: 'kreator', status: 'active', dibuatPada: '2026-09-14' },
  { id: 'usr-13', nama: 'Nusantara Motif Kreatif', email: 'nusantara.motif@contoh.id', peran: 'kreator', status: 'active', dibuatPada: '2026-09-20' },
  { id: 'usr-14', nama: 'Rani Prameswari (Admin)', email: 'admin.utama@undangin.id', peran: 'admin', status: 'active', dibuatPada: '2026-08-01' },
  { id: 'usr-15', nama: 'Arga Wijaya (Admin)', email: 'ops.moderator@undangin.id', peran: 'admin', status: 'active', dibuatPada: '2026-08-15' },
];

/**
 * Katalog template = salinan katalog frontend (dibuat oleh scripts/sync-templates.ts)
 * agar ID & slug template sama di kedua sisi.
 */
export const INITIAL_TEMPLATES: Template[] = TEMPLATE_SEED as Template[];

export const INITIAL_INVITATIONS: Invitation[] = [
  {
    id: 'inv-laras-bima',
    userId: 'usr-01',
    slug: 'laras-bima',
    judul: 'Pernikahan Laras & Bima',
    paket: 'premium',
    templateId: 'tpl-01',
    themeSlug: 'minimal-ivory',
    coverVariant: 'classic',
    audioTitle: 'Piano Romance - Melodi Cinta',
    pasangan: {
      pria: {
        namaLengkap: 'Bima Pratama, S.T.',
        namaPanggilan: 'Bima',
        ayah: 'Bpk. Dedi Suryadi',
        ibu: 'Ibu Ratna Dewi',
        fotoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
      },
      wanita: {
        namaLengkap: 'Laras Wulandari, S.Pd.',
        namaPanggilan: 'Laras',
        ayah: 'Bpk. Hartono',
        ibu: 'Ibu Sri Rahayu',
        fotoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
      },
    },
    acara: [
      {
        id: 'ev-1',
        nama: 'Akad Nikah',
        tanggal: '2026-12-20',
        waktuMulai: '08:00',
        waktuSelesai: '10:00',
        zonaWaktu: 'WIB',
        tempat: 'Masjid Agung Bandung',
        alamat: 'Jl. Dalem Kaum No.14, Balonggede, Kota Bandung',
      },
      {
        id: 'ev-2',
        nama: 'Resepsi Pernikahan',
        tanggal: '2026-12-20',
        waktuMulai: '11:00',
        waktuSelesai: '14:00',
        zonaWaktu: 'WIB',
        tempat: 'Gedung Sasana Budaya Ganesha (Sabuga)',
        alamat: 'Jl. Tamansari No.73, Lb. Siliwangi, Kota Bandung',
      },
    ],
    status: 'published',
    dibuatPada: '2026-01-16',
    diperbaruiPada: '2026-01-20',
  },
];

// Undangan kedua (syukuran) — target laporan moderasi rep-02.
INITIAL_INVITATIONS.push({
  ...structuredClone(INITIAL_INVITATIONS[0]),
  id: 'inv-laras-bima-syukuran',
  slug: 'laras-bima-syukuran',
  judul: 'Syukuran Pernikahan Laras & Bima',
  templateId: 'tpl-02',
  themeSlug: 'jawa-watercolor',
  status: 'published',
  dibuatPada: '2026-10-20',
  diperbaruiPada: '2026-10-21',
});

export const INITIAL_GUESTS: Guest[] = [
  {
    id: 'gst-1',
    undanganId: 'inv-laras-bima',
    nama: 'Bpk. Prof. Dr. Irwan Hidayat & Istri',
    kategori: 'VIP & Rekanan',
    nomorWa: '6281234567891',
    jumlahUndangan: 2,
    statusKirim: 'terkirim',
    waktuKirim: '2026-10-18 09:30',
    kodeUnik: 'VIP-001',
    catatanMeja: 'Meja VIP A1',
  },
  {
    id: 'gst-2',
    undanganId: 'inv-laras-bima',
    nama: 'Keluarga Besar Bpk. H. Bambang',
    kategori: 'Keluarga Besar',
    nomorWa: '6281298765432',
    jumlahUndangan: 3,
    statusKirim: 'terkirim',
    waktuKirim: '2026-10-18 10:15',
    kodeUnik: 'FAM-002',
    catatanMeja: 'Meja Keluarga 02',
  },
  {
    id: 'gst-3',
    undanganId: 'inv-laras-bima',
    nama: 'Rian Anggara, S.Kom & Partner',
    kategori: 'Teman Kuliah',
    nomorWa: '6285712345678',
    jumlahUndangan: 2,
    statusKirim: 'terkirim',
    waktuKirim: '2026-10-19 14:00',
    kodeUnik: 'FRD-003',
  },
];

export const INITIAL_RSVPS: Rsvp[] = [
  {
    id: 'rsvp-1',
    undanganId: 'inv-laras-bima',
    namaTamu: 'Bpk. Prof. Dr. Irwan Hidayat & Istri',
    kehadiran: 'hadir',
    jumlahHadir: 2,
    pesan: 'Selamat menempuh hidup baru untuk kedua mempelai.',
    waktu: '2026-10-20 10:00',
  },
  {
    id: 'rsvp-2',
    undanganId: 'inv-laras-bima',
    namaTamu: 'Keluarga Besar Bpk. H. Bambang',
    kehadiran: 'hadir',
    jumlahHadir: 3,
    pesan: 'Barakallahu lakuma, selamat berbahagia ananda berdua.',
    waktu: '2026-10-21 12:30',
  },
];

export const INITIAL_WISHES: Wish[] = [
  {
    id: 'wsh-1',
    undanganId: 'inv-laras-bima',
    nama: 'Dian & Reza',
    pesan: 'Happy wedding Laras & Bima! Semoga sakinah, mawaddah, warahmah selamanya.',
    waktu: '2026-10-22 08:45',
    tampil: true,
  },
  {
    id: 'wsh-2',
    undanganId: 'inv-laras-bima',
    nama: 'Arif Santoso',
    pesan: 'Selamat bro Bima! Lancar sampai hari H ya.',
    waktu: '2026-10-22 15:20',
    tampil: true,
  },
  {
    // Contoh ucapan spam yang dilaporkan filter otomatis (lihat rep-01)
    id: 'wsh-19',
    undanganId: 'inv-laras-bima',
    nama: 'Promo Dekor Murah',
    pesan: 'Selamat! Butuh dekorasi murah? Klik tautan di bio kami, diskon 70% hari ini saja!',
    waktu: '2026-10-28 07:18',
    tampil: true,
  },
];

export const INITIAL_PROMO_CODES: PromoCode[] = [
  { kode: 'HEMAT10', diskonPersen: 10, deskripsi: 'Potongan 10% untuk semua paket undangan pernikahan.', aktif: true },
  { kode: 'NIKAHBAHAGIA', diskonPersen: 15, deskripsi: 'Diskon spesial musim pernikahan 15% untuk Paket Premium & Eksklusif.', aktif: true },
  { kode: 'AWALTAHUN25', diskonPersen: 25, deskripsi: 'Promo awal tahun (sudah berakhir).', aktif: false },
];

/** Paket harga — sama dengan data halaman Harga di frontend. Nominal adalah contoh. */
export const INITIAL_PLANS: Plan[] = [
  {
    id: 'basic',
    nama: 'Basic',
    deskripsi: 'Cocok untuk acara akad atau pemberkatan intim bersama keluarga terdekat.',
    harga: 99000,
    hargaCoret: 199000,
    populer: false,
    batas: { tamu: 100, foto: 6, masaAktif: '3 Bulan' },
    fitur: [
      { nama: 'Akses tema kategori Basic', termasuk: true },
      { nama: 'Hingga 100 tautan nama tamu personal', termasuk: true },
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
    harga: 189000,
    hargaCoret: 349000,
    populer: true,
    batas: { tamu: 'Tanpa Batas', foto: 12, masaAktif: '1 Tahun' },
    fitur: [
      { nama: 'Akses tema Basic & Premium', termasuk: true },
      { nama: 'Hingga 500 tautan nama tamu personal', termasuk: true },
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
    harga: 349000,
    hargaCoret: 599000,
    populer: false,
    batas: { tamu: 'Tanpa Batas', foto: 24, masaAktif: 'Selamanya' },
    fitur: [
      { nama: 'Akses seluruh tema termasuk Luxury & Adat 3D', termasuk: true },
      { nama: 'Tautan nama tamu personal tak terbatas', termasuk: true },
      { nama: 'Galeri hingga 24 foto + Kisah Cinta', termasuk: true },
      { nama: 'Konfirmasi kehadiran (RSVP) & moderasi ucapan', termasuk: true },
      { nama: 'Musik latar kustom & simpan kalender (.ics)', termasuk: true },
      { nama: 'Amplop digital lengkap + alamat kirim kado', termasuk: true },
      { nama: 'Sampul 3D Penuh (gate3d, envelope3d, parallax3d)', termasuk: true },
      { nama: 'Proteksi kata sandi & riwayat versi undangan', termasuk: true },
    ],
  },
];

/** Transaksi contoh untuk tab Pengguna & Transaksi serta statistik pendapatan. */
export const INITIAL_ORDERS: Order[] = [
  { id: 'ord-2601', userId: 'usr-01', undanganId: 'inv-laras-bima', paket: 'premium', harga: 189000, diskon: 18900, total: 170100, status: 'lunas', metodePembayaran: 'qris', dibuatPada: '2026-10-10T10:15:00+07:00', dibayarPada: '2026-10-10T10:17:00+07:00' },
  { id: 'ord-2602', userId: 'usr-02', undanganId: 'inv-02', paket: 'eksklusif', harga: 349000, diskon: 0, total: 349000, status: 'lunas', metodePembayaran: 'va_bca', dibuatPada: '2026-10-14T14:22:00+07:00', dibayarPada: '2026-10-14T15:01:00+07:00' },
  { id: 'ord-2603', userId: 'usr-03', undanganId: 'inv-03', paket: 'basic', harga: 99000, diskon: 0, total: 99000, status: 'lunas', metodePembayaran: 'qris', dibuatPada: '2026-10-18T09:05:00+07:00', dibayarPada: '2026-10-18T09:06:00+07:00' },
  { id: 'ord-2604', userId: 'usr-04', undanganId: 'inv-04', paket: 'premium', harga: 189000, diskon: 0, total: 189000, status: 'menunggu_pembayaran', metodePembayaran: 'va_mandiri', dibuatPada: '2026-10-26T16:40:00+07:00' },
  { id: 'ord-2605', userId: 'usr-05', undanganId: 'inv-05', paket: 'eksklusif', harga: 349000, diskon: 52350, total: 296650, status: 'lunas', metodePembayaran: 'qris', dibuatPada: '2026-10-27T11:30:00+07:00', dibayarPada: '2026-10-27T11:32:00+07:00' },
  { id: 'ord-2606', userId: 'usr-06', undanganId: 'inv-06', paket: 'basic', harga: 99000, diskon: 0, total: 99000, status: 'kedaluwarsa', metodePembayaran: 'va_bri', dibuatPada: '2026-10-28T08:12:00+07:00' },
];

/** Laporan konten untuk tab Moderasi Konten. */
export const INITIAL_REPORTS: ModerationReport[] = [
  {
    id: 'rep-01',
    tipe: 'ucapan',
    targetId: 'wsh-19',
    targetRingkasan: 'Ucapan mengandung tautan promosi pihak ketiga pada undangan Laras & Bima',
    pelapor: 'Sistem Filter Otomatis',
    alasan: 'Terdeteksi kata kunci promosi / spam di dinding ucapan tamu.',
    waktu: '2026-10-28T07:20:00+07:00',
    status: 'menunggu',
  },
  {
    id: 'rep-02',
    tipe: 'undangan',
    targetId: 'inv-laras-bima-syukuran',
    targetRingkasan: 'Laporan duplikasi tautan acara / permohonan penonaktifan sementara',
    pelapor: 'hana.gilang@contoh.id',
    alasan: 'Jadwal acara diundur, mohon dinonaktifkan sementara hingga tanggal baru ditetapkan.',
    waktu: '2026-10-27T19:40:00+07:00',
    status: 'menunggu',
  },
  {
    id: 'rep-03',
    tipe: 'ucapan',
    targetId: 'wsh-2',
    targetRingkasan: 'Pemeriksaan komentar tamu oleh pemilik acara',
    pelapor: 'laras.bima@contoh.id',
    alasan: 'Salah ketik nama gelar, sudah diperbaiki oleh tamu.',
    waktu: '2026-10-25T11:10:00+07:00',
    status: 'diabaikan',
    catatanTindakan: 'Ucapan aman dan tetap ditampilkan atas persetujuan pasangan.',
  },
];
