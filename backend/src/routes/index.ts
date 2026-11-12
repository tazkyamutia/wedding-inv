import { Router } from 'express';
import authRoutes from './auth.routes.js';
import invitationsRoutes from './invitations.routes.js';
import templatesRoutes from './templates.routes.js';
import guestsRoutes from './guests.routes.js';
import rsvpsRoutes from './rsvps.routes.js';
import wishesRoutes from './wishes.routes.js';
import adminRoutes from './admin.routes.js';
import { db } from '../data/store.js';

const apiRouter = Router();

// Paket harga publik (halaman Harga); pengubahan lewat /admin/plans
apiRouter.get('/plans', (_req, res) => res.json({ success: true, data: db.getPlans() }));
apiRouter.use('/admin', adminRoutes);

apiRouter.use('/auth', authRoutes);
apiRouter.use('/invitations', invitationsRoutes);
apiRouter.use('/templates', templatesRoutes);
apiRouter.use('/guests', guestsRoutes);
apiRouter.use('/rsvps', rsvpsRoutes);
apiRouter.use('/wishes', wishesRoutes);

export default apiRouter;
