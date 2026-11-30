import { db } from './store.js';
import type { PaymentSettings } from './types.js';

const PAYMENT_KEY = 'pembayaran';

const DEFAULT_PAYMENT: PaymentSettings = {
  metode: 'manual',
  qris: { aktif: false, gambarUrl: '', namaMerchant: '', catatan: '' },
};

/** Pengaturan pembayaran tersimpan, dilengkapi nilai bawaan untuk kolom yang belum ada. */
export async function getPaymentSettings(): Promise<PaymentSettings> {
  const row = await db.settings.get(PAYMENT_KEY);
  const saved = (row?.nilai || {}) as Partial<PaymentSettings>;
  return {
    metode: 'manual',
    qris: { ...DEFAULT_PAYMENT.qris, ...(saved.qris || {}) },
    diperbaruiPada: row?.diperbaruiPada,
  };
}

export async function savePaymentSettings(value: PaymentSettings): Promise<PaymentSettings> {
  const diperbaruiPada = new Date().toISOString();
  const nilai: PaymentSettings = { metode: 'manual', qris: value.qris };
  await db.settings.put({ id: PAYMENT_KEY, nilai, diperbaruiPada });
  return { ...nilai, diperbaruiPada };
}
