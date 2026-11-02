import { Router } from 'express';
import { getRsvps, submitRsvp } from '../controllers/rsvps.controller.js';

const router = Router();

router.get('/', getRsvps);
router.post('/', submitRsvp);

export default router;
