/**
 * Sumber data panel admin.
 *
 * Semua baca/tulis admin kini lewat backend (MySQL) melalui `dataLayer`, yang
 * sudah memakai bentuk data frontend. Modul ini menjaga antarmuka `adminData`
 * yang dipakai AdminPage, ditambah `connect()` untuk penanda status backend.
 */

import { dataLayer } from './dataLayer';

/** Alamat API yang dipakai frontend (untuk keterangan di panel admin). */
export const API_URL = ((import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') || '/api');

/** 'api' = backend tersambung; 'lokal' = backend tidak terjangkau. */
export type AdminSource = 'api' | 'lokal';

export const adminData = {
  /** Cek backend dengan permintaan ringan; dipakai untuk penanda di header admin. */
  async connect(): Promise<AdminSource> {
    try {
      await dataLayer.getPlans();
      return 'api';
    } catch {
      return 'lokal';
    }
  },

  getTemplates: () => dataLayer.getTemplates(),
  getPlans: () => dataLayer.getPlans(),
  listUsers: () => dataLayer.listUsers(),
  listInvitations: () => dataLayer.adminListInvitations(),
  listOrders: () => dataLayer.adminListOrders(),
  listPromoCodes: () => dataLayer.listPromoCodes(),
  listModerationReports: () => dataLayer.listModerationReports(),
  /** Admin melihat semua ucapan, termasuk yang disembunyikan. */
  listWishes: (invitationId: string) => dataLayer.listWishes(invitationId, true),

  saveTemplate: (...args: Parameters<typeof dataLayer.saveTemplate>) => dataLayer.saveTemplate(...args),
  savePlan: (...args: Parameters<typeof dataLayer.savePlan>) => dataLayer.savePlan(...args),
  createPlan: (...args: Parameters<typeof dataLayer.createPlan>) => dataLayer.createPlan(...args),
  deletePlan: (...args: Parameters<typeof dataLayer.deletePlan>) => dataLayer.deletePlan(...args),
  getPaymentSettings: () => dataLayer.getPaymentSettings(),
  savePaymentSettings: (...args: Parameters<typeof dataLayer.savePaymentSettings>) => dataLayer.savePaymentSettings(...args),
  uploadImage: (dataUrl: string) => dataLayer.uploadImage(dataUrl),
  savePromoCode: (...args: Parameters<typeof dataLayer.savePromoCode>) => dataLayer.savePromoCode(...args),
  createPromoCode: (...args: Parameters<typeof dataLayer.createPromoCode>) => dataLayer.createPromoCode(...args),
  deletePromoCode: (...args: Parameters<typeof dataLayer.deletePromoCode>) => dataLayer.deletePromoCode(...args),
  updateUserStatus: (...args: Parameters<typeof dataLayer.updateUserStatus>) => dataLayer.updateUserStatus(...args),
  createResetLink: (userId: string) => dataLayer.adminCreateResetLink(userId),
  resetUserPassword: (userId: string, password: string) => dataLayer.adminResetUserPassword(userId, password),
  createUser: (...args: Parameters<typeof dataLayer.adminCreateUser>) => dataLayer.adminCreateUser(...args),
  updateUser: (...args: Parameters<typeof dataLayer.adminUpdateUser>) => dataLayer.adminUpdateUser(...args),
  deleteUser: (userId: string) => dataLayer.adminDeleteUser(userId),
  hideWish: (...args: Parameters<typeof dataLayer.hideWish>) => dataLayer.hideWish(...args),
  resolveModerationReport: (...args: Parameters<typeof dataLayer.resolveModerationReport>) =>
    dataLayer.resolveModerationReport(...args),
  takedownInvitation: (...args: Parameters<typeof dataLayer.takedownInvitation>) => dataLayer.takedownInvitation(...args),
  verifyOrder: (orderId: string, terima: boolean) => dataLayer.verifyOrder(orderId, terima),
};

