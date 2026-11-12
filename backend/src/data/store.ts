import { User, Template, Invitation, Guest, Rsvp, Wish, Order, PromoCode } from '../types/index.js';
import {
  INITIAL_USERS,
  INITIAL_TEMPLATES,
  INITIAL_INVITATIONS,
  INITIAL_GUESTS,
  INITIAL_RSVPS,
  INITIAL_WISHES,
  INITIAL_PROMO_CODES,
} from './mockData.js';

class DataStore {
  private users: User[] = [...INITIAL_USERS];
  private templates: Template[] = [...INITIAL_TEMPLATES];
  private invitations: Invitation[] = [...INITIAL_INVITATIONS];
  private guests: Guest[] = [...INITIAL_GUESTS];
  private rsvps: Rsvp[] = [...INITIAL_RSVPS];
  private wishes: Wish[] = [...INITIAL_WISHES];
  private promoCodes: PromoCode[] = [...INITIAL_PROMO_CODES];

  // Users
  getUsers(): User[] {
    return this.users;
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

  // Promo Codes
  getPromoCode(kode: string): PromoCode | undefined {
    return this.promoCodes.find(p => p.kode.toUpperCase() === kode.toUpperCase() && p.aktif);
  }
}

export const db = new DataStore();
