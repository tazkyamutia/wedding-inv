import type {
  Guest,
  GuestStatusKirim,
  Invitation,
  GatewayMethod,
  Order,
  PaymentSettings,
  Plan,
  PlanTier,
  QrisSettings,
  Rsvp,
  Template,
  User,
  UserRole,
  UserStatus,
  Wish,
} from '../types';
import { sampleInvitation } from '../data';
import { getThemeBySlug } from '../themes';
import { api, ApiError, session } from './api';
import { ambilKataSandiUndangan, hapusKataSandiUndangan, headerKataSandi } from './invitationPassword';

export { ApiError } from './api';

export interface PromoCodeRecord {
  kode: string;
  diskonPersen: number;
  deskripsi: string;
  aktif: boolean;
  /** Kuota pemakaian total; kosong = tanpa batas. */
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

/** Undangan publik dari server: kata sandi tidak pernah ikut, `terkunci` menandai perlu sandi. */
export type PublicInvitation = Omit<Invitation, 'config' | 'privasi'> & {
  config: Invitation['config'] | null;
  privasi: { kedaluwarsa?: string; terkunci: boolean };
  /** "Wanita & Pria" — tetap dikirim saat undangan terkunci, untuk layar kata sandi. */
  namaPasangan?: string;
};

export type PaymentMode = 'simulasi' | 'manual';

export interface PaymentConfig {
  paymentMode: PaymentMode;
  /** Pembayaran online (Kroomoney) tersedia. */
  gatewayOnline?: boolean;
  rekening: Array<{ bank: string; nomor: string; atasNama: string }>;
  /** QRIS yang diunggah admin; null bila belum diatur/aktif. */
  qris?: QrisSettings | null;
}

/**
 * Undangan contoh (Laras & Bima) dipakai untuk pratinjau template. Ia tidak
 * disimpan di database, jadi RSVP/ucapan ke undangan ini hanya disimulasikan.
 */
const isSample = (key: string) => key === sampleInvitation.id || key === sampleInvitation.slug;

/** RSVP/ucapan pada pratinjau (undangan contoh atau draf) tidak disimpan. */
const isPreviewRejection = (err: unknown) => err instanceof ApiError && err.status === 404;

/** Server menolak kata sandi tersimpan (403) → lupakan agar tamu diminta ulang. */
function forgetWrongPassword(err: unknown, invitationId: string) {
  if (err instanceof ApiError && err.status === 403 && ambilKataSandiUndangan(invitationId)) {
    hapusKataSandiUndangan([invitationId]);
  }
}

type AuthResponse = { token: string; user: User };

function requireSessionUser(): User {
  const user = session.user();
  if (!user) throw new ApiError(401, 'Silakan masuk terlebih dahulu');
  return user;
}

export const dataLayer = {
  // ==========================================================================
  // AUTH & SESSION
  // ==========================================================================

  /** Pengguna yang sedang masuk (dari cache lokal; divalidasi ulang oleh refreshSession). */
  getSessionSync(): User | null {
    return session.user();
  },

  /** Cek ulang token ke server saat aplikasi dibuka. Token kedaluwarsa otomatis dihapus. */
  async refreshSession(): Promise<User | null> {
    if (!session.token()) return null;
    try {
      const { user } = await api<{ user: User }>('GET', '/auth/me');
      session.updateUser(user);
      return user;
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) return null;
      return session.user(); // server tidak terjangkau: tetap pakai cache
    }
  },

  async getCurrentUser(): Promise<User> {
    return requireSessionUser();
  },

  async loginWithEmail(email: string, password: string): Promise<User> {
    const { token, user } = await api<AuthResponse>('POST', '/auth/login', { email, password });
    session.save(token, user);
    return user;
  },

  async registerAccount(params: { nama: string; email: string; password: string; whatsapp?: string }): Promise<User> {
    const { token, user } = await api<AuthResponse>('POST', '/auth/register', params);
    session.save(token, user);
    return user;
  },

  /** Minta tautan reset kata sandi. Server selalu menjawab pesan umum (tanpa membocorkan akun). */
  async requestPasswordReset(email: string): Promise<string> {
    const { message } = await api<{ message: string }>('POST', '/auth/lupa-sandi', { email });
    return message;
  },

  /** Setel kata sandi baru dari tautan reset; langsung masuk (sesi lain dicabut). */
  async resetPassword(token: string, password: string): Promise<User> {
    const res = await api<AuthResponse>('POST', '/auth/reset-sandi', { token, password });
    session.save(res.token, res.user);
    return res.user;
  },

  /** Ganti kata sandi akun yang sedang masuk; perangkat lain otomatis keluar. */
  /** Ubah nama/WhatsApp sendiri; `whatsapp: ''` menghapus nomor. */
  async updateProfile(patch: { nama?: string; whatsapp?: string }): Promise<User> {
    const { user } = await api<{ user: User }>('PATCH', '/auth/me', patch);
    session.updateUser(user);
    return user;
  },

  async changePassword(sandiLama: string, sandiBaru: string): Promise<User> {
    const res = await api<AuthResponse>('POST', '/auth/ganti-sandi', { sandiLama, sandiBaru });
    session.save(res.token, res.user);
    return res.user;
  },

  /** Keluar dari semua perangkat lain; perangkat ini mendapat token baru. */
  async logoutOtherDevices(): Promise<void> {
    const { token } = await api<{ token: string }>('POST', '/auth/keluar-semua');
    const user = session.user();
    if (user) session.save(token, user);
  },

  /** Client ID OAuth Google dari backend; null bila login Google belum diaktifkan. */
  async getGoogleClientId(): Promise<string | null> {
    try {
      const { clientId } = await api<{ clientId: string | null }>('GET', '/auth/google/config');
      return clientId;
    } catch {
      return null;
    }
  },

  /** Masuk/daftar dengan access token Google; `created` = akun baru dibuat. */
  async loginWithGoogle(accessToken: string): Promise<{ user: User; created: boolean }> {
    const { token, user, created } = await api<AuthResponse & { created: boolean }>('POST', '/auth/google', { accessToken });
    session.save(token, user);
    return { user, created };
  },

  async logout(): Promise<void> {
    session.clear();
  },

  async deleteAccountAndAllData(_userId?: string): Promise<void> {
    await api('DELETE', '/auth/me');
    session.clear();
  },

  /** Cara pembayaran yang aktif di server + rekening tujuan transfer (mode manual). */
  async getPaymentConfig(): Promise<PaymentConfig> {
    return api<PaymentConfig>('GET', '/config');
  },

  // ==========================================================================
  // TEMPLATES & PLANS & PROMOS
  // ==========================================================================
  async getTemplates(): Promise<Template[]> {
    return api<Template[]>('GET', '/templates');
  },

  async getTemplateBySlug(slug: string): Promise<Template | null> {
    try {
      return await api<Template>('GET', `/templates/${encodeURIComponent(slug)}`);
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) return null;
      throw err;
    }
  },

  async saveTemplate(template: Template): Promise<Template> {
    return api<Template>('PUT', `/templates/${encodeURIComponent(template.id)}`, template);
  },

  async getPlans(): Promise<Plan[]> {
    return api<Plan[]>('GET', '/plans');
  },

  async savePlan(plan: Plan): Promise<Plan> {
    return api<Plan>('PUT', `/plans/${encodeURIComponent(plan.id)}`, plan);
  },

  async createPlan(plan: Omit<Plan, 'id'>): Promise<Plan> {
    return api<Plan>('POST', '/plans', plan);
  },

  async deletePlan(planId: string): Promise<void> {
    await api<void>('DELETE', `/plans/${encodeURIComponent(planId)}`);
  },

  async getPaymentSettings(): Promise<PaymentSettings> {
    return api<PaymentSettings>('GET', '/pengaturan/pembayaran');
  },

  async savePaymentSettings(value: PaymentSettings): Promise<PaymentSettings> {
    return api<PaymentSettings>('PUT', '/pengaturan/pembayaran', value);
  },

  async listPromoCodes(): Promise<PromoCodeRecord[]> {
    return api<PromoCodeRecord[]>('GET', '/promo-codes');
  },

  /** Cek kode promo; null bila tidak ada / tidak aktif. */
  async checkPromoCode(kode: string): Promise<PromoCodeRecord | null> {
    try {
      return await api<PromoCodeRecord>('GET', `/promo-codes/${encodeURIComponent(kode.trim().toUpperCase())}`);
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) return null;
      throw err;
    }
  },

  async savePromoCode(promo: PromoCodeRecord): Promise<PromoCodeRecord> {
    return api<PromoCodeRecord>('PUT', `/promo-codes/${encodeURIComponent(promo.kode.trim().toUpperCase())}`, promo);
  },

  async createPromoCode(promo: PromoCodeRecord): Promise<PromoCodeRecord> {
    return api<PromoCodeRecord>('POST', '/promo-codes', promo);
  },

  async deletePromoCode(kode: string): Promise<void> {
    await api<void>('DELETE', `/promo-codes/${encodeURIComponent(kode.trim().toUpperCase())}`);
  },

  // ==========================================================================
  // INVITATIONS
  // ==========================================================================

  /** Undangan milik pengguna yang sedang masuk. */
  async listInvitations(_ownerId?: string): Promise<Invitation[]> {
    return api<Invitation[]>('GET', '/invitations');
  },

  /** Admin: seluruh undangan di platform. */
  async adminListInvitations(): Promise<Invitation[]> {
    return api<Invitation[]>('GET', '/invitations?semua=1');
  },

  getInvitationSync(_slugOrId: string): Invitation {
    return sampleInvitation;
  },

  /**
   * Ambil undangan untuk dikelola (pemilik/admin). Bila bukan milik pengguna,
   * jatuh ke versi publik. Undangan contoh selalu tersedia untuk pratinjau.
   */
  async getInvitation(slugOrId: string): Promise<Invitation | null> {
    if (session.token()) {
      try {
        return await api<Invitation>('GET', `/invitations/${encodeURIComponent(slugOrId)}`);
      } catch (err) {
        if (!(err instanceof ApiError) || (err.status !== 404 && err.status !== 403)) throw err;
      }
    }
    try {
      const pub = await dataLayer.getPublicInvitation(slugOrId);
      if (pub && pub.config) return { ...pub, privasi: { kedaluwarsa: pub.privasi.kedaluwarsa } } as Invitation;
    } catch (err) {
      if (!(err instanceof ApiError) || err.status !== 404) throw err;
    }
    return isSample(slugOrId) ? structuredClone(sampleInvitation) : null;
  },

  /** Halaman tamu: hanya undangan terbit. `kataSandi` diperlukan bila undangan dikunci. */
  async getPublicInvitation(slug: string, kataSandi?: string): Promise<PublicInvitation | null> {
    try {
      return await api<PublicInvitation>(
        'GET',
        `/invitations/publik/${encodeURIComponent(slug)}`,
        undefined,
        kataSandi ? { 'X-Kata-Sandi': kataSandi } : {}
      );
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        return isSample(slug) ? ({ ...structuredClone(sampleInvitation), privasi: { terkunci: false } }) : null;
      }
      throw err;
    }
  },

  async saveInvitation(updated: Invitation): Promise<Invitation> {
    return api<Invitation>('PUT', `/invitations/${encodeURIComponent(updated.id)}`, updated);
  },

  /**
   * Buat undangan baru dari template. Isi awal memakai konten contoh (acara,
   * kutipan, galeri) yang langsung bisa diganti di editor.
   */
  async createInvitation(params: {
    ownerId?: string;
    templateId: string;
    namaPanggilanWanita: string;
    namaPanggilanPria: string;
    tanggalAcara: string;
  }): Promise<Invitation> {
    const templates = await dataLayer.getTemplates();
    const tpl = templates.find((t) => t.id === params.templateId || t.slug === params.templateId) || templates[0];
    const theme = getThemeBySlug(tpl.themeSlug || tpl.slug);

    const wanita = params.namaPanggilanWanita.trim();
    const pria = params.namaPanggilanPria.trim();
    const tanggal = params.tanggalAcara || new Date(Date.now() + 90 * 864e5).toISOString().slice(0, 10);

    const config = structuredClone(sampleInvitation.config);
    config.mempelai.wanita = { ...config.mempelai.wanita, namaPanggilan: wanita, namaLengkap: wanita, orangTua: '' };
    config.mempelai.pria = { ...config.mempelai.pria, namaPanggilan: pria, namaLengkap: pria, orangTua: '' };
    // Lokasi acara & data amplop digital wajib diisi sendiri: venue contoh bisa
    // menyesatkan tamu, dan rekening contoh bisa membuat tamu salah transfer.
    config.acara = config.acara.map((a) => ({ ...a, tanggal, lokasi: '', alamat: '', linkPeta: '' }));
    config.amplopDigital = { rekening: [], qris: '', alamatKado: '' };
    config.tampilan = {
      warnaAksen: theme.colors.accent,
      fontJudul: theme.fonts.heading,
      fontIsi: theme.fonts.body,
      partikel: theme.defaultParticles,
      jenisSampul: theme.defaultCover,
      efek3D: tpl.punya3D,
    };

    return api<Invitation>('POST', '/invitations', {
      templateId: tpl.id,
      tanggalAcara: `${tanggal}T08:00:00+07:00`,
      config,
    });
  },

  async duplicateInvitation(invitationId: string): Promise<Invitation | null> {
    return api<Invitation>('POST', `/invitations/${encodeURIComponent(invitationId)}/duplikat`);
  },

  async deleteInvitation(invitationId: string): Promise<boolean> {
    await api('DELETE', `/invitations/${encodeURIComponent(invitationId)}`);
    return true;
  },

  /** Unggah rekaman/file audio (maks. 3 MB). Mengembalikan alamat file di server. */
  async uploadAudio(blob: Blob): Promise<string> {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Gagal membaca file audio'));
      reader.readAsDataURL(blob);
    });
    const { url } = await api<{ url: string }>('POST', '/media', { dataUrl });
    return url;
  },

  /**
   * Unggah foto (data URL hasil kompresi; JPEG/PNG/WebP/GIF, maks. 5 MB) dan kembalikan
   * alamatnya: URL CDN (bila CDN aktif di backend) atau "/api/media/img-…", supaya config
   * undangan tidak berisi base64.
   * Tanpa sesi (mode contoh/tanpa backend) data URL dikembalikan apa adanya.
   * Bila sudah masuk dan unggahan gagal, galat dilempar — jangan simpan base64-nya.
   */
  async uploadImage(dataUrl: string): Promise<string> {
    if (!dataUrl.startsWith('data:image/')) return dataUrl;
    if (!session.token()) return dataUrl;
    const { url } = await api<{ url: string }>('POST', '/media', { dataUrl });
    return url;
  },

  // ==========================================================================
  // GUESTS
  // ==========================================================================
  async listGuests(invitationId: string): Promise<Guest[]> {
    if (isSample(invitationId)) return [];
    return api<Guest[]>('GET', `/invitations/${encodeURIComponent(invitationId)}/tamu`);
  },

  async addGuest(data: { invitationId: string; nama: string; kelompok?: string; kontak?: string }): Promise<Guest> {
    return api<Guest>('POST', `/invitations/${encodeURIComponent(data.invitationId)}/tamu`, data);
  },

  async importGuests(
    invitationId: string,
    rows: Array<{ nama: string; kelompok?: string; kontak?: string }>
  ): Promise<Guest[]> {
    return api<Guest[]>('POST', `/invitations/${encodeURIComponent(invitationId)}/tamu/impor`, { rows });
  },

  async updateGuestStatus(guestId: string, statusKirim: GuestStatusKirim): Promise<Guest | null> {
    return api<Guest>('PATCH', `/guests/${encodeURIComponent(guestId)}`, { statusKirim });
  },

  async deleteGuest(guestId: string): Promise<boolean> {
    await api('DELETE', `/guests/${encodeURIComponent(guestId)}`);
    return true;
  },

  async clearAllGuests(invitationId: string): Promise<void> {
    await api('DELETE', `/invitations/${encodeURIComponent(invitationId)}/tamu`);
  },

  // ==========================================================================
  // RSVPS & WISHES
  // ==========================================================================
  async listRsvps(invitationId: string): Promise<Rsvp[]> {
    if (isSample(invitationId)) return [];
    return api<Rsvp[]>('GET', `/invitations/${encodeURIComponent(invitationId)}/rsvp`);
  },

  /**
   * `website` = isi kolom honeypot tersembunyi; bila terisi, server pura-pura
   * berhasil tanpa menyimpan. Header `X-Kata-Sandi` dikirim otomatis bila
   * tamu sudah membuka undangan terkunci di sesi ini.
   */
  async submitRsvp(payload: Omit<Rsvp, 'id' | 'waktu'> & { website?: string }): Promise<Rsvp> {
    const { website, ...data } = payload;
    const local: Rsvp = { ...data, id: `pratinjau-${Date.now()}`, waktu: new Date().toISOString() };
    if (isSample(payload.invitationId)) return local;
    try {
      return await api<Rsvp>(
        'POST',
        `/invitations/${encodeURIComponent(payload.invitationId)}/rsvp`,
        { ...data, website: website ?? '' },
        headerKataSandi(payload.invitationId)
      );
    } catch (err) {
      if (isPreviewRejection(err)) return local;
      forgetWrongPassword(err, payload.invitationId);
      throw err;
    }
  },

  async listWishes(invitationId: string, includeHidden = false): Promise<Wish[]> {
    if (isSample(invitationId)) return [];
    try {
      return await api<Wish[]>(
        'GET',
        `/invitations/${encodeURIComponent(invitationId)}/ucapan${includeHidden ? '?semua=1' : ''}`,
        undefined,
        includeHidden ? {} : headerKataSandi(invitationId)
      );
    } catch (err) {
      forgetWrongPassword(err, invitationId);
      // Daftar ucapan bersifat pelengkap: terkunci (403), berakhir (410) atau
      // dibatasi (429) cukup ditampilkan sebagai daftar kosong, bukan galat.
      if (err instanceof ApiError && [403, 404, 410, 429].includes(err.status)) return [];
      throw err;
    }
  },

  /** `website` = honeypot (lihat submitRsvp); `X-Kata-Sandi` ikut otomatis bila tersimpan. */
  async submitWish(payload: Omit<Wish, 'id' | 'waktu' | 'tampil'> & { website?: string }): Promise<Wish> {
    const { website, ...data } = payload;
    const local: Wish = { ...data, id: `pratinjau-${Date.now()}`, tampil: true, waktu: new Date().toISOString() };
    if (isSample(payload.invitationId)) return local;
    try {
      return await api<Wish>(
        'POST',
        `/invitations/${encodeURIComponent(payload.invitationId)}/ucapan`,
        { ...data, website: website ?? '' },
        headerKataSandi(payload.invitationId)
      );
    } catch (err) {
      if (isPreviewRejection(err)) return local;
      forgetWrongPassword(err, payload.invitationId);
      throw err;
    }
  },

  async hideWish(wishId: string, tampil = false): Promise<Wish | null> {
    return api<Wish>('PATCH', `/wishes/${encodeURIComponent(wishId)}`, { tampil });
  },

  async deleteWish(wishId: string): Promise<boolean> {
    await api('DELETE', `/wishes/${encodeURIComponent(wishId)}`);
    return true;
  },

  // ==========================================================================
  // ORDERS & CHECKOUT
  // ==========================================================================

  /** Pesanan milik pengguna yang sedang masuk. */
  async listOrders(_userId?: string): Promise<Order[]> {
    return api<Order[]>('GET', '/orders');
  },

  async adminListOrders(): Promise<Order[]> {
    return api<Order[]>('GET', '/orders?semua=1');
  },

  async getOrder(orderId: string): Promise<Order | null> {
    try {
      return await api<Order>('GET', `/orders/${encodeURIComponent(orderId)}`);
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) return null;
      throw err;
    }
  },

  /** Buat (atau pakai ulang) pesanan paket untuk satu undangan. Harga dihitung server. */
  async createOrder(payload: { invitationId: string; planId: string; metode?: string }): Promise<Order> {
    return api<Order>('POST', '/orders', payload);
  },

  async updateOrder(
    orderId: string,
    patch: { planId?: string; metode?: string; kodePromo?: string | null }
  ): Promise<Order | null> {
    return api<Order>('PATCH', `/orders/${encodeURIComponent(orderId)}`, patch);
  },

  /** Mode simulasi: langsung lunas. Mode manual: tercatat "sudah transfer", menunggu verifikasi admin. */
  async markOrderPaid(orderId: string): Promise<Order | null> {
    return api<Order>('POST', `/orders/${encodeURIComponent(orderId)}/bayar`);
  },

  /** Metode pembayaran online yang tersedia untuk nominal pesanan ini. */
  async getGatewayMethods(orderId: string): Promise<{ sandbox: boolean; methods: GatewayMethod[] }> {
    return api('GET', `/orders/${encodeURIComponent(orderId)}/gateway/metode`);
  },

  /** Buat tagihan online; pesanan yang dikembalikan berisi gateway.url untuk dibuka. */
  async createGatewayPayment(orderId: string, metode: string): Promise<Order> {
    return api<Order>('POST', `/orders/${encodeURIComponent(orderId)}/gateway`, { metode });
  },

  /** Minta server mengecek status tagihan online ke Kroomoney. */
  async checkGatewayPayment(orderId: string): Promise<Order> {
    return api<Order>('POST', `/orders/${encodeURIComponent(orderId)}/gateway/cek`);
  },

  /** Admin: terima (lunas) atau tolak pembayaran manual. */
  async verifyOrder(orderId: string, terima: boolean): Promise<Order> {
    return api<Order>('POST', `/orders/${encodeURIComponent(orderId)}/verifikasi`, { terima });
  },

  // ==========================================================================
  // USERS & MODERATION (ADMIN)
  // ==========================================================================
  async listUsers(): Promise<User[]> {
    return api<User[]>('GET', '/admin/users');
  },

  async updateUserStatus(userId: string, status: UserStatus): Promise<User | null> {
    return api<User>('PATCH', `/admin/users/${encodeURIComponent(userId)}`, { status });
  },

  /** Admin: tambah pengguna baru dengan kata sandi awal. */
  async adminCreateUser(data: {
    nama: string;
    email: string;
    password: string;
    peran: UserRole;
    whatsapp?: string;
  }): Promise<User> {
    return api<User>('POST', '/admin/users', data);
  },

  /** Admin: ubah data pengguna. Hanya field yang dikirim yang diubah. */
  async adminUpdateUser(
    userId: string,
    patch: Partial<Pick<User, 'nama' | 'email' | 'whatsapp' | 'peran' | 'status'>>
  ): Promise<User> {
    return api<User>('PATCH', `/admin/users/${encodeURIComponent(userId)}`, patch);
  },

  /** Admin: hapus pengguna beserta undangan, tiket, dan pesanan yang belum lunas. */
  async adminDeleteUser(userId: string): Promise<void> {
    await api('DELETE', `/admin/users/${encodeURIComponent(userId)}`);
  },

  /** Admin: atur ulang kata sandi pengguna lain. Sesi lama pengguna itu langsung dicabut. */
  async adminResetUserPassword(userId: string, password: string): Promise<void> {
    await api('POST', `/admin/users/${encodeURIComponent(userId)}/kata-sandi`, { password });
  },

  /** Admin: buat tautan reset kata sandi sekali pakai untuk dikirim manual (mis. lewat WhatsApp). */
  async adminCreateResetLink(userId: string): Promise<{ url: string; berlakuSampai: string }> {
    return api<{ url: string; berlakuSampai: string }>(
      'POST',
      `/admin/users/${encodeURIComponent(userId)}/reset-sandi`
    );
  },

  async listModerationReports(): Promise<ModerationReport[]> {
    return api<ModerationReport[]>('GET', '/admin/moderation-reports');
  },

  async reportContent(params: {
    tipe: 'ucapan' | 'undangan';
    targetId: string;
    targetRingkasan: string;
    alasan: string;
  }): Promise<ModerationReport> {
    return api<ModerationReport>('POST', '/admin/moderation-reports', params);
  },

  async resolveModerationReport(
    reportId: string,
    status: 'ditindak' | 'diabaikan',
    catatanTindakan?: string
  ): Promise<ModerationReport | null> {
    return api<ModerationReport>('PATCH', `/admin/moderation-reports/${encodeURIComponent(reportId)}`, {
      status,
      catatanTindakan,
    });
  },

  async takedownInvitation(invitationId: string, alasan: string, reportId?: string): Promise<Invitation | null> {
    return api<Invitation>('POST', `/invitations/${encodeURIComponent(invitationId)}/takedown`, { alasan, reportId });
  },
};
