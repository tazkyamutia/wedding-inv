import { Request, Response } from 'express';
import { db } from '../data/store.js';

export const getAllTemplates = (req: Request, res: Response) => {
  // Katalog publik hanya menampilkan template aktif; admin pakai /api/admin/templates.
  const templates = db.getTemplates().filter(t => t.aktif);
  return res.json({ success: true, count: templates.length, data: templates });
};

export const getTemplateBySlug = (req: Request, res: Response) => {
  const { slug } = req.params;
  // Terima slug maupun id (undangan menyimpan templateId).
  const tpl = db.getTemplateBySlug(slug) || db.getTemplateById(slug);
  if (!tpl || !tpl.aktif) {
    return res.status(404).json({ success: false, message: 'Template tidak ditemukan' });
  }
  return res.json({ success: true, data: tpl });
};
