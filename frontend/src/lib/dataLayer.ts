import {
  Guest,
  GuestStatusKirim,
  Invitation,
  Order,
  Plan,
  Rsvp,
  Template,
  User,
  UserStatus,
  Wish,
} from '../types';
import {
  mockGuests,
  mockOrders,
  mockPlans,
  mockRsvps,
  mockTemplates,
  mockUsers,
  DEMO_ACCOUNTS,
  mockWishes,
  sampleInvitation,
} from '../data';
import { getThemeBySlug } from '../themes';
import { storage } from './storage';
import { fetchPublic } from './api';

export interface PromoCodeRecord {
  kode: string;
  diskonPersen: number;
  deskripsi: string;
  aktif: boolean;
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

const DEFAULT_PROMO_CODES: PromoCodeRecord[] = [
  {
    kode: 'HEMAT10',
    diskonPersen: 10,
    deskripsi: 'Potongan 10% untuk semua paket undangan pernikahan.',
    aktif: true,
  },
  {
    kode: 'NIKAHBAHAGIA',
    diskonPersen: 15,
    deskripsi: 'Diskon spesial musim pernikahan 15% untuk Paket Premium & Eksklusif.',
    aktif: true,
  },
  {
    kode: 'AWALTahun25',
    diskonPersen: 25,
    deskripsi: 'Promo awal tahun (sudah berakhir).',
    aktif: false,
  },
];

const DEFAULT_MODERATION_REPORTS: ModerationReport[] = [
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
    targetId: 'wsh-12',
    targetRingkasan: 'Pemeriksaan komentar tamu oleh pemilik acara',
    pelapor: 'laras.bima@contoh.id',
    alasan: 'Salah ketik nama gelar, sudah diperbaiki oleh tamu.',
    waktu: '2026-10-25T11:10:00+07:00',
    status: 'diabaikan',
    catatanTindakan: 'Ucapan aman dan tetap ditampilkan atas persetujuan pasangan.',
  },
];

function delay(min = 200, max = 380): Promise<void> {
  const ms = Math.floor(Math.random() * (max - min + 1)) + min;
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const secondDraftInvitation: Invitation = {
  ...structuredClone(sampleInvitation),
  id: 'inv-laras-bima-syukuran',
  ownerId: 'usr-01',
  templateId: 'tpl-15',
  slug: 'laras-bima-ngunduh-mantu',
  status: 'draf',
  tanggalAcara: '2026-12-19T10:00:00+07:00',
  config: {
    ...structuredClone(sampleInvitation.config),
    tampilan: {
      ...sampleInvitation.config.tampilan,
      warnaAksen: '#C69C49',
      fontJudul: 'Cormorant Garamond',
      jenisSampul: 'gate3d',
      efek3D: true,
    },
  },
};

function ensureSeeded(): void {
  const seeded = storage.get<boolean>('seeded_v4', false);
  if (!seeded) {
    storage.set('templates', mockTemplates);
    storage.set('plans', mockPlans);
    storage.set('invitations', [sampleInvitation, secondDraftInvitation]);
    storage.set('guests', mockGuests);
    storage.set('rsvps', mockRsvps);
    storage.set('wishes', mockWishes);
    storage.set('orders', [
      ...mockOrders,
      {
        id: 'ord-2609',
        userId: 'usr-01',
        invitationId: 'inv-laras-bima-syukuran',
        planId: 'eksklusif',
        jumlah: 299000,
        status: 'menunggu',
        metode: 'QRIS',
        waktu: '2026-10-28T09:30:00+07:00',
      },
    ]);
    storage.set('users', mockUsers);
    storage.set('promoCodes', DEFAULT_PROMO_CODES);
    storage.set('moderationReports', DEFAULT_MODERATION_REPORTS);
    storage.set('currentUser', mockUsers[0]);
    if (storage.get<boolean | null>('loggedIn', null) === null) {
      storage.set('loggedIn', true);
    }
    storage.set('seeded_v4', true);
  }

  // Tambahkan template katalog baru (mis. Sekar Kencana) ke data yang sudah
  // ter-seed sebelumnya tanpa menimpa perubahan admin pada template lama.
  if (!storage.get<boolean>('templates_merge_sekar_v1', false)) {
    const stored = storage.get<Template[]>('templates', mockTemplates);
    const ids = new Set(stored.map((t) => t.id));
    const missing = mockTemplates.filter((t) => !ids.has(t.id));
    if (missing.length) storage.set('templates', [...missing, ...stored]);
    storage.set('templates_merge_sekar_v1', true);
  }

  // Nama fitur paket lama memuat istilah teknis "(?to=)"; samakan dengan teks baru.
  if (!storage.get<boolean>('plans_tanpa_param_v1', false)) {
    const renamed: Record<string, string> = {
      'Hingga 100 nama tamu khusus (?to=)': 'Hingga 100 tautan nama tamu personal',
      'Hingga 500 nama tamu khusus (?to=)': 'Hingga 500 tautan nama tamu personal',
      'Nama tamu khusus (?to=) tak terbatas': 'Tautan nama tamu personal tak terbatas',
    };
    const plans = storage.get<Plan[]>('plans', mockPlans).map((p) => ({
      ...p,
      fitur: p.fitur.map((f) => (renamed[f.nama] ? { ...f, nama: renamed[f.nama] } : f)),
    }));
    storage.set('plans', plans);
    storage.set('plans_tanpa_param_v1', true);
  }

  // Pastikan musik bawaan di localStorage tidak menyala otomatis terus-menerus
  if (!storage.get<boolean>('music_autoplay_off_v1', false)) {
    const existingInvs = storage.get<Invitation[]>('invitations', []);
    if (existingInvs.length > 0) {
      const updatedInvs = existingInvs.map((inv) => ({
        ...inv,
        config: {
          ...inv.config,
          musik: {
            ...inv.config.musik,
            mulaiOtomatis: false,
          },
        },
      }));
      storage.set('invitations', updatedInvs);
    }
    storage.set('music_autoplay_off_v1', true);
  }

  // Perbarui lagu bawaan menjadi Nadin Amizah - Di Akhir Perang (Reff: Kan Kubisikkan) bila masih menggunakan judul lama
  if (!storage.get<boolean>('song_nadin_reff_v3', false)) {
    const existingInvs = storage.get<Invitation[]>('invitations', []);
    if (existingInvs.length > 0) {
      const updatedInvs = existingInvs.map((inv) => {
        return {
          ...inv,
          config: {
            ...inv.config,
            musik: {
              ...inv.config.musik,
              judul: 'Nadin Amizah - Di Akhir Perang (Reff: Kan Kubisikkan)',
              url: '/assets/audio/di-akhir-perang.mp3',
              mulaiOtomatis: true,
              mulaiDetik: 54,
            },
          },
        };
      });
      storage.set('invitations', updatedInvs);
    }
    storage.set('song_nadin_reff_v3', true);
  }
}

export const dataLayer = {
  // ==========================================================================
  // AUTH & SESSION
  // ==========================================================================
  getSessionSync(): User | null {
    ensureSeeded();
    const isLogged = storage.get<boolean>('loggedIn', true);
    if (!isLogged) return null;
    return storage.get<User | null>('currentUser', mockUsers[0]);
  },

  async getCurrentUser(): Promise<User> {
    ensureSeeded();
    await delay(100, 180);
    return storage.get<User>('currentUser', mockUsers[0]);
  },

  async setCurrentUser(user: User): Promise<User> {
    ensureSeeded();
    await delay(100, 180);
    storage.set('currentUser', user);
    storage.set('loggedIn', true);
    window.dispatchEvent(new CustomEvent('undangin:auth-change'));
    return user;
  },

  async loginWithEmail(email: string, password?: string): Promise<User> {
    ensureSeeded();
    await delay();
    const users = storage.get<User[]>('users', mockUsers);
    const normalized = email.trim().toLowerCase();
    const demo = DEMO_ACCOUNTS.find((a) => a.email === normalized);
    if (demo && password !== demo.password) {
      throw new Error('Email atau kata sandi salah.');
    }
    const found =
      users.find((u) => u.email.toLowerCase() === normalized) ||
      ({
        id: `usr-${Date.now()}`,
        email: normalized,
        nama: normalized.split('@')[0].replace(/[._-]/g, ' '),
        peran: normalized.includes('admin') ? 'admin' : 'pasangan',
        status: 'aktif',
        dibuatPada: new Date().toISOString().slice(0, 10),
      } as User);

    if (found.status === 'ditangguhkan') {
      throw new Error('Akun ini sedang ditangguhkan oleh administrator.');
    }

    if (!users.some((u) => u.id === found.id)) {
      storage.set('users', [found, ...users]);
    }
    storage.set('currentUser', found);
    storage.set('loggedIn', true);
    window.dispatchEvent(new CustomEvent('undangin:auth-change'));
    return found;
  },

  async registerAccount(params: {
    nama: string;
    email: string;
    password?: string;
  }): Promise<User> {
    ensureSeeded();
    await delay();
    const users = storage.get<User[]>('users', mockUsers);
    const normalizedEmail = params.email.trim().toLowerCase();
    const existing = users.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (existing) {
      storage.set('currentUser', existing);
      storage.set('loggedIn', true);
      window.dispatchEvent(new CustomEvent('undangin:auth-change'));
      return existing;
    }

    const newUser: User = {
      id: `usr-${Date.now()}`,
      nama: params.nama.trim() || 'Pasangan Bahagia',
      email: normalizedEmail,
      peran: 'pasangan',
      status: 'aktif',
      dibuatPada: new Date().toISOString().slice(0, 10),
    };
    storage.set('users', [newUser, ...users]);
    storage.set('currentUser', newUser);
    storage.set('loggedIn', true);
    window.dispatchEvent(new CustomEvent('undangin:auth-change'));
    return newUser;
  },

  async loginWithGoogleMock(): Promise<User> {
    ensureSeeded();
    await delay(200, 320);
    const demoCouple = mockUsers[0];
    storage.set('currentUser', demoCouple);
    storage.set('loggedIn', true);
    window.dispatchEvent(new CustomEvent('undangin:auth-change'));
    return demoCouple;
  },

  async loginDemoAccount(peran: 'pasangan' | 'admin'): Promise<User> {
    ensureSeeded();
    await delay(150, 250);
    const users = storage.get<User[]>('users', mockUsers);
    const target =
      peran === 'admin'
        ? users.find((u) => u.peran === 'admin') || mockUsers[13]
        : users.find((u) => u.id === 'usr-01') || mockUsers[0];
    storage.set('currentUser', target);
    storage.set('loggedIn', true);
    window.dispatchEvent(new CustomEvent('undangin:auth-change'));
    return target;
  },

  async logout(): Promise<void> {
    ensureSeeded();
    await delay(100, 180);
    storage.set('loggedIn', false);
    window.dispatchEvent(new CustomEvent('undangin:auth-change'));
  },

  async deleteAccountAndAllData(userId: string): Promise<void> {
    ensureSeeded();
    await delay(250, 400);
    const invs = storage.get<Invitation[]>('invitations', [sampleInvitation]);
    const userInvIds = new Set(invs.filter((i) => i.ownerId === userId).map((i) => i.id));

    storage.set(
      'invitations',
      invs.filter((i) => i.ownerId !== userId)
    );
    storage.set(
      'guests',
      storage.get<Guest[]>('guests', mockGuests).filter((g) => !userInvIds.has(g.invitationId))
    );
    storage.set(
      'rsvps',
      storage.get<Rsvp[]>('rsvps', mockRsvps).filter((r) => !userInvIds.has(r.invitationId))
    );
    storage.set(
      'wishes',
      storage.get<Wish[]>('wishes', mockWishes).filter((w) => !userInvIds.has(w.invitationId))
    );
    storage.set(
      'orders',
      storage.get<Order[]>('orders', mockOrders).filter((o) => o.userId !== userId)
    );
    storage.set('loggedIn', false);
    window.dispatchEvent(new CustomEvent('undangin:auth-change'));
  },

  // ==========================================================================
  // TEMPLATES & PLANS & PROMOS
  // ==========================================================================
  getTemplatesSync(): Template[] {
    ensureSeeded();
    return storage.get<Template[]>('templates', mockTemplates);
  },

  /**
   * Daftar template untuk katalog & pemilih tema: diambil dari backend
   * (`GET /api/templates`, hanya yang aktif). Bila backend tidak bisa
   * dihubungi, kembali ke data lokal agar halaman tetap jalan.
   */
  async getTemplates(): Promise<Template[]> {
    try {
      return await fetchPublic<Template[]>('/templates');
    } catch {
      return dataLayer.getLocalTemplates();
    }
  },

  /** Data template lokal (localStorage/mock), termasuk yang nonaktif. */
  async getLocalTemplates(): Promise<Template[]> {
    ensureSeeded();
    await delay();
    return storage.get<Template[]>('templates', mockTemplates);
  },

  /**
   * Satu template dari backend. Template nonaktif (404 di backend) atau backend
   * mati → cari di data lokal, supaya undangan lama yang memakai template yang
   * sudah dinonaktifkan tetap bisa dibuka.
   */
  async getTemplateBySlug(slug: string): Promise<Template | null> {
    try {
      return await fetchPublic<Template>(`/templates/${encodeURIComponent(slug)}`);
    } catch {
      ensureSeeded();
      await delay();
      const list = storage.get<Template[]>('templates', mockTemplates);
      return list.find((t) => t.slug === slug || t.id === slug) || null;
    }
  },

  async saveTemplate(template: Template): Promise<Template> {
    ensureSeeded();
    await delay(180, 300);
    const list = storage.get<Template[]>('templates', mockTemplates);
    const idx = list.findIndex((t) => t.id === template.id);
    if (idx >= 0) {
      list[idx] = template;
    } else {
      list.unshift(template);
    }
    storage.set('templates', list);
    return template;
  },

  getPlansSync(): Plan[] {
    ensureSeeded();
    return storage.get<Plan[]>('plans', mockPlans);
  },

  async getPlans(): Promise<Plan[]> {
    ensureSeeded();
    await delay();
    return storage.get<Plan[]>('plans', mockPlans);
  },

  async savePlan(updatedPlan: Plan): Promise<Plan> {
    ensureSeeded();
    await delay(180, 300);
    const list = storage.get<Plan[]>('plans', mockPlans);
    const idx = list.findIndex((p) => p.id === updatedPlan.id);
    if (idx >= 0) {
      list[idx] = updatedPlan;
      storage.set('plans', list);
    }
    return updatedPlan;
  },

  async listPromoCodes(): Promise<PromoCodeRecord[]> {
    ensureSeeded();
    await delay(120, 220);
    return storage.get<PromoCodeRecord[]>('promoCodes', DEFAULT_PROMO_CODES);
  },

  async savePromoCode(promo: PromoCodeRecord): Promise<PromoCodeRecord> {
    ensureSeeded();
    await delay(150, 250);
    const list = storage.get<PromoCodeRecord[]>('promoCodes', DEFAULT_PROMO_CODES);
    const normalizedKode = promo.kode.trim().toUpperCase();
    const cleanPromo: PromoCodeRecord = { ...promo, kode: normalizedKode };
    const idx = list.findIndex((p) => p.kode.toUpperCase() === normalizedKode);
    if (idx >= 0) {
      list[idx] = cleanPromo;
    } else {
      list.unshift(cleanPromo);
    }
    storage.set('promoCodes', list);
    return cleanPromo;
  },

  // ==========================================================================
  // INVITATIONS
  // ==========================================================================
  async listInvitations(ownerId?: string): Promise<Invitation[]> {
    ensureSeeded();
    await delay();
    const list = storage.get<Invitation[]>('invitations', [sampleInvitation]);
    if (!ownerId) return list;
    const owned = list.filter((inv) => inv.ownerId === ownerId);
    return owned.length > 0 ? owned : list;
  },

  getInvitationSync(slugOrId: string): Invitation | null {
    ensureSeeded();
    const list = storage.get<Invitation[]>('invitations', [sampleInvitation]);
    return list.find((inv) => inv.slug === slugOrId || inv.id === slugOrId) || sampleInvitation;
  },

  async getInvitation(slugOrId: string): Promise<Invitation | null> {
    ensureSeeded();
    await delay();
    const list = storage.get<Invitation[]>('invitations', [sampleInvitation]);
    return list.find((inv) => inv.slug === slugOrId || inv.id === slugOrId) || null;
  },

  async saveInvitation(updated: Invitation): Promise<Invitation> {
    ensureSeeded();
    await delay();
    const list = storage.get<Invitation[]>('invitations', [sampleInvitation]);
    const idx = list.findIndex((i) => i.id === updated.id);
    if (idx >= 0) {
      list[idx] = updated;
    } else {
      list.unshift(updated);
    }
    storage.set('invitations', list);
    return updated;
  },

  async createInvitation(params: {
    ownerId: string;
    templateId: string;
    namaPanggilanWanita: string;
    namaPanggilanPria: string;
    tanggalAcara: string;
  }): Promise<Invitation> {
    ensureSeeded();
    await delay();
    const templates = storage.get<Template[]>('templates', mockTemplates);
    const tpl =
      templates.find((t) => t.id === params.templateId || t.slug === params.templateId) ||
      templates[0];
    const theme = getThemeBySlug(tpl.themeSlug || tpl.slug);

    const wClean = params.namaPanggilanWanita.trim() || 'Laras';
    const pClean = params.namaPanggilanPria.trim() || 'Bima';
    const baseSlug = `${wClean}-${pClean}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const uniqueSlug = `${baseSlug}-${Math.floor(100 + Math.random() * 899)}`;

    const clonedConfig = structuredClone(sampleInvitation.config);
    clonedConfig.mempelai.wanita.namaPanggilan = wClean;
    clonedConfig.mempelai.wanita.namaLengkap = `${wClean} Ayuningtyas`;
    clonedConfig.mempelai.pria.namaPanggilan = pClean;
    clonedConfig.mempelai.pria.namaLengkap = `${pClean} Pratama`;
    if (clonedConfig.acara[0]) {
      clonedConfig.acara[0].tanggal = params.tanggalAcara || '2026-12-20';
    }
    clonedConfig.tampilan = {
      warnaAksen: theme.colors.accent,
      fontJudul: theme.fonts.heading,
      fontIsi: theme.fonts.body,
      partikel: theme.defaultParticles,
      jenisSampul: theme.defaultCover,
      efek3D: tpl.punya3D,
    };

    const newInv: Invitation = {
      id: `inv-${Date.now()}`,
      ownerId: params.ownerId,
      templateId: tpl.id,
      slug: uniqueSlug,
      status: 'draf',
      tanggalAcara: `${params.tanggalAcara || '2026-12-20'}T08:00:00+07:00`,
      privasi: {},
      config: clonedConfig,
      versi: [],
    };

    const list = storage.get<Invitation[]>('invitations', [sampleInvitation]);
    storage.set('invitations', [newInv, ...list]);
    return newInv;
  },

  async duplicateInvitation(invitationId: string): Promise<Invitation | null> {
    ensureSeeded();
    await delay();
    const list = storage.get<Invitation[]>('invitations', [sampleInvitation]);
    const source = list.find((i) => i.id === invitationId);
    if (!source) return null;

    const duplicated: Invitation = {
      ...structuredClone(source),
      id: `inv-${Date.now()}`,
      slug: `${source.slug}-salinan-${Math.floor(10 + Math.random() * 89)}`,
      status: 'draf',
    };
    storage.set('invitations', [duplicated, ...list]);
    return duplicated;
  },

  async deleteInvitation(invitationId: string): Promise<boolean> {
    ensureSeeded();
    await delay();
    const list = storage.get<Invitation[]>('invitations', [sampleInvitation]);
    const filtered = list.filter((i) => i.id !== invitationId);
    storage.set('invitations', filtered);
    return filtered.length < list.length;
  },

  // ==========================================================================
  // GUESTS
  // ==========================================================================
  async listGuests(invitationId = 'inv-laras-bima'): Promise<Guest[]> {
    ensureSeeded();
    await delay();
    const list = storage.get<Guest[]>('guests', mockGuests);
    return list.filter((g) => g.invitationId === invitationId);
  },

  async addGuest(
    data: Omit<Guest, 'id' | 'kodeLink' | 'statusKirim'> & { statusKirim?: GuestStatusKirim }
  ): Promise<Guest> {
    ensureSeeded();
    await delay();
    const list = storage.get<Guest[]>('guests', mockGuests);
    const newGuest: Guest = {
      id: `gst-${Date.now()}`,
      invitationId: data.invitationId,
      nama: data.nama.trim(),
      kelompok: data.kelompok || 'Umum',
      kontak: data.kontak?.trim(),
      kodeLink: encodeURIComponent(data.nama.trim()).replace(/%20/g, '+'),
      statusKirim: data.statusKirim || 'belum_dikirim',
    };
    const next = [newGuest, ...list];
    storage.set('guests', next);
    return newGuest;
  },

  async importGuests(
    invitationId: string,
    rows: Array<{ nama: string; kelompok?: string; kontak?: string }>
  ): Promise<Guest[]> {
    ensureSeeded();
    await delay();
    const list = storage.get<Guest[]>('guests', mockGuests);
    const created: Guest[] = rows
      .filter((r) => r.nama.trim().length > 0)
      .map((r, i) => ({
        id: `gst-${Date.now()}-${i}`,
        invitationId,
        nama: r.nama.trim(),
        kelompok: r.kelompok?.trim() || 'Umum',
        kontak: r.kontak?.trim(),
        kodeLink: encodeURIComponent(r.nama.trim()).replace(/%20/g, '+'),
        statusKirim: 'belum_dikirim',
      }));
    storage.set('guests', [...created, ...list]);
    return created;
  },

  async updateGuestStatus(guestId: string, statusKirim: GuestStatusKirim): Promise<Guest | null> {
    ensureSeeded();
    await delay(120, 240);
    const list = storage.get<Guest[]>('guests', mockGuests);
    const idx = list.findIndex((g) => g.id === guestId);
    if (idx === -1) return null;
    list[idx] = { ...list[idx], statusKirim };
    storage.set('guests', list);
    return list[idx];
  },

  async deleteGuest(guestId: string): Promise<boolean> {
    ensureSeeded();
    await delay(120, 240);
    const list = storage.get<Guest[]>('guests', mockGuests);
    const next = list.filter((g) => g.id !== guestId);
    storage.set('guests', next);
    return next.length < list.length;
  },

  async clearAllGuests(invitationId: string): Promise<void> {
    ensureSeeded();
    await delay(180, 300);
    const list = storage.get<Guest[]>('guests', mockGuests);
    storage.set(
      'guests',
      list.filter((g) => g.invitationId !== invitationId)
    );
  },

  // ==========================================================================
  // RSVPS & WISHES
  // ==========================================================================
  async listRsvps(invitationId = 'inv-laras-bima'): Promise<Rsvp[]> {
    ensureSeeded();
    await delay();
    const list = storage.get<Rsvp[]>('rsvps', mockRsvps);
    return list.filter((r) => r.invitationId === invitationId);
  },

  async submitRsvp(payload: Omit<Rsvp, 'id' | 'waktu'>): Promise<Rsvp> {
    ensureSeeded();
    await delay();
    const list = storage.get<Rsvp[]>('rsvps', mockRsvps);
    const created: Rsvp = {
      ...payload,
      id: `rsvp-${Date.now()}`,
      waktu: new Date().toISOString(),
    };
    storage.set('rsvps', [created, ...list]);
    return created;
  },

  async listWishes(invitationId = 'inv-laras-bima', includeHidden = false): Promise<Wish[]> {
    ensureSeeded();
    await delay();
    const list = storage.get<Wish[]>('wishes', mockWishes);
    return list.filter((w) => w.invitationId === invitationId && (includeHidden || w.tampil));
  },

  async submitWish(payload: Omit<Wish, 'id' | 'waktu' | 'tampil'>): Promise<Wish> {
    ensureSeeded();
    await delay();
    const list = storage.get<Wish[]>('wishes', mockWishes);
    const created: Wish = {
      ...payload,
      id: `wsh-${Date.now()}`,
      tampil: true,
      waktu: new Date().toISOString(),
    };
    storage.set('wishes', [created, ...list]);
    return created;
  },

  async hideWish(wishId: string, tampil = false): Promise<Wish | null> {
    ensureSeeded();
    await delay(120, 220);
    const list = storage.get<Wish[]>('wishes', mockWishes);
    const idx = list.findIndex((w) => w.id === wishId);
    if (idx === -1) return null;
    list[idx] = { ...list[idx], tampil };
    storage.set('wishes', list);
    return list[idx];
  },

  async deleteWish(wishId: string): Promise<boolean> {
    ensureSeeded();
    await delay(120, 220);
    const list = storage.get<Wish[]>('wishes', mockWishes);
    const next = list.filter((w) => w.id !== wishId);
    storage.set('wishes', next);
    return next.length < list.length;
  },

  // ==========================================================================
  // ORDERS & CHECKOUT
  // ==========================================================================
  async listOrders(userId?: string): Promise<Order[]> {
    ensureSeeded();
    await delay();
    const list = storage.get<Order[]>('orders', mockOrders);
    if (!userId) return list;
    return list.filter((o) => o.userId === userId);
  },

  async getOrder(orderId: string): Promise<Order | null> {
    ensureSeeded();
    await delay();
    const list = storage.get<Order[]>('orders', mockOrders);
    return list.find((o) => o.id === orderId) || null;
  },

  async createOrder(payload: Omit<Order, 'id' | 'waktu' | 'status'>): Promise<Order> {
    ensureSeeded();
    await delay();
    const list = storage.get<Order[]>('orders', mockOrders);
    const created: Order = {
      ...payload,
      id: `ord-${Math.floor(1000 + Math.random() * 9000)}`,
      status: 'menunggu',
      waktu: new Date().toISOString(),
    };
    storage.set('orders', [created, ...list]);
    return created;
  },

  async updateOrder(orderId: string, patch: Partial<Order>): Promise<Order | null> {
    ensureSeeded();
    await delay(120, 220);
    const list = storage.get<Order[]>('orders', mockOrders);
    const idx = list.findIndex((o) => o.id === orderId);
    if (idx === -1) return null;
    list[idx] = { ...list[idx], ...patch };
    storage.set('orders', list);
    return list[idx];
  },

  async markOrderPaid(orderId: string): Promise<Order | null> {
    ensureSeeded();
    await delay();
    const list = storage.get<Order[]>('orders', mockOrders);
    const idx = list.findIndex((o) => o.id === orderId);
    if (idx === -1) return null;
    list[idx] = {
      ...list[idx],
      status: 'lunas',
      waktu: new Date().toISOString(),
    };
    storage.set('orders', list);
    return list[idx];
  },

  // ==========================================================================
  // USERS & MODERATION (ADMIN)
  // ==========================================================================
  async listUsers(): Promise<User[]> {
    ensureSeeded();
    await delay();
    return storage.get<User[]>('users', mockUsers);
  },

  async updateUserStatus(userId: string, status: UserStatus): Promise<User | null> {
    ensureSeeded();
    await delay(150, 250);
    const list = storage.get<User[]>('users', mockUsers);
    const idx = list.findIndex((u) => u.id === userId);
    if (idx === -1) return null;
    list[idx] = { ...list[idx], status };
    storage.set('users', list);
    return list[idx];
  },

  async listModerationReports(): Promise<ModerationReport[]> {
    ensureSeeded();
    await delay(150, 250);
    return storage.get<ModerationReport[]>('moderationReports', DEFAULT_MODERATION_REPORTS);
  },

  async resolveModerationReport(
    reportId: string,
    status: 'ditindak' | 'diabaikan',
    catatanTindakan?: string
  ): Promise<ModerationReport | null> {
    ensureSeeded();
    await delay(150, 250);
    const list = storage.get<ModerationReport[]>('moderationReports', DEFAULT_MODERATION_REPORTS);
    const idx = list.findIndex((r) => r.id === reportId);
    if (idx === -1) return null;
    list[idx] = { ...list[idx], status, catatanTindakan };
    storage.set('moderationReports', list);
    return list[idx];
  },

  async takedownInvitation(
    invitationId: string,
    alasan: string,
    reportId?: string
  ): Promise<Invitation | null> {
    ensureSeeded();
    await delay(200, 350);
    const invs = storage.get<Invitation[]>('invitations', [sampleInvitation]);
    const idx = invs.findIndex((i) => i.id === invitationId);
    if (idx === -1) return null;
    invs[idx] = {
      ...invs[idx],
      status: 'kedaluwarsa',
    };
    storage.set('invitations', invs);

    if (reportId) {
      await this.resolveModerationReport(reportId, 'ditindak', `Takedown: ${alasan}`);
    }
    return invs[idx];
  },

  async resetToSeed(): Promise<void> {
    storage.clearAll();
    ensureSeeded();
    await delay(200, 300);
  },
};
