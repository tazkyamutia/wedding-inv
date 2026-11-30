import { Router, type Request } from 'express';
import { requireAuth } from '../auth.js';
import { badRequest, forbidden, handle, newId, notFound, optionalString, requireString } from '../http.js';
import { notify, notifyAdmins } from '../notify.js';
import { HOUR, rateLimit } from '../rateLimit.js';
import { db } from '../store.js';
import type { SupportTicket, TicketCategory, TicketMessage, TicketStatus } from '../types.js';

const byNewest =
  <T>(key: keyof T) =>
  (a: T, b: T) =>
    String(b[key]).localeCompare(String(a[key]));

// ================================================================ notifikasi

export const notificationRouter = Router();

notificationRouter.get(
  '/',
  handle(async (req, res) => {
    const user = requireAuth(req);
    const items = (await db.notifications.where('userId', user.id)).sort(byNewest('waktu')).slice(0, 50);
    res.json({ items, belumDibaca: items.filter((n) => !n.dibaca).length });
  })
);

notificationRouter.post(
  '/baca-semua',
  handle(async (req, res) => {
    const user = requireAuth(req);
    const unread = (await db.notifications.where('userId', user.id)).filter((n) => !n.dibaca);
    await Promise.all(unread.map((n) => db.notifications.put({ ...n, dibaca: true })));
    res.status(204).end();
  })
);

notificationRouter.post(
  '/:id/baca',
  handle(async (req, res) => {
    const user = requireAuth(req);
    const item = await db.notifications.get(req.params.id);
    if (!item || item.userId !== user.id) throw notFound('Notifikasi tidak ditemukan');
    res.json(await db.notifications.put({ ...item, dibaca: true }));
  })
);

// ================================================================ tiket bantuan

const CATEGORIES: TicketCategory[] = ['pembayaran', 'undangan', 'akun', 'teknis', 'lainnya'];
const STATUSES: TicketStatus[] = ['terbuka', 'diproses', 'selesai'];

const KATEGORI_LABEL: Record<TicketCategory, string> = {
  pembayaran: 'Pembayaran',
  undangan: 'Undangan',
  akun: 'Akun',
  teknis: 'Kendala teknis',
  lainnya: 'Lainnya',
};

async function loadTicket(req: Request): Promise<SupportTicket> {
  const user = requireAuth(req);
  const ticket = await db.tickets.get(req.params.id);
  if (!ticket) throw notFound('Tiket tidak ditemukan');
  if (ticket.userId !== user.id && user.peran !== 'admin') throw forbidden();
  return ticket;
}

async function messagesOf(ticketId: string): Promise<TicketMessage[]> {
  return (await db.ticketMessages.where('ticketId', ticketId)).sort((a, b) => a.waktu.localeCompare(b.waktu));
}

export const supportRouter = Router();

/** Pengguna: tiket miliknya. Admin dengan ?semua=1: semua tiket. */
supportRouter.get(
  '/',
  handle(async (req, res) => {
    const user = requireAuth(req);
    const all = req.query.semua === '1' && user.peran === 'admin';
    const tickets = all ? await db.tickets.all() : await db.tickets.where('userId', user.id);
    res.json(tickets.sort(byNewest('diperbaruiPada')));
  })
);

supportRouter.post(
  '/',
  rateLimit('tiket', 10, HOUR, (req) => req.user?.id || req.ip || ''),
  handle(async (req, res) => {
    const user = requireAuth(req);
    const kategori = req.body?.kategori as TicketCategory;
    if (!CATEGORIES.includes(kategori)) throw badRequest('Pilih kategori masalah');
    const invitationId = optionalString(req.body?.invitationId, 80);
    if (invitationId) {
      const inv = await db.invitations.get(invitationId);
      if (!inv || inv.ownerId !== user.id) throw badRequest('Undangan tidak ditemukan');
    }
    const now = new Date().toISOString();
    const ticket: SupportTicket = {
      id: newId('tkt'),
      userId: user.id,
      userEmail: user.email,
      userNama: user.nama,
      invitationId,
      kategori,
      subjek: requireString(req.body?.subjek, 'Subjek', 150),
      status: 'terbuka',
      dibuatPada: now,
      diperbaruiPada: now,
      belumDibacaAdmin: true,
      belumDibacaPengguna: false,
    };
    const message: TicketMessage = {
      id: newId('tmsg'),
      ticketId: ticket.id,
      userId: user.id,
      peran: 'pengguna',
      nama: user.nama,
      isi: requireString(req.body?.isi, 'Pesan', 3000),
      waktu: now,
    };
    await db.tickets.put(ticket);
    await db.ticketMessages.put(message);
    await notifyAdmins({
      judul: `Tiket bantuan baru: ${KATEGORI_LABEL[kategori]}`,
      isi: `${user.nama || user.email}: ${ticket.subjek}`,
      tautan: `/admin?menu=bantuan&tiket=${ticket.id}`,
    });
    res.status(201).json({ ...ticket, pesan: [message] });
  })
);

supportRouter.get(
  '/:id',
  handle(async (req, res) => {
    const user = requireAuth(req);
    let ticket = await loadTicket(req);
    // Membuka tiket = membaca balasan terbaru dari pihak lain.
    if (user.peran === 'admin' && ticket.userId !== user.id && ticket.belumDibacaAdmin) {
      ticket = await db.tickets.put({ ...ticket, belumDibacaAdmin: false });
    } else if (ticket.userId === user.id && ticket.belumDibacaPengguna) {
      ticket = await db.tickets.put({ ...ticket, belumDibacaPengguna: false });
    }
    res.json({ ...ticket, pesan: await messagesOf(ticket.id) });
  })
);

/** Balasan pengguna atau admin. Pengguna yang membalas tiket selesai membukanya kembali. */
supportRouter.post(
  '/:id/pesan',
  rateLimit('tiket-pesan', 60, HOUR, (req) => req.user?.id || req.ip || ''),
  handle(async (req, res) => {
    const user = requireAuth(req);
    const ticket = await loadTicket(req);
    const sebagaiAdmin = user.peran === 'admin' && ticket.userId !== user.id;
    const now = new Date().toISOString();
    const message: TicketMessage = {
      id: newId('tmsg'),
      ticketId: ticket.id,
      userId: user.id,
      peran: sebagaiAdmin ? 'admin' : 'pengguna',
      nama: sebagaiAdmin ? 'Tim Sakralin' : user.nama,
      isi: requireString(req.body?.isi, 'Pesan', 3000),
      waktu: now,
    };
    await db.ticketMessages.put(message);
    let status: TicketStatus = ticket.status;
    if (sebagaiAdmin && status === 'terbuka') status = 'diproses';
    if (!sebagaiAdmin && status === 'selesai') status = 'terbuka';
    const updated = await db.tickets.put({
      ...ticket,
      status,
      diperbaruiPada: now,
      belumDibacaPengguna: sebagaiAdmin ? true : ticket.belumDibacaPengguna,
      belumDibacaAdmin: sebagaiAdmin ? ticket.belumDibacaAdmin : true,
    });
    if (sebagaiAdmin) {
      await notify(ticket.userId, {
        judul: 'Balasan dari Tim Sakralin',
        isi: `Tiket "${ticket.subjek}" mendapat balasan baru.`,
        tautan: `/app/bantuan?tiket=${ticket.id}`,
      });
    } else {
      await notifyAdmins({
        judul: 'Balasan baru di tiket bantuan',
        isi: `${user.nama || user.email}: ${ticket.subjek}`,
        tautan: `/admin?menu=bantuan&tiket=${ticket.id}`,
      });
    }
    res.status(201).json({ ...updated, pesan: await messagesOf(ticket.id) });
  })
);

/** Admin mengubah status bebas; pengguna hanya boleh menandai tiketnya selesai. */
supportRouter.patch(
  '/:id',
  handle(async (req, res) => {
    const user = requireAuth(req);
    const ticket = await loadTicket(req);
    const status = req.body?.status as TicketStatus;
    if (!STATUSES.includes(status)) throw badRequest('Status tidak valid');
    const sebagaiAdmin = user.peran === 'admin' && ticket.userId !== user.id;
    if (!sebagaiAdmin && status !== 'selesai') throw forbidden('Hanya admin yang dapat mengubah status ini');
    const updated = await db.tickets.put({ ...ticket, status, diperbaruiPada: new Date().toISOString() });
    if (sebagaiAdmin && status !== ticket.status) {
      await notify(ticket.userId, {
        judul: status === 'selesai' ? 'Tiket bantuan diselesaikan' : 'Status tiket bantuan berubah',
        isi: `Tiket "${ticket.subjek}" kini berstatus ${status}.`,
        tautan: `/app/bantuan?tiket=${ticket.id}`,
      });
    }
    res.json({ ...updated, pesan: await messagesOf(ticket.id) });
  })
);
