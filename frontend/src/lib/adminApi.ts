/**
 * Sumber data panel admin.
 *
 * Saat halaman admin dibuka, `adminData.connect()` mencoba backend
 * (`VITE_API_URL`, bawaan http://localhost:5000/api) lalu login memakai email
 * admin yang sedang masuk. Bila berhasil, semua baca/tulis admin lewat
 * `/api/admin/*`; bila backend tidak bisa dihubungi, halaman tetap jalan
 * dengan data lokal (dataLayer/localStorage) dan menampilkan penanda mode.
 *
 * Backend memakai bentuk datanya sendiri (mis. `total`, `menunggu_pembayaran`,
 * `pesan`); fungsi `from*` di bawah memetakannya ke tipe frontend yang dipakai
 * AdminPage, dan `to*` sebaliknya.
 */
import { Invitation, Order, Plan, Template, User, UserStatus, Wish } from '../types';
import { dataLayer, ModerationReport, PromoCodeRecord } from './dataLayer';

export const API_URL: string = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export type AdminSource = 'api' | 'lokal';

// ---------------------------------------------------------------------------
// Bentuk data backend (lihat backend/src/types)
// ---------------------------------------------------------------------------
interface ApiUser {
  id: string;
  nama: string;
  email: string;
  peran: 'user' | 'admin' | 'kreator';
  status: 'active' | 'suspended';
  dibuatPada: string;
}
interface ApiOrder {
  id: string;
  userId: string;
  undanganId: string;
  paket: Order['planId'];
  total: number;
  status: 'menunggu_pembayaran' | 'lunas' | 'kedaluwarsa' | 'dibatalkan';
  metodePembayaran: 'qris' | 'va_bca' | 'va_mandiri' | 'va_bri';
  dibuatPada: string;
}
interface ApiInvitation {
  id: string;
  userId: string;
  slug: string;
  templateId: string;
  status: 'draft' | 'published' | 'archived';
  pasangan: { pria: { namaPanggilan: string }; wanita: { namaPanggilan: string } };
  acara: Array<{ tanggal: string }>;
  dibuatPada: string;
}
interface ApiWish {
  id: string;
  undanganId: string;
  nama: string;
  pesan: string;
  waktu: string;
  tampil: boolean;
}

// ---------------------------------------------------------------------------
// Pemetaan backend ⇄ frontend
// ---------------------------------------------------------------------------
const PERAN: Record<ApiUser['peran'], User['peran']> = { user: 'pasangan', admin: 'admin', kreator: 'kreator' };
const fromUser = (u: ApiUser): User => ({
  id: u.id,
  nama: u.nama,
  email: u.email,
  peran: PERAN[u.peran],
  status: u.status === 'active' ? 'aktif' : 'ditangguhkan',
  dibuatPada: u.dibuatPada,
});

const METODE: Record<ApiOrder['metodePembayaran'], string> = {
  qris: 'QRIS',
  va_bca: 'BCA Virtual Account',
  va_mandiri: 'Mandiri Virtual Account',
  va_bri: 'BRI Virtual Account',
};
const fromOrder = (o: ApiOrder): Order => ({
  id: o.id,
  userId: o.userId,
  invitationId: o.undanganId,
  planId: o.paket,
  jumlah: o.total,
  status: o.status === 'lunas' ? 'lunas' : o.status === 'menunggu_pembayaran' ? 'menunggu' : 'gagal',
  metode: METODE[o.metodePembayaran] ?? o.metodePembayaran,
  waktu: o.dibuatPada,
});

const INV_STATUS: Record<ApiInvitation['status'], Invitation['status']> = {
  draft: 'draf',
  published: 'terbit',
  archived: 'kedaluwarsa',
};
/**
 * Admin hanya membaca ringkasan undangan (slug, status, template, tanggal,
 * nama panggilan), jadi config diisi sebatas yang dipakai tabel direktori.
 */
const fromInvitation = (i: ApiInvitation): Invitation =>
  ({
    id: i.id,
    ownerId: i.userId,
    templateId: i.templateId,
    slug: i.slug,
    status: INV_STATUS[i.status],
    tanggalAcara: i.acara[0]?.tanggal ?? i.dibuatPada,
    privasi: {},
    versi: [],
    config: {
      mempelai: {
        pria: { namaPanggilan: i.pasangan.pria.namaPanggilan },
        wanita: { namaPanggilan: i.pasangan.wanita.namaPanggilan },
      },
    },
  }) as unknown as Invitation;

const fromWish = (w: ApiWish): Wish => ({
  id: w.id,
  invitationId: w.undanganId,
  nama: w.nama,
  isi: w.pesan,
  tampil: w.tampil,
  waktu: w.waktu,
});

// ---------------------------------------------------------------------------
// HTTP
// ---------------------------------------------------------------------------
class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

let token: string | null = null;

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.success === false) {
    throw new ApiError(json.message || `Permintaan gagal (${res.status})`, res.status);
  }
  return json.data as T;
}

// ---------------------------------------------------------------------------
// Sumber data admin
// ---------------------------------------------------------------------------
let source: AdminSource = 'lokal';

export const adminData = {
  get source(): AdminSource {
    return source;
  },

  /**
   * Hubungkan ke backend dengan akun admin yang sedang masuk di frontend.
   * Mengembalikan 'api' bila tersambung, 'lokal' bila backend tidak terjangkau.
   * Melempar galat bila backend aktif tetapi menolak akun ini (bukan admin).
   */
  async connect(): Promise<AdminSource> {
    const me = await dataLayer.getCurrentUser();
    try {
      const login = await request<{ token: string }>('POST', '/auth/login', { email: me.email });
      token = login.token;
      source = 'api';
    } catch (err) {
      if (err instanceof ApiError) throw err; // backend menjawab tetapi menolak
      token = null;
      source = 'lokal'; // jaringan gagal: backend tidak berjalan
    }
    return source;
  },

  // --- Template ---
  getTemplates: (): Promise<Template[]> =>
    source === 'api' ? request<Template[]>('GET', '/admin/templates') : dataLayer.getTemplates(),

  /** Simpan template: perbarui bila sudah ada di backend, selain itu buat baru. */
  async saveTemplate(t: Template): Promise<Template> {
    if (source !== 'api') return dataLayer.saveTemplate(t);
    try {
      return await request<Template>('PUT', `/admin/templates/${encodeURIComponent(t.id)}`, t);
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) return request<Template>('POST', '/admin/templates', t);
      throw err;
    }
  },

  // --- Paket & promo ---
  getPlans: (): Promise<Plan[]> => (source === 'api' ? request<Plan[]>('GET', '/admin/plans') : dataLayer.getPlans()),
  savePlan: (p: Plan): Promise<Plan> =>
    source === 'api' ? request<Plan>('PUT', `/admin/plans/${p.id}`, p) : dataLayer.savePlan(p),
  listPromoCodes: (): Promise<PromoCodeRecord[]> =>
    source === 'api' ? request<PromoCodeRecord[]>('GET', '/admin/promo-codes') : dataLayer.listPromoCodes(),
  savePromoCode: (p: PromoCodeRecord): Promise<PromoCodeRecord> =>
    source === 'api' ? request<PromoCodeRecord>('POST', '/admin/promo-codes', p) : dataLayer.savePromoCode(p),

  // --- Pengguna, undangan, transaksi ---
  async listUsers(): Promise<User[]> {
    return source === 'api' ? (await request<ApiUser[]>('GET', '/admin/users')).map(fromUser) : dataLayer.listUsers();
  },
  async updateUserStatus(userId: string, status: UserStatus): Promise<User | null> {
    if (source !== 'api') return dataLayer.updateUserStatus(userId, status);
    const apiStatus = status === 'aktif' ? 'active' : 'suspended';
    return fromUser(await request<ApiUser>('PATCH', `/admin/users/${userId}/status`, { status: apiStatus }));
  },
  async listInvitations(): Promise<Invitation[]> {
    return source === 'api'
      ? (await request<ApiInvitation[]>('GET', '/admin/invitations')).map(fromInvitation)
      : dataLayer.listInvitations();
  },
  async listOrders(): Promise<Order[]> {
    return source === 'api' ? (await request<ApiOrder[]>('GET', '/admin/orders')).map(fromOrder) : dataLayer.listOrders();
  },

  // --- Moderasi ---
  listModerationReports: (): Promise<ModerationReport[]> =>
    source === 'api' ? request<ModerationReport[]>('GET', '/admin/reports') : dataLayer.listModerationReports(),
  resolveModerationReport: (id: string, status: 'ditindak' | 'diabaikan', catatanTindakan?: string) =>
    source === 'api'
      ? request<ModerationReport>('PATCH', `/admin/reports/${id}`, { status, catatanTindakan })
      : dataLayer.resolveModerationReport(id, status, catatanTindakan),
  async listWishes(invitationId: string): Promise<Wish[]> {
    return source === 'api'
      ? (await request<ApiWish[]>('GET', `/admin/wishes?undanganId=${encodeURIComponent(invitationId)}`)).map(fromWish)
      : dataLayer.listWishes(invitationId, true);
  },
  async hideWish(wishId: string, tampil = false): Promise<void> {
    if (source === 'api') await request('PATCH', `/admin/wishes/${wishId}/visibility`, { tampil });
    else await dataLayer.hideWish(wishId, tampil);
  },
  async takedownInvitation(invitationId: string, alasan: string, reportId?: string): Promise<void> {
    if (source === 'api') await request('POST', `/admin/invitations/${invitationId}/takedown`, { alasan, reportId });
    else await dataLayer.takedownInvitation(invitationId, alasan, reportId);
  },
};
