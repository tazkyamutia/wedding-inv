import { HttpError } from './http.js';
import { db } from './store.js';
import type { Invitation, Order, Plan, PlanTier } from './types.js';

/**
 * Hak pakai undangan berdasarkan paket yang sudah dibayar. Satu tempat untuk
 * aturan tingkat paket, kuota tamu, dan masa aktif agar tidak hanya dijaga di
 * tampilan (yang bisa dilewati dengan memanggil API langsung).
 */

const TIER_RANK: Record<PlanTier, number> = { basic: 0, premium: 1, eksklusif: 2 };

export const isPlanTier = (value: unknown): value is PlanTier =>
  typeof value === 'string' && value in TIER_RANK;

export const tierRank = (tier: PlanTier | undefined): number => (tier ? TIER_RANK[tier] ?? 0 : 0);

/** Paket minimal yang dibutuhkan template undangan ini. */
export function requiredTier(templateId: string): PlanTier {
  return db.templates.get(templateId)?.paketMinimal || 'basic';
}

/** Ubah "3 Bulan", "1 Tahun", "30 Hari" menjadi jumlah hari; null = tanpa batas waktu. */
export function parseMasaAktif(masaAktif: string | undefined): number | null {
  const m = String(masaAktif || '').match(/(\d+)\s*(hari|minggu|bulan|tahun)/i);
  if (!m) return null;
  const n = Number(m[1]);
  const unit = m[2].toLowerCase();
  if (unit === 'hari') return n;
  if (unit === 'minggu') return n * 7;
  if (unit === 'bulan') return n * 30;
  return n * 365;
}

export interface ActivePlan {
  order: Order;
  plan: Plan;
  /** ISO; undefined bila paket tidak punya batas waktu. */
  berlakuSampai?: string;
}

function planEndDate(order: Order, plan: Plan): string | undefined {
  const days = parseMasaAktif(plan.batas.masaAktif);
  if (days === null) return undefined;
  const start = Date.parse(order.dibayarPada || order.waktu);
  if (Number.isNaN(start)) return undefined;
  return new Date(start + days * 864e5).toISOString();
}

/** Paket lunas dengan tingkat tertinggi untuk undangan ini (yang terbaru bila setara). */
export function activePlan(invitationId: string): ActivePlan | undefined {
  let best: ActivePlan | undefined;
  for (const order of db.orders.where('invitationId', invitationId)) {
    if (order.status !== 'lunas') continue;
    const plan = db.plans.get(order.planId);
    if (!plan) continue;
    const candidate: ActivePlan = { order, plan, berlakuSampai: planEndDate(order, plan) };
    if (
      !best ||
      tierRank(plan.id) > tierRank(best.plan.id) ||
      (plan.id === best.plan.id && (order.dibayarPada || '') > (best.order.dibayarPada || ''))
    ) {
      best = candidate;
    }
  }
  return best;
}

/** Tolak paket yang lebih rendah dari kebutuhan template. */
export function assertPlanFitsTemplate(planId: PlanTier, templateId: string): void {
  const needed = requiredTier(templateId);
  if (tierRank(planId) < tierRank(needed)) {
    const nama = db.plans.get(needed)?.nama || needed;
    throw new HttpError(400, `Template ini membutuhkan paket minimal ${nama}.`);
  }
}

/** Syarat menerbitkan: ada paket lunas yang setara/lebih tinggi dari template dan belum habis. */
export function assertCanPublish(inv: Invitation, templateId: string): void {
  const active = activePlan(inv.id);
  if (!active) {
    throw new HttpError(402, 'Selesaikan pembayaran paket terlebih dahulu untuk menerbitkan undangan ini.');
  }
  const needed = requiredTier(templateId);
  if (tierRank(active.plan.id) < tierRank(needed)) {
    const nama = db.plans.get(needed)?.nama || needed;
    throw new HttpError(
      402,
      `Template ini membutuhkan paket ${nama}, sedangkan paket Anda ${active.plan.nama}. Tingkatkan paket untuk menerbitkan.`
    );
  }
  if (active.berlakuSampai && Date.parse(active.berlakuSampai) < Date.now()) {
    throw new HttpError(402, 'Masa aktif paket undangan ini sudah berakhir. Perpanjang paket untuk menerbitkan lagi.');
  }
}

/** Undangan terbit yang masa aktif paketnya sudah lewat tidak lagi disajikan ke tamu. */
export function isPlanExpired(inv: Invitation): boolean {
  const active = activePlan(inv.id);
  return Boolean(active?.berlakuSampai && Date.parse(active.berlakuSampai) < Date.now());
}

/**
 * Kuota tamu: dari paket lunas; sebelum membayar, kuota mengikuti paket minimal
 * template agar pasangan bisa menyiapkan daftar tamu lebih dulu.
 */
export function guestQuota(inv: Invitation): { batas: number | null; namaPaket: string } {
  const plan = activePlan(inv.id)?.plan || db.plans.get(requiredTier(inv.templateId));
  if (!plan) return { batas: null, namaPaket: '' };
  const batas = typeof plan.batas.tamu === 'number' ? plan.batas.tamu : null;
  return { batas, namaPaket: plan.nama };
}

export function assertGuestQuota(inv: Invitation, tambahan: number): void {
  const { batas, namaPaket } = guestQuota(inv);
  if (batas === null) return;
  const sekarang = db.guests.where('invitationId', inv.id).length;
  if (sekarang + tambahan > batas) {
    const sisa = Math.max(0, batas - sekarang);
    throw new HttpError(
      403,
      `Paket ${namaPaket} maksimal ${batas} tamu. Sisa kuota ${sisa} tamu. Tingkatkan paket untuk menambah tamu.`
    );
  }
}
