import { Router } from 'express';
import { getWishes, submitWish } from '../controllers/wishes.controller.js';

const router = Router();

router.get('/', getWishes);
router.post('/', submitWish);

export default router;
