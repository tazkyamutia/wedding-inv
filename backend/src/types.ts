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
  musik: {
    judul: string;
    url: string;
    mulaiOtomatis: boolean;
    mulaiDetik?: number;
  };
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
  /** Tingkat akses (template, entitlement). Paket lama: sama dengan id. */
  tingkat?: PlanTier;
  nama: string;
  deskripsi?: string;
  harga: number; // contoh
  hargaCoret: number; // contoh
  populer?: boolean;
  batas: {
    tamu: number | 'Tak Terbatas';
    foto: number;
    masaAktif: string;
  };
  fitur: PlanFeature[];
  /** false = disembunyikan dari halaman harga, beranda, dan pilihan paket pengguna. */
  aktif?: boolean;
}

/** Pengaturan pembayaran yang diatur admin (menu Pembayaran). */
export interface PaymentSettings {
  /** Saat ini hanya pembayaran manual lewat QRIS yang diunggah admin. */
  metode: 'manual';
  qris: {
    aktif: boolean;
    gambarUrl: string;
    namaMerchant: string;
    catatan: string;
  };
  diperbaruiPada?: string;
}

export interface SettingRecord {
  id: string;
  nilai: unknown;
  diperbaruiPada: string;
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
  /** Nama pasangan saat pesanan dibuat, agar riwayat tetap terbaca walau undangan dihapus. */
  judulUndangan?: string;
  /** Tagihan pembayaran online (Kroomoney) terakhir untuk pesanan ini. */
  gateway?: GatewayPayment;
}

/** Tagihan payment gateway. `ref` = external_transaction_id di Kroomoney. */
export interface GatewayPayment {
  ref: string;
  /** Nomor percobaan; ref baru dibuat bila nominal atau metode berubah. */
  percobaan: number;
  /** Nominal tagihan (tanpa biaya gateway) saat tagihan dibuat. */
  jumlah: number;
  metode?: string;
  metodeNama?: string;
  url?: string;
  biaya?: number;
  total?: number;
  kedaluwarsa?: string;
  sandbox?: boolean;
  /** pending | paid | expired | failed | cancelled | ... (dari Kroomoney). */
  status: string;
  dibuatPada: string;
  /** Ref tagihan sebelumnya, agar webhook untuk tagihan lama tetap dikenali. */
  refLama?: string[];
}

/** Webhook Kroomoney yang sudah diproses (penanda dedupe). */
export interface GatewayEvent {
  id: string;
  event: string;
  ref: string;
  diterimaPada: string;
}

// ---------------------------------------------------------------------------
// Tipe khusus server (tidak dikirim apa adanya ke klien)
// ---------------------------------------------------------------------------

export interface UserRecord extends User {
  passwordHash: string;
  /** Naik setiap ganti/reset sandi atau "keluar dari semua perangkat": token lama otomatis tidak berlaku. */
  tokenVersion?: number;
  /** Hash token reset sandi sekali pakai + batas waktunya. */
  resetTokenHash?: string;
  resetBerlakuSampai?: string;
}

export interface PromoCodeRecord {
  kode: string;
  diskonPersen: number;
  deskripsi: string;
  aktif: boolean;
  /** Batas total pemakaian (pesanan lunas). Kosong = tanpa batas. Tiap pengguna tetap hanya sekali. */
  batasPakai?: number;
}

export interface ModerationReport {
  id: string;
  tipe: 'ucapan' | 'undangan';
  targetId: string;
  targetRingkasan: string;
  pelapor: string;
  alasan: string;
  waktu: string;
  status: 'menunggu' | 'ditindak' | 'diabaikan';
  catatanTindakan?: string;
}

/** Notifikasi di ikon lonceng (pengguna dan admin). */
export interface Notification {
  id: string;
  userId: string;
  judul: string;
  isi: string;
  /** Rute frontend (hash), mis. "/app/bantuan/tkt-..." */
  tautan?: string;
  dibaca: boolean;
  waktu: string;
}

export type TicketCategory = 'pembayaran' | 'undangan' | 'akun' | 'teknis' | 'lainnya';
export type TicketStatus = 'terbuka' | 'diproses' | 'selesai';

/** Tiket bantuan dari pengguna, diselesaikan admin di menu Bantuan. */
export interface SupportTicket {
  id: string;
  userId: string;
  /** Salinan email/nama pengguna untuk daftar admin. */
  userEmail: string;
  userNama: string;
  invitationId?: string;
  kategori: TicketCategory;
  subjek: string;
  status: TicketStatus;
  dibuatPada: string;
  diperbaruiPada: string;
  /** Penanda balasan terbaru belum dibaca pihak lain. */
  belumDibacaPengguna?: boolean;
  belumDibacaAdmin?: boolean;
}

export interface TicketMessage {
  id: string;
  ticketId: string;
  userId: string;
  peran: 'pengguna' | 'admin';
  nama: string;
  isi: string;
  waktu: string;
}
