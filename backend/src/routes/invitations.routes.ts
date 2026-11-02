import { Router } from 'express';
import {
  getAllInvitations,
  getInvitationById,
  getInvitationBySlug,
  createOrUpdateInvitation,
} from '../controllers/invitations.controller.js';

const router = Router();

router.get('/', getAllInvitations);
router.get('/:id', getInvitationById);
router.get('/slug/:slug', getInvitationBySlug);
router.post('/', createOrUpdateInvitation);
router.put('/:id', createOrUpdateInvitation);

export default router;
