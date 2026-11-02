import { Request, Response } from 'express';
import { db } from '../data/store.js';
import { Invitation } from '../types/index.js';

export const getAllInvitations = (req: Request, res: Response) => {
  const userId = req.query.userId as string | undefined;
  const list = userId ? db.getInvitationsByUserId(userId) : db.getInvitations();
  return res.json({ success: true, count: list.length, data: list });
};

export const getInvitationById = (req: Request, res: Response) => {
  const { id } = req.params;
  const item = db.getInvitationById(id);
  if (!item) {
    return res.status(404).json({ success: false, message: 'Undangan tidak ditemukan' });
  }
  return res.json({ success: true, data: item });
};

export const getInvitationBySlug = (req: Request, res: Response) => {
  const { slug } = req.params;
  const item = db.getInvitationBySlug(slug);
  if (!item) {
    return res.status(404).json({ success: false, message: 'Undangan dengan slug tersebut tidak ditemukan' });
  }
  return res.json({ success: true, data: item });
};

export const createOrUpdateInvitation = (req: Request, res: Response) => {
  const body = req.body as Partial<Invitation>;
  if (!body.judul || !body.slug) {
    return res.status(400).json({ success: false, message: 'Judul dan slug wajib diisi' });
  }

  const id = body.id || `inv-${Date.now()}`;
  const now = new Date().toISOString();
  const invitation: Invitation = {
    id,
    userId: body.userId || 'usr-couple-demo',
    slug: body.slug,
    judul: body.judul,
    paket: body.paket || 'basic',
    templateId: body.templateId || 'tpl-01',
    themeSlug: body.themeSlug || 'minimal-ivory',
    coverVariant: body.coverVariant || 'classic',
    audioTitle: body.audioTitle,
    audioUrl: body.audioUrl,
    pasangan: body.pasangan || {
      pria: { namaLengkap: '', namaPanggilan: '', ayah: '', ibu: '' },
      wanita: { namaLengkap: '', namaPanggilan: '', ayah: '', ibu: '' },
    },
    acara: body.acara || [],
    status: body.status || 'draft',
    dibuatPada: body.dibuatPada || now,
    diperbaruiPada: now,
  };

  const saved = db.saveInvitation(invitation);
  return res.status(200).json({ success: true, data: saved });
};
