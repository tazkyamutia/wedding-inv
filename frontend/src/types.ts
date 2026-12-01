export type UserRole = 'pasangan' | 'admin' | 'kreator';
export type UserStatus = 'aktif' | 'ditangguhkan';

export interface User {
  id: string;
  email: string;
  nama: string;
  peran: UserRole;
  status: UserStatus;
  dibuatPada?: string;
  /** Nomor WhatsApp (format +628…), opsional — diisi saat daftar. */
  whatsapp?: string;
}

export type TemplateCategory =
  | 'Minimalis'
  | 'Floral & Elegan'
  | 'Vintage'
  | 'Adat Nusantara'
  | 'Luxury'
  | 'Animasi & Game';

export type PlanTier = 'basic' | 'premium' | 'eksklusif';

export interface Template {
  id: string;
  slug: string;
  nama: string;
  kategori: TemplateCategory;
  paketMinimal: PlanTier;
  warnaDominan: string[];
  schemaVersion: number;
  thumbnail: string;
  fitur: string[];
  punya3D: boolean;
  varianSampul: string[];
  aktif: boolean;
  populer: number;
  dibuatPada: string;
  deskripsi?: string;
  themeSlug?: string;
}

export type SectionId =
  | 'cover'
  | 'couple'
  | 'countdown'
  | 'events'
  | 'gallery'
  | 'loveStory'
  | 'rsvp'
  | 'gift'
  | 'wishes'
  | 'closing';

export interface MempelaiProfile {
  namaLengkap: string;
  namaPanggilan: string;
  orangTua: string;
  foto: string;
  instagram?: string;
}

export interface AcaraItem {
  id: string;
  nama: string;
  tanggal: string; // YYYY-MM-DD
  jamMulai: string; // HH:mm
  jamSelesai: string; // HH:mm atau "Selesai"
  lokasi: string;
  alamat: string;
  linkPeta: string;
}

export interface KisahCintaItem {
  tahun: string;
  judul: string;
  cerita: string;
  foto?: string;
}

export interface GaleriItem {
  url: string;
  caption?: string;
}

export interface RekeningItem {
  bank: string;
  nomor: string;
  atasNama: string;
}

export interface InvitationSectionState {
  id: SectionId;
  aktif: boolean;
}

export interface MusikConfig {
  judul: string;
  url: string;
  mulaiOtomatis: boolean;
  mulaiDetik?: number; // offset detik awal pemutaran musik (reff)
  mulaiDariDetik?: number; // alias offset detik awal putar
  penyanyi?: string;
  volume?: number; // 0 - 100, default 70
  loop?: boolean; // default true
  posisiTombol?: 'top-right' | 'top-left' | 'bottom-right';
}

/** Satu baris subtitle sambutan: mulai tampil pada detik `mulai`. */
export interface SubtitleSegmen {
  mulai: number;
  teks: string;
}

export interface SambutanSuara {
  aktif: boolean;
  /** Alamat file audio di server, mis. /api/media/aud-xxx.webm */
  audioUrl: string;
  /** Durasi dalam detik (untuk tampilan). */
  durasi?: number;
  /** Teks pendamping singkat, ditampilkan bila tidak ada subtitle (opsional). */
  teks?: string;
  /** Subtitle yang tampil bergantian mengikuti suara (opsional). */
  subtitle?: SubtitleSegmen[];
}

export interface InvitationConfig {
  schemaVersion: number;
  bahasa: 'id' | 'en';
  zonaWaktu: 'WIB' | 'WITA' | 'WIT';
  fotoSampul?: string;
  mempelai: {
    pria: MempelaiProfile;
    wanita: MempelaiProfile;
  };
  acara: AcaraItem[];
  kisahCinta: KisahCintaItem[];
  galeri: GaleriItem[];
  musik: MusikConfig;
  amplopDigital: {
    rekening: RekeningItem[];
    qris?: string;
    alamatKado?: string;
  };
  sections: InvitationSectionState[];
  tampilan: {
    warnaAksen: string;
    fontJudul: string;
    fontIsi: string;
    partikel: 'none' | 'petals' | 'sparkles' | 'leaves';
    jenisSampul: string;
    efek3D: boolean;
  };
  /** Sambutan suara pengantin yang diputar setelah sampul dibuka (opsional). */
  sambutan?: SambutanSuara;
  teksKustom: {
    salamPembuka: string;
    kutipan: string;
    sumberKutipan?: string;
    penutup: string;
  };
}

export interface InvitationVersion {
  id: string;
  waktu: string;
  config: InvitationConfig;
}

export interface Invitation {
  id: string;
  ownerId: string;
  templateId: string;
  slug: string;
  status: 'draf' | 'terbit' | 'kedaluwarsa';
  config: InvitationConfig;
  tanggalAcara: string;
  privasi: {
    kataSandi?: string;
    kedaluwarsa?: string;
  };
  versi: InvitationVersion[];
}

export type GuestStatusKirim = 'belum_dikirim' | 'terkirim' | 'dibuka';

export interface Guest {
  id: string;
  invitationId: string;
  nama: string;
  kelompok: string;
  kodeLink: string;
  kontak?: string;
  statusKirim: GuestStatusKirim;
}

export type RsvpAttendance = 'hadir' | 'tidak' | 'ragu';

export interface Rsvp {
  id: string;
  invitationId: string;
  guestId?: string;
  nama: string;
  hadir: RsvpAttendance;
  jumlah: number;
  catatan: string;
  waktu: string;
}

export interface Wish {
  id: string;
  invitationId: string;
  nama: string;
  isi: string;
  tampil: boolean;
  waktu: string;
}

export interface PlanFeature {
  nama: string;
  termasuk: boolean;
}

export interface Plan {
  id: string;
  /** Tingkat akses (template & fitur). Paket lama: sama dengan id. */
  tingkat?: PlanTier;
  nama: string;
  deskripsi?: string;
  harga: number; // contoh
  hargaCoret: number; // contoh
  populer?: boolean;
  batas: {
    tamu: number | 'Tak Terbatas' | 'Tanpa Batas';
    foto: number;
    masaAktif: string;
  };
  fitur: PlanFeature[];
  /** false = disembunyikan dari halaman harga, beranda, dan pilihan paket pengguna. */
  aktif?: boolean;
}

export interface QrisSettings {
  aktif: boolean;
  gambarUrl: string;
  namaMerchant: string;
  catatan: string;
}

/** Pengaturan pembayaran dari menu Pembayaran admin (saat ini hanya manual via QRIS). */
export interface PaymentSettings {
  metode: 'manual';
  qris: QrisSettings;
  diperbaruiPada?: string;
}

export type OrderStatus = 'menunggu' | 'lunas' | 'gagal';

export interface Order {
  id: string;
  userId: string;
  invitationId: string;
  planId: string;
  /** Tingkat akses paket saat dipesan (diisi server). */
  tingkat?: PlanTier;
  jumlah: number;
  status: OrderStatus;
  metode: string;
  waktu: string;
  diskon?: number;
  kodePromo?: string;
  /** Diisi saat pengguna menekan "Saya sudah bayar" (mode pembayaran manual). */
  konfirmasiPada?: string;
  dibayarPada?: string;
  /** Cuplikan judul undangan saat pesanan dibuat (mis. "Sari & Bima"); tetap ada walau undangan dihapus. */
  judulUndangan?: string;
  /** Tagihan pembayaran online (Kroomoney) terakhir. */
  gateway?: GatewayPayment;
}

export interface GatewayPayment {
  ref: string;
  percobaan: number;
  jumlah: number;
  metode?: string;
  metodeNama?: string;
  url?: string;
  biaya?: number;
  total?: number;
  kedaluwarsa?: string;
  sandbox?: boolean;
  status: string;
  dibuatPada: string;
}

/** Metode bayar dari Kroomoney (fee & total sudah dihitung untuk nominal pesanan). */
export interface GatewayMethod {
  code: string;
  name: string;
  image?: string;
  group: string | null;
  fee: number;
  total: number;
}
