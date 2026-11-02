import { Request, Response } from 'express';
import { db } from '../data/store.js';
import { Rsvp } from '../types/index.js';

export const getRsvps = (req: Request, res: Response) => {
  const undanganId = req.query.undanganId as string | undefined;
  const list = db.getRsvps(undanganId);
  return res.json({ success: true, count: list.length, data: list });
};

export const submitRsvp = (req: Request, res: Response) => {
  const { undanganId, namaTamu, kehadiran, jumlahHadir, pesan } = req.body;
  if (!undanganId || !namaTamu || !kehadiran) {
    return res.status(400).json({ success: false, message: 'undanganId, namaTamu, dan kehadiran wajib diisi' });
  }

  const newRsvp: Rsvp = {
    id: `rsvp-${Date.now()}`,
    undanganId,
    namaTamu,
    kehadiran,
    jumlahHadir: jumlahHadir || (kehadiran === 'hadir' ? 1 : 0),
    pesan,
    waktu: new Date().toISOString(),
  };

  db.addRsvp(newRsvp);
  return res.status(201).json({ success: true, data: newRsvp });
};
