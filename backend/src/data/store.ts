import {
  User,
  UserStatus,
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
import {
  INITIAL_USERS,
  INITIAL_TEMPLATES,
  INITIAL_INVITATIONS,
  INITIAL_GUESTS,
  INITIAL_RSVPS,
  INITIAL_WISHES,
  INITIAL_PROMO_CODES,
  INITIAL_PLANS,
  INITIAL_ORDERS,
  INITIAL_REPORTS,
} from './mockData.js';

class DataStore {
  private users: User[] = [...INITIAL_USERS];
  private templates: Template[] = [...INITIAL_TEMPLATES];
  private invitations: Invitation[] = [...INITIAL_INVITATIONS];
  private guests: Guest[] = [...INITIAL_GUESTS];
  private rsvps: Rsvp[] = [...INITIAL_RSVPS];
  private wishes: Wish[] = [...INITIAL_WISHES];
  private promoCodes: PromoCode[] = [...INITIAL_PROMO_CODES];
  private plans: Plan[] = structuredClone(INITIAL_PLANS);
  private orders: Order[] = [...INITIAL_ORDERS];
  private reports: ModerationReport[] = [...INITIAL_REPORTS];

  // Users
  getUsers(): User[] {
    return this.users;
  }
  updateUserStatus(id: string, status: UserStatus): User | undefined {
    const user = this.users.find(u => u.id === id);
    if (user) user.status = status;
    return user;
  }
  getUserByEmail(email: string): User | undefined {
    return this.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  }
  getUserById(id: string): User | undefined {
    return this.users.find(u => u.id === id);
  }
  addUser(user: User): User {
    this.users.push(user);
    return user;
  }

  // Templates
  getTemplates(): Template[] {
    return this.templates;
  }
  getTemplateBySlug(slug: string): Template | undefined {
    return this.templates.find(t => t.slug === slug);
  }
  getTemplateById(id: string): Template | undefined {
    return this.templates.find(t => t.id === id);
  }
  /** Simpan template: ganti bila id sudah ada, selain itu tambahkan di depan. */
  saveTemplate(template: Template): Template {
    const idx = this.templates.findIndex(t => t.id === template.id);
    if (idx >= 0) this.templates[idx] = template;
    else this.templates.unshift(template);
    return template;
  }

  // Invitations
  getInvitations(): Invitation[] {
    return this.invitations;
  }
  getInvitationById(id: string): Invitation | undefined {
    return this.invitations.find(i => i.id === id);
  }
  getInvitationBySlug(slug: string): Invitation | undefined {
    return this.invitations.find(i => i.slug === slug);
  }
  getInvitationsByUserId(userId: string): Invitation[] {
    return this.invitations.filter(i => i.userId === userId);
  }
  saveInvitation(invitation: Invitation): Invitation {
    const idx = this.invitations.findIndex(i => i.id === invitation.id);
    if (idx >= 0) {
      this.invitations[idx] = invitation;
    } else {
      this.invitations.push(invitation);
    }
    return invitation;
  }

  // Guests
  getGuests(undanganId?: string): Guest[] {
    if (undanganId) {
      return this.guests.filter(g => g.undanganId === undanganId);
    }
    return this.guests;
  }
  addGuest(guest: Guest): Guest {
    this.guests.push(guest);
    return guest;
  }
  deleteGuest(id: string): boolean {
    const initialLen = this.guests.length;
    this.guests = this.guests.filter(g => g.id !== id);
    return this.guests.length < initialLen;
  }

  // RSVPs
  getRsvps(undanganId?: string): Rsvp[] {
    if (undanganId) {
      return this.rsvps.filter(r => r.undanganId === undanganId);
    }
    return this.rsvps;
  }
  addRsvp(rsvp: Rsvp): Rsvp {
    this.rsvps.push(rsvp);
    return rsvp;
  }

  // Wishes
  getWishes(undanganId?: string): Wish[] {
    if (undanganId) {
      return this.wishes.filter(w => w.undanganId === undanganId);
    }
    return this.wishes;
  }
  addWish(wish: Wish): Wish {
    this.wishes.push(wish);
    return wish;
  }
  setWishVisibility(id: string, tampil: boolean): Wish | undefined {
    const wish = this.wishes.find(w => w.id === id);
    if (wish) wish.tampil = tampil;
    return wish;
  }

  // Promo Codes
  getPromoCode(kode: string): PromoCode | undefined {
    return this.promoCodes.find(p => p.kode.toUpperCase() === kode.toUpperCase() && p.aktif);
  }
  getPromoCodes(): PromoCode[] {
    return this.promoCodes;
  }
  /** Simpan kode promo (kode dinormalisasi huruf besar); ganti bila sudah ada. */
  savePromoCode(promo: PromoCode): PromoCode {
    const clean = { ...promo, kode: promo.kode.trim().toUpperCase() };
    const idx = this.promoCodes.findIndex(p => p.kode.toUpperCase() === clean.kode);
    if (idx >= 0) this.promoCodes[idx] = clean;
    else this.promoCodes.unshift(clean);
    return clean;
  }

  // Plans
  getPlans(): Plan[] {
    return this.plans;
  }
  savePlan(plan: Plan): Plan | undefined {
    const idx = this.plans.findIndex(p => p.id === plan.id);
    if (idx < 0) return undefined;
    this.plans[idx] = plan;
    return plan;
  }

  // Orders
  getOrders(): Order[] {
    return this.orders;
  }

  // Moderation
  getReports(): ModerationReport[] {
    return this.reports;
  }
  resolveReport(id: string, status: ModerationReport['status'], catatanTindakan?: string): ModerationReport | undefined {
    const report = this.reports.find(r => r.id === id);
    if (!report) return undefined;
    report.status = status;
    report.catatanTindakan = catatanTindakan;
    return report;
  }
}

export const db = new DataStore();
