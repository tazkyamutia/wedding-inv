import { api } from './api';

/** Notifikasi lonceng (pengguna & admin). */
export interface AppNotification {
  id: string;
  userId: string;
  judul: string;
  isi: string;
  /** Rute aplikasi (tanpa "#"), mis. "/app/bantuan?tiket=tkt-1". */
  tautan?: string;
  dibaca: boolean;
  waktu: string;
}

export type TicketCategory = 'pembayaran' | 'undangan' | 'akun' | 'teknis' | 'lainnya';
export type TicketStatus = 'terbuka' | 'diproses' | 'selesai';

export interface SupportTicket {
  id: string;
  userId: string;
  userEmail: string;
  userNama: string;
  invitationId?: string;
  kategori: TicketCategory;
  subjek: string;
  status: TicketStatus;
  dibuatPada: string;
  diperbaruiPada: string;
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

export type TicketThread = SupportTicket & { pesan: TicketMessage[] };

export const KATEGORI_TIKET: { id: TicketCategory; label: string }[] = [
  { id: 'pembayaran', label: 'Pembayaran & paket' },
  { id: 'undangan', label: 'Undangan & template' },
  { id: 'akun', label: 'Akun & login' },
  { id: 'teknis', label: 'Kendala teknis' },
  { id: 'lainnya', label: 'Lainnya' },
];

export const STATUS_TIKET: Record<TicketStatus, { label: string; tone: 'gold' | 'sage' | 'neutral' }> = {
  terbuka: { label: 'Terbuka', tone: 'gold' },
  diproses: { label: 'Diproses', tone: 'neutral' },
  selesai: { label: 'Selesai', tone: 'sage' },
};

const enc = encodeURIComponent;

export const notificationApi = {
  list: () => api<{ items: AppNotification[]; belumDibaca: number }>('GET', '/notifikasi'),
  markRead: (id: string) => api<AppNotification>('POST', `/notifikasi/${enc(id)}/baca`),
  markAllRead: () => api<void>('POST', '/notifikasi/baca-semua'),
};

export const supportApi = {
  /** Tiket milik pengguna; admin dengan semua=true mendapat seluruh tiket. */
  list: (semua = false) => api<SupportTicket[]>('GET', semua ? '/bantuan?semua=1' : '/bantuan'),
  get: (id: string) => api<TicketThread>('GET', `/bantuan/${enc(id)}`),
  create: (payload: { kategori: TicketCategory; subjek: string; isi: string; invitationId?: string }) =>
    api<TicketThread>('POST', '/bantuan', payload),
  reply: (id: string, isi: string) => api<TicketThread>('POST', `/bantuan/${enc(id)}/pesan`, { isi }),
  setStatus: (id: string, status: TicketStatus) => api<TicketThread>('PATCH', `/bantuan/${enc(id)}`, { status }),
};
