import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import cors from 'cors';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createAuthenticate } from './auth.js';
import { HttpError, TooManyRequests } from './http.js';
import { db } from './store.js';
import authRoutes from './routes/auth.routes.js';
import catalogRoutes from './routes/catalog.routes.js';
import invitationRoutes, { guestRouter, wishRouter } from './routes/invitations.routes.js';
import orderRoutes, { paymentAccounts, paymentMode } from './routes/orders.routes.js';
import { getPaymentSettings } from './settings.js';
import { callbackSecret, kroomoneyEnabled, verifyCallbackSignature } from './kroomoney.js';
import { handleGatewayEvent } from './gateway.js';
import adminRoutes from './routes/admin.routes.js';
import mediaRoutes from './routes/media.routes.js';
import shareRoutes from './routes/share.routes.js';
import { notificationRouter, supportRouter } from './routes/support.routes.js';

// Hasil build frontend (Vite). Bila ada, backend ikut menyajikannya sehingga
// FE+BE bisa berjalan dalam satu situs/domain. FRONTEND_DIST bisa menimpa lokasinya.
const resolveFrontendDist = (): string | null => {
  const here = path.dirname(fileURLToPath(import.meta.url)); // backend/src atau backend/dist
  const dir = process.env.FRONTEND_DIST
    ? path.resolve(process.env.FRONTEND_DIST)
    : path.resolve(here, '../../frontend/dist');
  return existsSync(path.join(dir, 'index.html')) ? dir : null;
};

export const createApp = (): Express => {
  const app = express();
  app.disable('x-powered-by');

  // Di balik reverse proxy (Nginx, Railway, dll.) isi TRUST_PROXY (mis. 1) agar
  // pembatas percobaan membaca IP asli tamu dari X-Forwarded-For.
  const trustProxy = (process.env.TRUST_PROXY || '').trim();
  if (trustProxy) app.set('trust proxy', /^\d+$/.test(trustProxy) ? Number(trustProxy) : trustProxy);

  // Header keamanan dasar (setara helmet untuk API JSON).
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    res.setHeader('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'");
    if (process.env.NODE_ENV === 'production') {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    next();
  });

  app.use(
    cors({
      origin: (process.env.CLIENT_URL || 'http://localhost:3000').split(',').map((s) => s.trim()),
    })
  );
  // Webhook Kroomoney: dipasang SEBELUM express.json karena tanda tangan dihitung
  // atas body mentah. Tidak memakai CORS/token sesi; keasliannya dari X-Callback-Signature.
  app.post(
    '/api/payments/kroomoney/webhook',
    express.raw({ type: () => true, limit: '64kb' }),
    async (req: Request, res: Response) => {
      const secret = callbackSecret();
      if (!secret) return res.status(503).json({ received: false });
      const raw = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
      if (!verifyCallbackSignature(raw, String(req.get('X-Callback-Signature') || ''), secret)) {
        return res.status(401).json({ received: false, message: 'invalid signature' });
      }
      let payload: unknown;
      try {
        payload = JSON.parse(raw.toString('utf8'));
      } catch {
        return res.status(400).json({ received: false });
      }
      if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return res.status(400).json({ received: false });
      try {
        const hasil = await handleGatewayEvent(payload as Record<string, unknown>);
        res.status(200).json({ received: true, hasil });
      } catch (err) {
        // Bukan 2xx: Kroomoney mencoba lagi (30 dtk, lalu 120 dtk).
        console.error('[kroomoney] webhook gagal diproses:', (err as Error).message);
        res.status(500).json({ received: false });
      }
    }
  );

  // Unggahan media (foto ≤5 MB, audio ≤8 MB) dikirim sebagai base64 (+33%).
  // Foto di dalam undangan otomatis dipindah ke file media, lihat externalizeDataUrls.
  app.use(express.json({ limit: '12mb' }));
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
  api.get('/config', async (_req, res, next) => {
    try {
      const { qris } = await getPaymentSettings();
      res.json({
        paymentMode: paymentMode(),
        // Pembayaran online Kroomoney tersedia (di samping QRIS/transfer manual).
        gatewayOnline: kroomoneyEnabled(),
        rekening: paymentAccounts(),
        // Gambar QRIS hanya dikirim bila admin mengaktifkannya.
        qris: qris.aktif && qris.gambarUrl ? qris : null,
      });
    } catch (err) {
      next(err);
    }
  });
  api.use('/auth', authRoutes);
  api.use('/', catalogRoutes);
  api.use('/invitations', invitationRoutes);
  api.use('/guests', guestRouter);
  api.use('/wishes', wishRouter);
  api.use('/orders', orderRoutes);
  api.use('/admin', adminRoutes);
  api.use('/media', mediaRoutes);
  api.use('/notifikasi', notificationRouter);
  api.use('/bantuan', supportRouter);
  app.use('/api', api);
  app.use('/s', shareRoutes);

  const frontendDist = resolveFrontendDist();
  if (frontendDist) {
    // Halaman web butuh JS/CSS/font/gambar sendiri, jadi CSP ketat milik API
    // diganti kebijakan untuk halaman: tetap tolak dibingkai situs lain,
    // tapi boleh dibingkai diri sendiri (pratinjau template memakai iframe).
    app.use((req: Request, res: Response, next: NextFunction) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') return next();
      res.setHeader('Content-Security-Policy', "frame-ancestors 'self'; object-src 'none'; base-uri 'self'");
      res.setHeader('X-Frame-Options', 'SAMEORIGIN');
      next();
    });
    app.use(
      '/assets',
      express.static(path.join(frontendDist, 'assets'), { immutable: true, maxAge: '1y', fallthrough: true })
    );
    app.use(express.static(frontendDist, { index: false, maxAge: '1h' }));
    // Aplikasi memakai BrowserRouter (URL bersih); jalur lain yang meminta HTML dijawab index.html.
    app.get('*', (req: Request, res: Response, next: NextFunction) => {
      if (/^\/(api|s)(\/|$)/.test(req.path) || !req.accepts('html')) return next();
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.join(frontendDist, 'index.html'));
    });
  }

  app.use((_req: Request, res: Response) => {
    res.status(404).json({ message: 'Endpoint tidak ditemukan' });
  });

  app.use((err: Error & { type?: string }, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof TooManyRequests) res.setHeader('Retry-After', String(err.retryAfter));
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
