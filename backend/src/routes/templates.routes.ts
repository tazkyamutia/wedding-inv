import { Router } from 'express';
import { getAllTemplates, getTemplateBySlug } from '../controllers/templates.controller.js';

const router = Router();

router.get('/', getAllTemplates);
router.get('/:slug', getTemplateBySlug);

export default router;
