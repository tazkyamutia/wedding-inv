import { Router } from 'express';
import { requireAdmin } from '../middleware/auth.js';
import * as admin from '../controllers/admin.controller.js';

const router = Router();

// Semua rute admin wajib token admin aktif.
router.use(requireAdmin);

// Statistik Platform
router.get('/stats', admin.getStats);

// Template & Paket Tema
router.get('/templates', admin.listTemplates);
router.post('/templates', admin.createTemplate);
router.put('/templates/:id', admin.updateTemplate);
router.patch('/templates/:id/status', admin.setTemplateStatus);

// Paket & Kode Promo
router.get('/plans', admin.listPlans);
router.put('/plans/:id', admin.updatePlan);
router.get('/promo-codes', admin.listPromoCodes);
router.post('/promo-codes', admin.savePromoCode);
router.patch('/promo-codes/:kode/status', admin.setPromoStatus);

// Pengguna & Transaksi
router.get('/users', admin.listUsers);
router.patch('/users/:id/status', admin.setUserStatus);
router.get('/orders', admin.listOrders);

// Moderasi Konten
router.get('/reports', admin.listReports);
router.patch('/reports/:id', admin.resolveReport);
router.get('/wishes', admin.listAllWishes);
router.patch('/wishes/:id/visibility', admin.setWishVisibility);
router.get('/invitations', admin.listInvitations);
router.post('/invitations/:id/takedown', admin.takedownInvitation);

export default router;
