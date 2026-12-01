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

/** Tingkat akses paket; paket lama tanpa kolom tingkat memakai id-nya. */
export const planTier = (plan: Pick<Plan, 'id' | 'tingkat'>): PlanTier =>
  isPlanTier(plan.tingkat) ? plan.tingkat : isPlanTier(plan.id) ? plan.id : 'basic';

/** Paket untuk satu tingkat: utamakan yang tampil dan termurah. */
export async function planForTier(tier: PlanTier): Promise<Plan | undefined> {
  const list = (await db.plans.all()).filter((p) => planTier(p) === tier);
  list.sort((a, b) => Number(a.aktif === false) - Number(b.aktif === false) || a.harga - b.harga);
  return list[0];
}

const tierName = async (tier: PlanTier) => (await planForTier(tier))?.nama || tier;

/** Paket minimal yang dibutuhkan template undangan ini. */
export async function requiredTier(templateId: string): Promise<PlanTier> {
  return (await db.templates.get(templateId))?.paketMinimal || 'basic';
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

const isExpired = (active: ActivePlan) => Boolean(active.berlakuSampai && Date.parse(active.berlakuSampai) < Date.now());

/**
 * Paket lunas tertinggi untuk undangan ini — hanya bila paket itu adalah paket aktif
 * akun (lihat accountActivePlans). Paket lunas lain yang masih berlaku (data dari
 * sebelum aturan satu paket aktif) dianggap tidak aktif, jadi tidak memberi hak terbit.
 */
export async function activePlan(invitationId: string): Promise<ActivePlan | undefined> {
  const best = await bestPaidPlan(invitationId);
  if (!best || isExpired(best)) return best;
  const primary = (await accountActivePlans(best.order.userId))[0];
  return primary && primary.order.invitationId !== invitationId ? undefined : best;
}

/** Paket lunas dengan tingkat tertinggi untuk undangan ini (yang terbaru bila setara). */
async function bestPaidPlan(invitationId: string): Promise<ActivePlan | undefined> {
  let best: ActivePlan | undefined;
  for (const order of await db.orders.where('invitationId', invitationId)) {
    if (order.status !== 'lunas') continue;
    const plan = await db.plans.get(order.planId);
    if (!plan) continue;
    const candidate: ActivePlan = { order, plan, berlakuSampai: planEndDate(order, plan) };
    if (
      !best ||
      tierRank(planTier(plan)) > tierRank(planTier(best.plan)) ||
      (planTier(plan) === planTier(best.plan) && (order.dibayarPada || '') > (best.order.dibayarPada || ''))
    ) {
      best = candidate;
    }
  }
  return best;
}

const formatTanggal = (iso: string) =>
  new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

/**
 * Paket aktif sebuah akun: pesanan lunas yang masa aktifnya belum habis dan
 * undangannya masih ada. Aturan bisnis: satu akun hanya boleh punya SATU paket
 * aktif. Bila (data lama) ada lebih dari satu, yang pertama — tingkat tertinggi,
 * lalu yang terbaru dibayar — adalah paket aktif akun; sisanya dianggap tidak aktif.
 */
export async function accountActivePlans(userId: string, exceptOrderId?: string): Promise<ActivePlan[]> {
  const result: ActivePlan[] = [];
  for (const order of await db.orders.where('userId', userId)) {
    if (order.status !== 'lunas' || order.id === exceptOrderId) continue;
    const plan = await db.plans.get(order.planId);
    if (!plan || !(await db.invitations.get(order.invitationId))) continue;
    const active: ActivePlan = { order, plan, berlakuSampai: planEndDate(order, plan) };
    if (!isExpired(active)) result.push(active);
  }
  return result.sort(
    (a, b) =>
      tierRank(planTier(b.plan)) - tierRank(planTier(a.plan)) ||
      (b.order.dibayarPada || b.order.waktu).localeCompare(a.order.dibayarPada || a.order.waktu)
  );
}

/**
 * Tolak pesanan yang akan membuat akun punya lebih dari satu paket aktif.
 * Yang masih boleh: meningkatkan paket undangan yang sama ke tingkat lebih tinggi,
 * atau membeli lagi setelah masa aktif paket sebelumnya habis.
 */
export async function assertSingleActivePlan(
  userId: string,
  invitationId: string,
  plan: Plan,
  exceptOrderId?: string
): Promise<void> {
  const active = (await accountActivePlans(userId, exceptOrderId))[0];
  if (active) {
    const sampai = active.berlakuSampai ? ` (berlaku sampai ${formatTanggal(active.berlakuSampai)})` : '';
    if (active.order.invitationId !== invitationId) {
      const untuk = active.order.judulUndangan ? ` untuk undangan ${active.order.judulUndangan}` : '';
      throw new HttpError(
        409,
        `Satu akun hanya bisa memiliki satu paket aktif. Paket ${active.plan.nama}${untuk} masih aktif${sampai}.`
      );
    }
    if (tierRank(planTier(plan)) <= tierRank(planTier(active.plan))) {
      throw new HttpError(
        409,
        `Undangan ini sudah memakai paket ${active.plan.nama} yang masih aktif${sampai}. Pilih paket yang lebih tinggi untuk meningkatkan.`
      );
    }
  }
}

/** Tolak paket yang lebih rendah dari kebutuhan template. */
export async function assertPlanFitsTemplate(plan: Plan, templateId: string): Promise<void> {
  const needed = await requiredTier(templateId);
  if (tierRank(planTier(plan)) < tierRank(needed)) {
    const nama = await tierName(needed);
    throw new HttpError(400, `Template ini membutuhkan paket minimal ${nama}.`);
  }
}

/** Syarat menerbitkan: ada paket lunas yang setara/lebih tinggi dari template dan belum habis. */
export async function assertCanPublish(inv: Invitation, templateId: string): Promise<void> {
  const active = await activePlan(inv.id);
  if (!active) {
    if (await bestPaidPlan(inv.id)) {
      throw new HttpError(
        402,
        'Paket undangan ini tidak aktif karena akun Anda sudah memakai paket aktif di undangan lain. Satu akun hanya bisa memiliki satu paket aktif.'
      );
    }
    throw new HttpError(402, 'Selesaikan pembayaran paket terlebih dahulu untuk menerbitkan undangan ini.');
  }
  const needed = await requiredTier(templateId);
  if (tierRank(planTier(active.plan)) < tierRank(needed)) {
    const nama = await tierName(needed);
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
export async function isPlanExpired(inv: Invitation): Promise<boolean> {
  const active = await activePlan(inv.id);
  return Boolean(active?.berlakuSampai && Date.parse(active.berlakuSampai) < Date.now());
}

/**
 * Kuota tamu: dari paket lunas; sebelum membayar, kuota mengikuti paket minimal
 * template agar pasangan bisa menyiapkan daftar tamu lebih dulu.
 */
export async function guestQuota(inv: Invitation): Promise<{ batas: number | null; namaPaket: string }> {
  const plan = (await activePlan(inv.id))?.plan || (await planForTier(await requiredTier(inv.templateId)));
  if (!plan) return { batas: null, namaPaket: '' };
  const batas = typeof plan.batas.tamu === 'number' ? plan.batas.tamu : null;
  return { batas, namaPaket: plan.nama };
}

export async function assertGuestQuota(inv: Invitation, tambahan: number): Promise<void> {
  const { batas, namaPaket } = await guestQuota(inv);
  if (batas === null) return;
  const sekarang = (await db.guests.where('invitationId', inv.id)).length;
  if (sekarang + tambahan > batas) {
    const sisa = Math.max(0, batas - sekarang);
    throw new HttpError(
      403,
      `Paket ${namaPaket} maksimal ${batas} tamu. Sisa kuota ${sisa} tamu. Tingkatkan paket untuk menambah tamu.`
    );
  }
}
