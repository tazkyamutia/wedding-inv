import { Router } from 'express';
import { getGuests, createGuest, deleteGuest } from '../controllers/guests.controller.js';

const router = Router();

router.get('/', getGuests);
router.post('/', createGuest);
router.delete('/:id', deleteGuest);

export default router;
