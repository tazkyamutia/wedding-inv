import { Request, Response } from 'express';
import { db } from '../data/store.js';
import { Guest } from '../types/index.js';

export const getGuests = (req: Request, res: Response) => {
  const undanganId = req.query.undanganId as string | undefined;
  const list = db.getGuests(undanganId);
  return res.json({ success: true, count: list.length, data: list });
};

export const createGuest = (req: Request, res: Response) => {
  const { nama, undanganId, nomorWa, kategori, jumlahUndangan, catatanMeja } = req.body;
  if (!nama || !undanganId) {
    return res.status(400).json({ success: false, message: 'Nama dan undanganId wajib diisi' });
  }

  const newGuest: Guest = {
    id: `gst-${Date.now()}`,
    undanganId,
    nama,
    nomorWa: nomorWa || '',
    kategori: kategori || 'Umum',
    jumlahUndangan: jumlahUndangan || 2,
    statusKirim: 'belum',
    kodeUnik: `GST-${Math.floor(100 + Math.random() * 900)}`,
    catatanMeja,
  };

  db.addGuest(newGuest);
  return res.status(201).json({ success: true, data: newGuest });
};

export const deleteGuest = (req: Request, res: Response) => {
  const { id } = req.params;
  const deleted = db.deleteGuest(id);
  if (!deleted) {
    return res.status(404).json({ success: false, message: 'Tamu tidak ditemukan' });
  }
  return res.json({ success: true, message: 'Tamu berhasil dihapus' });
};
