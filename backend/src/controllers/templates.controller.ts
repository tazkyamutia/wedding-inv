import { Request, Response } from 'express';
import { db } from '../data/store.js';

export const getAllTemplates = (req: Request, res: Response) => {
  const templates = db.getTemplates();
  return res.json({ success: true, count: templates.length, data: templates });
};

export const getTemplateBySlug = (req: Request, res: Response) => {
  const { slug } = req.params;
  const tpl = db.getTemplateBySlug(slug);
  if (!tpl) {
    return res.status(404).json({ success: false, message: 'Template tidak ditemukan' });
  }
  return res.json({ success: true, data: tpl });
};
