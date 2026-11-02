import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import apiRouter from './routes/index.js';

export const createApp = (): Express => {
  const app = express();

  // Middleware
  app.use(cors({
    origin: process.env.CLIENT_URL || '*',
    credentials: true,
  }));
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Request logger in development
  app.use((req: Request, _res: Response, next: NextFunction) => {
    const now = new Date().toISOString().substring(11, 19);
    console.log(`[${now}] ${req.method} ${req.url}`);
    next();
  });

  // Health check
  app.get('/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      service: 'backend',
      timestamp: new Date().toISOString(),
    });
  });

  // API Routes
  app.use('/api', apiRouter);

  // 404 Handler
  app.use((_req: Request, res: Response) => {
    res.status(404).json({
      success: false,
      message: 'Endpoint tidak ditemukan',
    });
  });

  // Global Error Handler
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error('Unhandled server error:', err);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan pada server backend',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined,
    });
  });

  return app;
};
