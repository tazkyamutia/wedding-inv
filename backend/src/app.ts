import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import cors from 'cors';
import { createAuthenticate } from './auth.js';
import { HttpError } from './http.js';
import { db } from './store.js';
import authRoutes from './routes/auth.routes.js';
import catalogRoutes from './routes/catalog.routes.js';
import invitationRoutes, { guestRouter, wishRouter } from './routes/invitations.routes.js';
import orderRoutes, { paymentAccounts, paymentMode } from './routes/orders.routes.js';
import adminRoutes from './routes/admin.routes.js';
import mediaRoutes from './routes/media.routes.js';

export const createApp = (): Express => {
  const app = express();

  app.use(
    cors({
      origin: (process.env.CLIENT_URL || 'http://localhost:3000').split(',').map((s) => s.trim()),
    })
  );
  // Foto undangan dikirim sebagai data URL terkompresi, jadi batasnya cukup longgar.
  app.use(express.json({ limit: '15mb' }));
  app.use(createAuthenticate((id) => db.users.get(id)));

  if (process.env.NODE_ENV !== 'production') {
    app.use((req: Request, _res: Response, next: NextFunction) => {
      console.log(`[${new Date().toISOString().slice(11, 19)}] ${req.method} ${req.url}`);
      next();
    });
  }

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  const api = express.Router();
  api.get('/config', (_req, res) => res.json({ paymentMode: paymentMode(), rekening: paymentAccounts() }));
  api.use('/auth', authRoutes);
  api.use('/', catalogRoutes);
  api.use('/invitations', invitationRoutes);
  api.use('/guests', guestRouter);
  api.use('/wishes', wishRouter);
  api.use('/orders', orderRoutes);
  api.use('/admin', adminRoutes);
  api.use('/media', mediaRoutes);
  app.use('/api', api);

  app.use((_req: Request, res: Response) => {
    res.status(404).json({ message: 'Endpoint tidak ditemukan' });
  });

  app.use((err: Error & { type?: string }, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof HttpError) return res.status(err.status).json({ message: err.message });
    if (err.type === 'entity.too.large') {
      return res.status(413).json({ message: 'Data terlalu besar. Kurangi ukuran atau jumlah foto.' });
    }
    if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'Format data tidak valid' });
    console.error('Unhandled server error:', err);
    res.status(500).json({ message: 'Terjadi kesalahan pada server. Silakan coba lagi.' });
  });

  return app;
};
