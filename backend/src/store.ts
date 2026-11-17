import { Collection } from './db.js';
import { hashPassword } from './auth.js';
import { newId } from './http.js';
import type {
  Guest,
  Invitation,
  ModerationReport,
  Order,
  Plan,
  PromoCodeRecord,
  Rsvp,
  Template,
  UserRecord,
  Wish,
} from './types.js';
import seedTemplates from './seed/templates.json' with { type: 'json' };
import seedPlans from './seed/plans.json' with { type: 'json' };

export const db = {
  users: new Collection<UserRecord>('users', 'id', ['email']),
  templates: new Collection<Template>('templates', 'id', ['slug']),
  plans: new Collection<Plan>('plans', 'id'),
  promoCodes: new Collection<PromoCodeRecord>('promo_codes', 'kode'),
  invitations: new Collection<Invitation>('invitations', 'id', ['ownerId', 'slug']),
  guests: new Collection<Guest>('guests', 'id', ['invitationId']),
  rsvps: new Collection<Rsvp>('rsvps', 'id', ['invitationId']),
  wishes: new Collection<Wish>('wishes', 'id', ['invitationId']),
  orders: new Collection<Order>('orders', 'id', ['userId', 'invitationId']),
  reports: new Collection<ModerationReport>('moderation_reports', 'id'),
};

/**
 * Isi awal database. Hanya data katalog (template, paket, kode promo) dan satu
 * akun admin — tidak ada pengguna, tamu, atau ucapan palsu.
 */
export function seedDatabase(): void {
  if (db.templates.count() === 0) {
    (seedTemplates as Template[]).forEach((t) => db.templates.put(t));
    console.log(`[seed] ${seedTemplates.length} template katalog dimuat`);
  }
  // Pindahkan template ke tema khususnya bila database dibuat sebelum tema itu ada.
  const THEME_MOVES: { id: string; from: string; to: string }[] = [{ id: 'tpl-13', from: 'storybook-meadow', to: 'pixel-quest' }];
  for (const m of THEME_MOVES) {
    const t = db.templates.get(m.id);
    if (t && t.themeSlug === m.from) {
      db.templates.put({ ...t, themeSlug: m.to });
      console.log(`[seed] Template ${m.id} dipindah ke tema ${m.to}`);
    }
  }
  // Ganti nama tampilan template lama (hanya bila belum diubah admin).
  const NAME_MOVES: { id: string; from: string; to: string }[] = [
    { id: 'tpl-desa-bahagia-3d', from: 'Desa Bahagia 3D', to: 'Nusa 3D' },
    { id: 'tpl-desa-bahagia-3d', from: 'Pulau Janji 3D', to: 'Nusa 3D' },
  ];
  for (const m of NAME_MOVES) {
    const t = db.templates.get(m.id);
    if (t && t.nama === m.from) {
      db.templates.put({ ...t, nama: m.to });
      console.log(`[seed] Template ${m.id} berganti nama menjadi ${m.to}`);
    }
  }
  if (db.plans.count() === 0) {
    (seedPlans as Plan[]).forEach((p) => db.plans.put(p));
    console.log(`[seed] ${seedPlans.length} paket harga dimuat`);
  }
  if (db.promoCodes.count() === 0) {
    db.promoCodes.put({
      kode: 'HEMAT10',
      diskonPersen: 10,
      deskripsi: 'Potongan 10% untuk semua paket undangan pernikahan.',
      aktif: true,
    });
  }

  const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || '';
  if (adminEmail && adminPassword && !db.users.findOne('email', adminEmail)) {
    db.users.put({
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
}
