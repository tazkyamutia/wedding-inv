import { Request, Response } from 'express';
import { db } from '../data/store.js';
import { Wish } from '../types/index.js';

export const getWishes = (req: Request, res: Response) => {
  const undanganId = req.query.undanganId as string | undefined;
  // Ucapan yang disembunyikan lewat moderasi tidak tampil di undangan publik.
  const list = db.getWishes(undanganId).filter(w => w.tampil);
  return res.json({ success: true, count: list.length, data: list });
};

export const submitWish = (req: Request, res: Response) => {
  const { undanganId, nama, pesan, hubungan } = req.body;
  if (!undanganId || !nama || !pesan) {
    return res.status(400).json({ success: false, message: 'undanganId, nama, dan pesan ucapan wajib diisi' });
  }

  const newWish: Wish = {
    id: `wsh-${Date.now()}`,
    undanganId,
    nama,
    pesan,
    hubungan,
    waktu: new Date().toISOString(),
    tampil: true,
  };

  db.addWish(newWish);
  return res.status(201).json({ success: true, data: newWish });
};
