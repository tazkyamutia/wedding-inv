export type UserRole = 'user' | 'admin' | 'kreator';
export type UserStatus = 'active' | 'suspended';

export interface User {
  id: string;
  nama: string;
  email: string;
  peran: UserRole;
  status: UserStatus;
  dibuatPada: string;
  terakhirMasuk?: string;
  nomorTelepon?: string;
}

export interface Guest {
  id: string;
  undanganId: string;
  nama: string;
  kategori: string;
  nomorWa: string;
  jumlahUndangan: number;
  statusKirim: 'belum' | 'terkirim' | 'dibaca';
  waktuKirim?: string;
  kodeUnik: string;
  catatanMeja?: string;
}

export interface Rsvp {
  id: string;
  undanganId: string;
  namaTamu: string;
  kehadiran: 'hadir' | 'tidak_hadir' | 'ragu';
  jumlahHadir: number;
  pesan?: string;
  waktu: string;
  ipAddress?: string;
}

export interface Wish {
  id: string;
  undanganId: string;
  nama: string;
  pesan: string;
  waktu: string;
  hubungan?: string;
  /** false = disembunyikan admin/pasangan lewat moderasi */
  tampil: boolean;
}

export interface Template {
  id: string;
  slug: string;
  nama: string;
  kategori: string;
  paketMinimal: 'basic' | 'premium' | 'eksklusif';
  warnaDominan: string[];
  schemaVersion: number;
  thumbnail: string;
  fitur: string[];
  punya3D: boolean;
  varianSampul: string[];
  aktif: boolean;
  populer: number;
  dibuatPada: string;
  deskripsi: string;
  themeSlug: string;
}

export interface Invitation {
  id: string;
  userId: string;
  slug: string;
  judul: string;
  paket: 'basic' | 'premium' | 'eksklusif';
  templateId: string;
  themeSlug: string;
  coverVariant: string;
  audioUrl?: string;
  audioTitle?: string;
  /** Foto utama pasangan untuk latar sampul / hero (opsional, fallback ke galeri). */
  fotoSampul?: string;
  pasangan: {
    pria: {
      namaLengkap: string;
      namaPanggilan: string;
      ayah: string;
      ibu: string;
      fotoUrl?: string;
      bio?: string;
    };
    wanita: {
      namaLengkap: string;
      namaPanggilan: string;
      ayah: string;
      ibu: string;
      fotoUrl?: string;
      bio?: string;
    };
  };
  acara: Array<{
    id: string;
    nama: string;
    tanggal: string;
    waktuMulai: string;
    waktuSelesai: string;
    zonaWaktu: string;
    tempat: string;
    alamat: string;
    googleMapsUrl?: string;
  }>;
  status: 'draft' | 'published' | 'archived';
  dibuatPada: string;
  diperbaruiPada: string;
}

export type Paket = 'basic' | 'premium' | 'eksklusif';

export interface Order {
  id: string;
  userId: string;
  undanganId: string;
  paket: 'basic' | 'premium' | 'eksklusif';
  harga: number;
  diskon: number;
  total: number;
  status: 'menunggu_pembayaran' | 'lunas' | 'kedaluwarsa' | 'dibatalkan';
  metodePembayaran: 'qris' | 'va_bca' | 'va_mandiri' | 'va_bri';
  dibuatPada: string;
  dibayarPada?: string;
}

export interface PromoCode {
  kode: string;
  diskonPersen: number;
  deskripsi: string;
  aktif: boolean;
}

export interface PlanFeature {
  nama: string;
  termasuk: boolean;
}

/** Paket harga — bentuknya sama dengan Plan di frontend (halaman Harga & admin). */
export interface Plan {
  id: Paket;
  nama: string;
  deskripsi?: string;
  harga: number;
  hargaCoret: number;
  populer?: boolean;
  batas: {
    tamu: number | 'Tanpa Batas';
    foto: number;
    masaAktif: string;
  };
  fitur: PlanFeature[];
}

export type ModerationStatus = 'menunggu' | 'ditindak' | 'diabaikan';

/** Laporan konten untuk tab Moderasi Konten di panel admin. */
export interface ModerationReport {
  id: string;
  tipe: 'ucapan' | 'undangan';
  targetId: string;
  targetRingkasan: string;
  pelapor: string;
  alasan: string;
  waktu: string;
  status: ModerationStatus;
  catatanTindakan?: string;
}
