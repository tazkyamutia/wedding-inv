import { Router } from 'express';
import authRoutes from './auth.routes.js';
import invitationsRoutes from './invitations.routes.js';
import templatesRoutes from './templates.routes.js';
import guestsRoutes from './guests.routes.js';
import rsvpsRoutes from './rsvps.routes.js';
import wishesRoutes from './wishes.routes.js';

const apiRouter = Router();

apiRouter.use('/auth', authRoutes);
apiRouter.use('/invitations', invitationsRoutes);
apiRouter.use('/templates', templatesRoutes);
apiRouter.use('/guests', guestsRoutes);
apiRouter.use('/rsvps', rsvpsRoutes);
apiRouter.use('/wishes', wishesRoutes);

export default apiRouter;
