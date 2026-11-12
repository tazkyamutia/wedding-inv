import { Request, Response } from 'express';
import { db } from '../data/store.js';
import { Invitation, Paket } from '../types/index.js';

const PAKET_RANK: Record<Paket, number> = { basic: 0, premium: 1, eksklusif: 2 };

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

  const existing = body.id ? db.getInvitationById(body.id) : undefined;
  const paket: Paket = body.paket || existing?.paket || 'basic';

  // Template eksklusif (mis. Sekar Kencana, Desa Bahagia 3D) hanya boleh
  // dipakai paket yang memenuhi paketMinimal — baik dipilih lewat templateId
  // maupun langsung lewat themeSlug. Template yang belum terdaftar di backend
  // tetap diterima apa adanya.
  const templateId = body.templateId || existing?.templateId || 'tpl-01';
  const template = db.getTemplateById(templateId);
  const themeSlug = body.themeSlug || existing?.themeSlug || template?.themeSlug || 'minimal-ivory';
  const themeTemplate = db.getTemplates().find(t => t.themeSlug === themeSlug);

  for (const tpl of [template, themeTemplate]) {
    if (!tpl) continue;
    if (!tpl.aktif) {
      return res.status(400).json({ success: false, message: `Template ${tpl.nama} sedang tidak aktif` });
    }
    if (PAKET_RANK[paket] < PAKET_RANK[tpl.paketMinimal]) {
      return res.status(403).json({
        success: false,
        message: `Template ${tpl.nama} membutuhkan paket minimal ${tpl.paketMinimal}`,
      });
    }
  }

  const coverVariant = body.coverVariant || existing?.coverVariant || template?.varianSampul[0] || 'classic';

  const id = body.id || `inv-${Date.now()}`;
  const now = new Date().toISOString();
  const invitation: Invitation = {
    id,
    userId: body.userId || 'usr-couple-demo',
    slug: body.slug,
    judul: body.judul,
    paket,
    templateId,
    themeSlug,
    coverVariant,
    audioTitle: body.audioTitle,
    audioUrl: body.audioUrl,
    fotoSampul: body.fotoSampul,
    pasangan: body.pasangan || {
      pria: { namaLengkap: '', namaPanggilan: '', ayah: '', ibu: '' },
      wanita: { namaLengkap: '', namaPanggilan: '', ayah: '', ibu: '' },
    },
    acara: body.acara || [],
    status: body.status || 'draft',
    dibuatPada: existing?.dibuatPada || body.dibuatPada || now,
    diperbaruiPada: now,
  };

  const saved = db.saveInvitation(invitation);
  return res.status(200).json({ success: true, data: saved });
};
