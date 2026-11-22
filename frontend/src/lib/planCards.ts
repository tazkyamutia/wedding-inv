import { Plan } from '../types';
import type { PricingPackage } from '../legacy/data/packages';

/**
 * Teks pemasaran kartu paket. Hanya gaya bahasa (tagline, label tombol) yang
 * ditulis di sini; harga, masa aktif, batas, dan daftar fitur selalu dibaca dari
 * data paket di server agar halaman harga, beranda, checkout, dan aturan yang
 * ditegakkan backend tidak pernah saling bertentangan.
 */
const PRESENTATION: Record<string, { tagline: string; badge?: string; ctaText: string }> = {
  basic: { tagline: 'Akad & perayaan intim keluarga', ctaText: 'Pilih Basic' },
  premium: { tagline: 'Pilihan favorit calon pengantin', badge: 'Rekomendasi', ctaText: 'Pilih Rekomendasi' },
  eksklusif: { tagline: 'Semua tema & sampul 3D penuh', badge: 'Mahakarya VIP', ctaText: 'Pilih Eksklusif' },
};

export interface PlanCardFeature {
  text: string;
  highlight?: boolean;
  tag?: string;
}

export function planPresentation(plan: Plan) {
  return PRESENTATION[plan.id] || { tagline: plan.deskripsi || '', ctaText: `Pilih ${plan.nama}` };
}

/** Masa aktif + fitur yang termasuk (maks. 6 baris), langsung dari data paket. */
export function planCardFeatures(plan: Plan, max = 6): PlanCardFeature[] {
  return [
    { text: `Masa aktif undangan ${plan.batas.masaAktif.toLowerCase()}`, highlight: true },
    ...plan.fitur.filter((f) => f.termasuk).map((f) => ({ text: f.nama })),
  ].slice(0, max);
}

/** Bentuk data kartu harga lama (beranda) dari paket server. */
export function planToPricingPackage(plan: Plan): PricingPackage {
  const p = planPresentation(plan);
  return {
    id: plan.id,
    name: plan.nama,
    tagline: p.tagline,
    price: plan.harga,
    originalPrice: plan.hargaCoret,
    period: 'sekali bayar',
    isPopular: Boolean(plan.populer),
    badge: p.badge,
    features: planCardFeatures(plan).map((f) => ({ ...f, included: true })),
    ctaText: p.ctaText,
  };
}
