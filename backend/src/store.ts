import { Collection } from './db.js';
import { hashPassword, verifyPassword } from './auth.js';
import { newId } from './http.js';
import { isSealed, sealSecret } from './secrets.js';
import type {
  Guest,
  Invitation,
  ModerationReport,
  Notification,
  Order,
  Plan,
  PromoCodeRecord,
  Rsvp,
  SettingRecord,
  SupportTicket,
  Template,
  TicketMessage,
  UserRecord,
  Wish,
} from './types.js';
import seedTemplates from './seed/templates.json' with { type: 'json' };
import seedPlans from './seed/plans.json' with { type: 'json' };

// Urutan di sini = urutan pembuatan tabel: tabel yang dirujuk foreign key harus lebih dulu.
export const db = {
  users: new Collection<UserRecord>('users', {
    key: 'id',
    columns: {
      id: { type: 'text' },
      email: { type: 'text', notNull: true, unique: true },
      nama: { type: 'text' },
      peran: { type: 'text' },
      status: { type: 'text' },
      whatsapp: { type: 'text' },
      dibuatPada: { type: 'timestamp' },
      passwordHash: { type: 'text' },
      tokenVersion: { type: 'int' },
      resetTokenHash: { type: 'text', index: true },
      resetBerlakuSampai: { type: 'timestamp' },
    },
  }),
  templates: new Collection<Template>('templates', {
    key: 'id',
    columns: {
      id: { type: 'text' },
      slug: { type: 'text', notNull: true, unique: true },
      nama: { type: 'text' },
      kategori: { type: 'text' },
      paketMinimal: { type: 'text' },
      themeSlug: { type: 'text' },
      deskripsi: { type: 'text' },
      thumbnail: { type: 'text' },
      warnaDominan: { type: 'json' },
      fitur: { type: 'json' },
      varianSampul: { type: 'json' },
      punya3D: { type: 'bool', column: 'punya_3d' },
      schemaVersion: { type: 'int' },
      aktif: { type: 'bool' },
      populer: { type: 'int' },
      dibuatPada: { type: 'date' },
    },
  }),
  plans: new Collection<Plan>('plans', {
    key: 'id',
    columns: {
      id: { type: 'text' },
      nama: { type: 'text' },
      deskripsi: { type: 'text' },
      harga: { type: 'int' },
      hargaCoret: { type: 'int' },
      populer: { type: 'bool' },
      batas: { type: 'json' },
      fitur: { type: 'json' },
      aktif: { type: 'bool' },
    },
  }),
  promoCodes: new Collection<PromoCodeRecord>('promo_codes', {
    key: 'kode',
    columns: {
      kode: { type: 'text' },
      diskonPersen: { type: 'int' },
      deskripsi: { type: 'text' },
      aktif: { type: 'bool' },
      batasPakai: { type: 'int' },
    },
  }),
  invitations: new Collection<Invitation>('invitations', {
    key: 'id',
    columns: {
      id: { type: 'text' },
      ownerId: { type: 'text', notNull: true, references: 'users(id) ON DELETE CASCADE' },
      templateId: { type: 'text' },
      slug: { type: 'text', notNull: true, unique: true },
      status: { type: 'text' },
      tanggalAcara: { type: 'text' },
      privasi: { type: 'json' },
      config: { type: 'json' },
      versi: { type: 'json' },
    },
  }),
  guests: new Collection<Guest>('guests', {
    key: 'id',
    columns: {
      id: { type: 'text' },
      invitationId: { type: 'text', notNull: true, references: 'invitations(id) ON DELETE CASCADE' },
      nama: { type: 'text' },
      kelompok: { type: 'text' },
      kodeLink: { type: 'text' },
      kontak: { type: 'text' },
      statusKirim: { type: 'text' },
    },
  }),
  rsvps: new Collection<Rsvp>('rsvps', {
    key: 'id',
    columns: {
      id: { type: 'text' },
      invitationId: { type: 'text', notNull: true, references: 'invitations(id) ON DELETE CASCADE' },
      // Tanpa foreign key: tamu bisa dihapus sementara RSVP-nya tetap disimpan.
      guestId: { type: 'text' },
      nama: { type: 'text' },
      hadir: { type: 'text' },
      jumlah: { type: 'int' },
      catatan: { type: 'text' },
      waktu: { type: 'timestamp' },
    },
  }),
  wishes: new Collection<Wish>('wishes', {
    key: 'id',
    columns: {
      id: { type: 'text' },
      invitationId: { type: 'text', notNull: true, references: 'invitations(id) ON DELETE CASCADE' },
      nama: { type: 'text' },
      isi: { type: 'text' },
      tampil: { type: 'bool' },
      waktu: { type: 'timestamp' },
    },
  }),
  orders: new Collection<Order>('orders', {
    key: 'id',
    columns: {
      id: { type: 'text' },
      userId: { type: 'text', notNull: true, references: 'users(id) ON DELETE CASCADE' },
      // Tanpa foreign key: riwayat pesanan tetap ada walau undangannya dihapus.
      invitationId: { type: 'text', index: true },
      judulUndangan: { type: 'text' },
      planId: { type: 'text' },
      jumlah: { type: 'int' },
      diskon: { type: 'int' },
      kodePromo: { type: 'text' },
      status: { type: 'text' },
      metode: { type: 'text' },
      waktu: { type: 'timestamp' },
      konfirmasiPada: { type: 'timestamp' },
      dibayarPada: { type: 'timestamp' },
    },
  }),
  reports: new Collection<ModerationReport>('moderation_reports', {
    key: 'id',
    columns: {
      id: { type: 'text' },
      tipe: { type: 'text' },
      targetId: { type: 'text', index: true },
      targetRingkasan: { type: 'text' },
      pelapor: { type: 'text' },
      alasan: { type: 'text' },
      status: { type: 'text' },
      catatanTindakan: { type: 'text' },
      waktu: { type: 'timestamp' },
    },
  }),
  notifications: new Collection<Notification>('notifications', {
    key: 'id',
    columns: {
      id: { type: 'text' },
      userId: { type: 'text', notNull: true, references: 'users(id) ON DELETE CASCADE' },
      judul: { type: 'text' },
      isi: { type: 'text' },
      tautan: { type: 'text' },
      dibaca: { type: 'bool' },
      waktu: { type: 'timestamp' },
    },
  }),
  tickets: new Collection<SupportTicket>('support_tickets', {
    key: 'id',
    columns: {
      id: { type: 'text' },
      userId: { type: 'text', notNull: true, references: 'users(id) ON DELETE CASCADE' },
      userEmail: { type: 'text' },
      userNama: { type: 'text' },
      invitationId: { type: 'text' },
      kategori: { type: 'text' },
      subjek: { type: 'text' },
      status: { type: 'text', index: true },
      dibuatPada: { type: 'timestamp' },
      diperbaruiPada: { type: 'timestamp' },
      belumDibacaPengguna: { type: 'bool' },
      belumDibacaAdmin: { type: 'bool' },
    },
  }),
  settings: new Collection<SettingRecord>('app_settings', {
    key: 'id',
    columns: {
      id: { type: 'text' },
      nilai: { type: 'json' },
      diperbaruiPada: { type: 'timestamp' },
    },
  }),
  ticketMessages: new Collection<TicketMessage>('ticket_messages', {
    key: 'id',
    columns: {
      id: { type: 'text' },
      ticketId: { type: 'text', notNull: true, references: 'support_tickets(id) ON DELETE CASCADE' },
      userId: { type: 'text' },
      peran: { type: 'text' },
      nama: { type: 'text' },
      isi: { type: 'text' },
      waktu: { type: 'timestamp' },
    },
  }),
};

/**
 * Isi awal database. Hanya data katalog (template, paket, kode promo) dan satu
 * akun admin — tidak ada pengguna, tamu, atau ucapan palsu.
 */
export async function seedDatabase(): Promise<void> {
  if ((await db.templates.count()) === 0) {
    for (const t of seedTemplates as Template[]) await db.templates.put(t);
    console.log(`[seed] ${seedTemplates.length} template katalog dimuat`);
  }
  // Pindahkan template ke tema khususnya bila database dibuat sebelum tema itu ada.
  const THEME_MOVES: { id: string; from: string; to: string }[] = [
    { id: 'tpl-13', from: 'storybook-meadow', to: 'pixel-quest' },
    { id: 'tpl-10', from: 'midnight-luxe', to: 'palais-dor' },
    { id: 'tpl-11', from: 'minimal-ivory', to: 'pearl-atelier' },
    { id: 'tpl-14', from: 'rosewood-garden', to: 'terracotta-sol' },
    { id: 'tpl-07', from: 'vintage-parchment', to: 'sepia-sonnet' },
  ];
  for (const m of THEME_MOVES) {
    const t = await db.templates.get(m.id);
    if (t && t.themeSlug === m.from) {
      await db.templates.put({ ...t, themeSlug: m.to });
      console.log(`[seed] Template ${m.id} dipindah ke tema ${m.to}`);
    }
  }
  // Palet lama yang diganti (hanya bila belum diubah admin): emas mustard -> champagne.
  const COLOR_MOVES: { id: string; from: string; to: string[] }[] = [
    { id: 'tpl-03', from: '#D4AF37', to: ['#0A0F1C', '#C9AD72', '#F4EEE2'] },
  ];
  for (const m of COLOR_MOVES) {
    const t = await db.templates.get(m.id);
    if (t && t.warnaDominan?.[1] === m.from) {
      await db.templates.put({ ...t, warnaDominan: m.to });
      console.log(`[seed] Palet template ${m.id} diperbarui`);
    }
  }
  // Ganti nama tampilan template lama (hanya bila belum diubah admin).
  const NAME_MOVES: { id: string; from: string; to: string }[] = [
    { id: 'tpl-desa-bahagia-3d', from: 'Desa Bahagia 3D', to: 'Nusa 3D' },
    { id: 'tpl-desa-bahagia-3d', from: 'Pulau Janji 3D', to: 'Nusa 3D' },
  ];
  for (const m of NAME_MOVES) {
    const t = await db.templates.get(m.id);
    if (t && t.nama === m.from) {
      await db.templates.put({ ...t, nama: m.to });
      console.log(`[seed] Template ${m.id} berganti nama menjadi ${m.to}`);
    }
  }
  if ((await db.plans.count()) === 0) {
    for (const p of seedPlans as Plan[]) await db.plans.put(p);
    console.log(`[seed] ${seedPlans.length} paket harga dimuat`);
  }
  if ((await db.promoCodes.count()) === 0) {
    await db.promoCodes.put({
      kode: 'HEMAT10',
      diskonPersen: 10,
      deskripsi: 'Potongan 10% untuk semua paket undangan pernikahan.',
      aktif: true,
    });
  }

  // Kata sandi undangan lama tersimpan sebagai teks biasa: enkripsi sekali saat server menyala.
  let sealed = 0;
  for (const inv of await db.invitations.all()) {
    const kataSandi = inv.privasi?.kataSandi;
    if (kataSandi && !isSealed(kataSandi)) {
      await db.invitations.put({ ...inv, privasi: { ...inv.privasi, kataSandi: sealSecret(kataSandi) } });
      sealed++;
    }
  }
  if (sealed) console.log(`[seed] ${sealed} kata sandi undangan dienkripsi`);

  const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || '';
  if (adminEmail && adminPassword && !(await db.users.findOne('email', adminEmail))) {
    await db.users.put({
      id: newId('usr'),
      email: adminEmail,
      nama: 'Administrator',
      peran: 'admin',
      status: 'aktif',
      dibuatPada: new Date().toISOString(),
      passwordHash: hashPassword(adminPassword),
    });
    console.log(`[seed] Akun admin dibuat: ${adminEmail}`);
  }

  const testUserEmail = (process.env.TEST_USER_EMAIL || '').trim().toLowerCase();
  const testUserPassword = process.env.TEST_USER_PASSWORD || '';
  if (testUserEmail && testUserPassword && !(await db.users.findOne('email', testUserEmail))) {
    await db.users.put({
      id: newId('usr'),
      email: testUserEmail,
      nama: 'Laras & Bima',
      peran: 'pasangan',
      status: 'aktif',
      whatsapp: '+6281234567890',
      dibuatPada: new Date().toISOString(),
      passwordHash: hashPassword(testUserPassword),
    });
    console.log(`[seed] Akun pasangan pengujian dibuat: ${testUserEmail}`);
  }

  // Akun demo dengan kata sandi yang tertulis di kode. Kata sandi ini publik bagi
  // siapa pun yang membaca repo, jadi akun hanya dibuat bila diminta eksplisit
  // (SEED_DEMO_ACCOUNTS=true) dan tidak pernah di produksi.
  const isProduction = process.env.NODE_ENV === 'production';
  const legacyAccounts = [
    { email: 'laras.bima@contoh.id', nama: 'Laras & Bima', password: 'demo1234', peran: 'pasangan' as const },
    { email: 'admin@undangin.id', nama: 'Administrator', password: 'admin1234', peran: 'admin' as const },
  ];
  // Akun demo lama yang sudah tidak dibuat lagi, tetapi mungkin masih ada di database lama.
  const retiredAccounts = [{ email: 'admin.utama@undangin.id', password: 'admin1234' }];

  // Database lama mungkin sudah berisi akun-akun ini. Di produksi, tangguhkan akun
  // yang masih memakai kata sandi bawaan agar tidak bisa dipakai masuk.
  if (isProduction) {
    for (const acc of [...legacyAccounts, ...retiredAccounts]) {
      const existing = await db.users.findOne('email', acc.email);
      if (existing && existing.status !== 'ditangguhkan' && verifyPassword(acc.password, existing.passwordHash)) {
        await db.users.put({ ...existing, status: 'ditangguhkan' });
        console.warn(`[seed] Akun ${acc.email} memakai kata sandi bawaan dan telah ditangguhkan.`);
      }
    }
  }

  if (process.env.SEED_DEMO_ACCOUNTS !== 'true' || isProduction) return;
  for (const acc of legacyAccounts) {
    if (!(await db.users.findOne('email', acc.email))) {
      await db.users.put({
        id: newId('usr'),
        email: acc.email,
        nama: acc.nama,
        peran: acc.peran,
        status: 'aktif',
        whatsapp: '+6281234567890',
        dibuatPada: new Date().toISOString(),
        passwordHash: hashPassword(acc.password),
      });
      console.log(`[seed] Akun demo kemarin dibuat: ${acc.email}`);
    }
  }
}
