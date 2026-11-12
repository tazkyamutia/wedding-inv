import { Request, Response } from 'express';
import { db } from '../data/store.js';
import { User } from '../types/index.js';
import { userFromRequest } from '../middleware/auth.js';

export const login = (req: Request, res: Response) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ success: false, message: 'Email wajib diisi' });
  }

  const user = db.getUserByEmail(email);
  if (!user) {
    return res.status(401).json({ success: false, message: 'Pengguna tidak ditemukan' });
  }
  if (user.status === 'suspended') {
    return res.status(403).json({ success: false, message: 'Akun ini sedang ditangguhkan oleh admin' });
  }

  return res.json({
    success: true,
    data: {
      user,
      token: `dendang-token-${user.id}-${Date.now()}`,
    },
  });
};

export const register = (req: Request, res: Response) => {
  const { nama, email, nomorTelepon } = req.body;
  if (!nama || !email) {
    return res.status(400).json({ success: false, message: 'Nama dan email wajib diisi' });
  }

  const existing = db.getUserByEmail(email);
  if (existing) {
    return res.status(400).json({ success: false, message: 'Email sudah terdaftar' });
  }

  const newUser: User = {
    id: `usr-${Date.now()}`,
    nama,
    email,
    peran: 'user',
    status: 'active',
    dibuatPada: new Date().toISOString().split('T')[0],
    nomorTelepon,
  };

  db.addUser(newUser);

  return res.status(201).json({
    success: true,
    data: {
      user: newUser,
      token: `dendang-token-${newUser.id}-${Date.now()}`,
    },
  });
};

export const getMe = (req: Request, res: Response) => {
  const user = userFromRequest(req);
  if (!user) {
    return res.status(401).json({ success: false, message: 'Token otorisasi diperlukan' });
  }
  return res.json({ success: true, data: user });
};
