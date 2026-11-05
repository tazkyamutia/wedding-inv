import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Crown,
  Heart,
  Minus,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import { Plan } from '../types';
import {
  MOCK_PROMO_CODES,
  PRICING_COMPARISON_ROWS,
  PRICING_FAQ_ITEMS,
  PromoCodeItem,
} from '../data/marketingContent';
import { dataLayer } from '../lib/dataLayer';
import { formatRupiah } from '../lib/date';
import { useReducedMotion } from '../hooks/useReducedMotion';
import {
  Accordion,
  Button,
  Skeleton,
  useToast,
} from '../components/ui';
import { TiltCard3D } from '../components/three-d';

const PLAN_DETAILS: Record<
  string,
  {
    tagline: string;
    badge?: string;
    features: Array<{ text: string; highlight?: boolean; tag?: string }>;
    ctaText: string;
  }
> = {
  basic: {
    tagline: 'Akad & perayaan intim keluarga',
    features: [
      { text: 'Masa aktif undangan 3 bulan' },
      { text: 'Hingga 150 nama tamu personal' },
      { text: 'Formulir RSVP & ucapan doa' },
      { text: 'Amplop digital (1 rekening bank)' },
      { text: 'Galeri foto & peta Google Maps' },
      { text: 'Panduan kilat & CS WhatsApp' },
    ],
    ctaText: 'Pilih Basic',
  },
  premium: {
    tagline: 'Pilihan favorit calon pengantin',
    badge: 'Rekomendasi',
    features: [
      { text: 'Masa aktif undangan 1 tahun', highlight: true },
      { text: 'Tamu & sebar WhatsApp tanpa batas', highlight: true, tag: 'Favorit' },
      { text: 'RSVP interaktif & ekspor Excel' },
      { text: 'Amplop digital (multi-rekening & QRIS)' },
      { text: 'Galeri foto, video & Love Story' },
      { text: 'Musik latar piano akustik pilihan' },
    ],
    ctaText: 'Pilih Rekomendasi',
  },
  eksklusif: {
    tagline: 'Fitur VIP & buku tamu digital',
    badge: 'Mahakarya VIP',
    features: [
      { text: 'Masa aktif selamanya (arsip digital)', highlight: true },
      { text: 'Semua fitur paket Premium' },
      { text: 'Buku Tamu Digital & QR Check-in venue', highlight: true, tag: 'VIP Venue' },
      { text: 'Custom link / subdomain nama mempelai' },
      { text: 'Bebas watermark brand Undangin' },
      { text: 'Dukungan prioritas tim desainer' },
    ],
    ctaText: 'Pilih Eksklusif',
  },
};

function renderComparisonCell(val: string | boolean) {
  if (typeof val === 'boolean') {
    return val ? (
      <span className="inline-flex items-center gap-1.5 text-[#850F37] font-medium text-xs">
        <Check className="w-4 h-4 shrink-0 stroke-[2.5]" aria-hidden="true" />
        <span>Termasuk</span>
      </span>
    ) : (
      <span className="inline-flex items-center gap-1 text-stone-300">
        <Minus className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span className="sr-only">Tidak termasuk</span>
      </span>
    );
  }
  return <span className="font-medium text-[#300715]">{val}</span>;
}

export const PricingPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();
  const reducedMotion = useReducedMotion();

  const contextInvitationId = searchParams.get('invitationId');
  const contextSlug = searchParams.get('slug');

  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [showAllFeatures, setShowAllFeatures] = useState<boolean>(true);

  const [promoInput, setPromoInput] = useState<string>('');
  const [appliedPromo, setAppliedPromo] = useState<PromoCodeItem | null>(null);
  const [promoError, setPromoError] = useState<string | undefined>(undefined);

  useEffect(() => {
    dataLayer.getPlans().then((res) => {
      setPlans(res);
      setLoading(false);
    });
  }, []);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    setPromoError(undefined);
    const normalized = promoInput.trim().toUpperCase();
    if (!normalized) {
      setPromoError('Masukkan kode promo.');
      return;
    }

    const found = MOCK_PROMO_CODES[normalized];
    if (!found) {
      setAppliedPromo(null);
      setPromoError('Kode promo tidak valid. Coba kode: HEMAT10');
      return;
    }

    setAppliedPromo(found);
    showToast({
      judul: `Kode promo ${found.kode} aktif`,
      deskripsi: `${found.deskripsi} (-${found.diskonPersen}%)`,
      tipe: 'success',
    });
  };

  const handleRemovePromo = () => {
    setAppliedPromo(null);
    setPromoInput('');
    setPromoError(undefined);
  };

  const getDiscountedPrice = (basePrice: number): number => {
    if (!appliedPromo) return basePrice;
    return Math.round(basePrice * (1 - appliedPromo.diskonPersen / 100));
  };

  const handleChoosePlan = (planId: string) => {
    if (contextInvitationId) {
      navigate(`/app/undangan/${encodeURIComponent(contextInvitationId)}/editor?plan=${planId}`);
    } else {
      navigate(
        `/daftar?plan=${planId}${
          appliedPromo ? `&promo=${appliedPromo.kode}` : ''
        }`
      );
    }
  };

  const visibleComparisonRows = showAllFeatures
    ? PRICING_COMPARISON_ROWS
    : PRICING_COMPARISON_ROWS.filter((r) => r.utama);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-12 sm:space-y-16">
      {/* Context Invitation Banner (for direct publishing flow) */}
      {contextInvitationId && (
        <div className="rounded-2xl bg-[#FFF9E8] border border-[#F5D9E5] p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-2xs">
          <div className="space-y-0.5 text-center sm:text-left">
            <span className="text-[10px] uppercase tracking-wider font-semibold text-[#850F37] block">
              Publikasi Undangan
            </span>
            <p className="text-sm font-medium text-[#300715]">
              Pilih paket untuk mengaktifkan publikasi undangan{' '}
              <span className="font-mono text-[#850F37] font-semibold">
                {contextSlug || contextInvitationId}
              </span>
            </p>
          </div>
          <Link
            to={`/app/undangan/${encodeURIComponent(contextInvitationId)}/editor`}
            className="px-4 py-2 rounded-xl bg-white border border-[#F5D9E5] text-xs font-medium text-[#850F37] hover:bg-[#FFF5F0] inline-flex items-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Editor</span>
          </Link>
        </div>
      )}

      {/* ========================================================
          HERO HEADER & SLEEK PROMO CODE STRIP
         ======================================================== */}
      <div className="text-center max-w-2xl mx-auto space-y-3.5">
        <h1 className="font-['Cormorant_Garamond'] text-2xl sm:text-3xl lg:text-[2.25rem] font-semibold text-[#300715] tracking-tight leading-snug text-balance">
          Pilihan Paket yang Jelas &amp; Transparan
        </h1>
        <p className="text-xs sm:text-[13px] text-[#784453] leading-relaxed max-w-lg mx-auto font-normal">
          Sekali bayar tanpa langganan. 100% amplop digital langsung ke rekening pribadi tanpa potongan biaya perantara.
        </p>

        {/* Sleek Minimalist Promo Code Pill Bar */}
        <div className="pt-1 flex flex-col items-center gap-2">
          {!appliedPromo ? (
            <form
              onSubmit={handleApplyPromo}
              className="inline-flex items-center gap-2 p-1 rounded-2xl bg-white border border-[#F5D9E5] shadow-xs max-w-sm w-full transition-all focus-within:border-[#850F37]/60 focus-within:ring-2 focus-within:ring-[#850F37]/10"
            >
              <div className="flex items-center gap-2 pl-3 flex-1">
                <Tag className="w-3.5 h-3.5 text-[#850F37] shrink-0" aria-hidden="true" />
                <input
                  type="text"
                  placeholder="Kode promo (cth: HEMAT10)"
                  value={promoInput}
                  onChange={(e) => {
                    setPromoInput(e.target.value);
                    if (promoError) setPromoError(undefined);
                  }}
                  className="bg-transparent text-xs text-[#300715] placeholder:text-[#784453]/60 focus:outline-none w-full uppercase tracking-wider font-semibold"
                  aria-label="Masukkan kode promo"
                />
              </div>
              <button
                type="submit"
                className="px-3.5 py-1.5 rounded-xl bg-[#850F37] hover:bg-[#700C2E] text-white text-xs font-semibold shadow-2xs transition-colors cursor-pointer shrink-0 min-h-[34px]"
              >
                Terapkan
              </button>
            </form>
          ) : (
            <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-2xl bg-[#EBF7F0] border border-[#1E7145]/30 text-[#1E7145] text-xs font-medium shadow-2xs">
              <span className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Promo <strong>{appliedPromo.kode}</strong> aktif (-{appliedPromo.diskonPersen}%)</span>
              </span>
              <button
                type="button"
                onClick={handleRemovePromo}
                className="p-1 rounded-full hover:bg-black/5 text-[#784453] hover:text-[#300715] transition-colors cursor-pointer"
                title="Hapus promo"
                aria-label="Hapus promo"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {promoError && (
            <p className="text-[11px] text-rose-700 font-medium">
              {promoError}
            </p>
          )}

          {!appliedPromo && !promoError && (
            <button
              type="button"
              onClick={() => {
                setPromoInput('HEMAT10');
                setAppliedPromo(MOCK_PROMO_CODES['HEMAT10']);
                showToast({
                  judul: 'Kode promo HEMAT10 aktif',
                  deskripsi: 'Diskon 10% untuk seluruh paket.',
                  tipe: 'success',
                });
              }}
              className="text-[11px] text-[#784453] hover:text-[#850F37] transition-colors cursor-pointer"
            >
              Punya kupon? <span className="font-semibold text-[#850F37] underline">Gunakan contoh: HEMAT10</span>
            </button>
          )}
        </div>
      </div>

      {/* ========================================================
          PRICING CARDS: ATELIER EQUAL BASELINE & SPRING LIFT
         ======================================================== */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-4xl mx-auto pt-6">
          {Array.from({ length: 3 }).map((_, idx) => (
            <Skeleton key={idx} className="h-[480px] w-full rounded-2xl" />
          ))}
        </div>
      ) : (
        <div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 max-w-4xl mx-auto items-stretch pt-6 sm:pt-7">
            {plans.map((plan, idx) => {
              const details = PLAN_DETAILS[plan.id] || {
                tagline: plan.deskripsi,
                features: plan.fitur.slice(0, 6).map((f) => ({ text: f.nama })),
                ctaText: `Pilih ${plan.nama}`,
              };
              const isPremium = plan.populer || plan.id === 'premium';
              const isEksklusif = plan.id === 'eksklusif';
              const isSelected = selectedPlanId === plan.id;
              const finalPrice = getDiscountedPrice(plan.harga);
              const discountPercent = Math.round(
                ((plan.hargaCoret - finalPrice) / plan.hargaCoret) * 100
              );

              return (
                <div
                  key={plan.id}
                  className={`h-full transition-transform duration-300 ease-out ${
                    isSelected
                      ? '-translate-y-2.5 z-20'
                      : 'translate-y-0 z-0 hover:-translate-y-2.5 hover:z-20'
                  }`}
                  onClick={() =>
                    setSelectedPlanId((prev) => (prev === plan.id ? null : plan.id))
                  }
                >
                  <TiltCard3D maxTiltDeg={2} className="h-full">
                    <div className="relative h-full group pt-3 sm:pt-3.5 flex flex-col">
                      {/* Aura Ambient Glow 1: Basic (Petal) */}
                      {!isPremium && !isEksklusif && (
                        <motion.div
                          animate={
                            reducedMotion
                              ? {}
                              : { scale: [1, 1.15, 1], opacity: [0.25, 0.45, 0.25] }
                          }
                          transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                          className="absolute top-0 -right-6 w-24 h-24 rounded-full bg-[radial-gradient(circle,#FDBEC0_0%,transparent_70%)] pointer-events-none -z-10 group-hover:scale-130 transition-transform duration-700"
                          aria-hidden="true"
                        />
                      )}

                      {/* Aura Ambient Glow 2: Premium (Breathing Halo) */}
                      {isPremium && (
                        <motion.div
                          animate={
                            reducedMotion
                              ? {}
                              : {
                                  opacity: isSelected ? 0.95 : [0.65, 0.95, 0.65],
                                  scale: [0.995, 1.025, 0.995],
                                }
                          }
                          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                          className="absolute top-2 -inset-x-1 bottom-0 rounded-2xl bg-gradient-to-r from-[#850F37]/25 via-[#E7627D]/40 to-[#850F37]/25 blur-md pointer-events-none -z-10 group-hover:opacity-100 group-hover:blur-lg transition-all duration-500"
                          aria-hidden="true"
                        />
                      )}

                      {/* Top Floating Badge (without overflow clipping) */}
                      {details.badge && (
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 whitespace-nowrap z-30 pointer-events-none">
                          {isPremium ? (
                            <span
                              className={`relative inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[10.5px] font-bold tracking-wider uppercase transition-all duration-300 ${
                                isSelected
                                  ? 'bg-[#850F37] text-[#FFF9E8] shadow-lg shadow-[#850F37]/50 ring-2 ring-[#850F37]'
                                  : 'bg-[#850F37] text-[#FFF9E8] shadow-md shadow-[#850F37]/40 ring-2 ring-white group-hover:ring-[#850F37]/30'
                              }`}
                            >
                              <motion.div
                                animate={reducedMotion ? {} : { rotate: [0, 360] }}
                                transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
                                className="shrink-0"
                              >
                                <Sparkles className="w-3.5 h-3.5 text-[#FDBEC0]" />
                              </motion.div>
                              <span>{details.badge}</span>
                            </span>
                          ) : (
                            <span
                              className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[10.5px] font-bold tracking-wider uppercase transition-all duration-300 ${
                                isSelected
                                  ? 'bg-gradient-to-r from-[#FFF9E8] via-[#FFF3D6] to-[#FFF9E8] text-[#8C6D23] border border-[#C9A66B] shadow-md ring-2 ring-[#C9A66B]/50'
                                  : 'bg-gradient-to-r from-[#FFF9E8] via-[#FFF3D6] to-[#FFF9E8] text-[#8C6D23] border border-[#E8D5A3] shadow-sm ring-2 ring-white group-hover:ring-[#C9A66B]/30'
                              }`}
                            >
                              <motion.div
                                animate={
                                  reducedMotion
                                    ? {}
                                    : { y: [0, -2, 0], rotate: [0, -3, 3, 0] }
                                }
                                transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                                className="shrink-0"
                              >
                                <Crown className="w-3.5 h-3.5 text-[#C9A66B]" />
                              </motion.div>
                              <span>{details.badge}</span>
                            </span>
                          )}
                        </div>
                      )}

                      {/* Card Content Shell */}
                      <div
                        className={`relative rounded-2xl p-5 sm:p-5.5 flex flex-col justify-between transition-all duration-300 h-full flex-1 cursor-pointer ${
                          isSelected
                            ? isPremium
                              ? 'bg-gradient-to-b from-[#FFF7F9] via-[#FFFFFF] to-[#FFF9FB] border-2 border-[#850F37] shadow-xl shadow-[#850F37]/25 ring-2 ring-[#850F37]/25'
                              : isEksklusif
                              ? 'bg-gradient-to-b from-[#FFFDF9] via-[#FFFFFF] to-[#FFFDF9] border-2 border-[#C9A66B] shadow-xl shadow-[#C9A66B]/25 ring-2 ring-[#C9A66B]/25'
                              : 'bg-[#FFFFFF] border-2 border-[#850F37] shadow-xl shadow-[#850F37]/15 ring-2 ring-[#850F37]/20'
                            : isPremium
                            ? 'bg-gradient-to-b from-[#FFF7F9] via-[#FFFFFF] to-[#FFF9FB] border-2 border-[#850F37]/85 shadow-sm shadow-[#850F37]/10 ring-1 ring-[#850F37]/15 group-hover:shadow-xl group-hover:shadow-[#850F37]/20 group-hover:border-[#850F37]'
                            : isEksklusif
                            ? 'bg-gradient-to-b from-[#FFFDF9] via-[#FFFFFF] to-[#FFFDF9] border border-[#E5CF9F]/90 shadow-2xs group-hover:shadow-xl group-hover:shadow-[#C9A66B]/20 group-hover:border-[#C9A66B]'
                            : 'bg-[#FFFFFF] border border-[#F5D9E5]/80 shadow-2xs group-hover:shadow-lg group-hover:shadow-black/8 group-hover:border-[#850F37]/40'
                        }`}
                      >
                        {/* Liquid Gold Foil Reflection Sheen for Eksklusif */}
                        {isEksklusif && (
                          <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none z-10">
                            <motion.div
                              animate={reducedMotion ? {} : { x: ['-120%', '280%'] }}
                              transition={{
                                duration: 4.5,
                                repeat: Infinity,
                                repeatDelay: 3.5,
                                ease: 'easeInOut',
                              }}
                              className="w-1/2 h-full -skew-x-20 bg-gradient-to-r from-transparent via-[#E8D5A3]/30 to-transparent pointer-events-none"
                              aria-hidden="true"
                            />
                          </div>
                        )}

                        <div>
                          {/* Plan Title & Optional Icon */}
                          <div className="flex items-center justify-between mb-1">
                            <div className="flex items-center gap-1.5">
                              <h3 className="font-['Cormorant_Garamond'] text-xl sm:text-[1.35rem] font-bold text-[#300715] tracking-tight">
                                {plan.nama}
                              </h3>
                              {!isPremium && !isEksklusif && (
                                <motion.span
                                  animate={reducedMotion ? {} : { scale: [1, 1.15, 1] }}
                                  transition={{
                                    duration: 2.5,
                                    repeat: Infinity,
                                    ease: 'easeInOut',
                                  }}
                                  className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-[#FFF9E8] border border-[#F5D9E5] text-[#850F37]"
                                  title="Momen Intim"
                                >
                                  <Heart className="w-2.5 h-2.5 fill-[#FDBEC0] text-[#850F37]" />
                                </motion.span>
                              )}
                            </div>
                          </div>

                          {/* Tagline */}
                          <p className="text-[11.5px] text-[#784453] mb-3 leading-relaxed">
                            {details.tagline}
                          </p>

                          {/* Price Block */}
                          <div className="pb-3 mb-3.5 border-b border-[#F5D9E5]/70">
                            <div className="flex items-baseline gap-1.5">
                              <span
                                className={`font-['Cormorant_Garamond'] text-2xl sm:text-[1.85rem] font-bold text-[#850F37] tracking-tight tabular-nums transition-transform duration-300 origin-left inline-block ${
                                  isPremium ? 'group-hover:scale-103' : ''
                                }`}
                              >
                                {formatRupiah(finalPrice)}
                              </span>
                              <span className="text-[11px] text-[#784453] font-normal">
                                / {plan.batas.masaAktif}
                              </span>
                            </div>

                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-[11px] text-[#784453]/60 line-through tabular-nums">
                                {formatRupiah(plan.hargaCoret)}
                              </span>
                              <span
                                className={`text-[9.5px] font-semibold px-1.5 py-0.5 rounded transition-transform group-hover:scale-105 duration-200 ${
                                  isPremium
                                    ? 'bg-[#F5D9E5] text-[#850F37]'
                                    : isEksklusif
                                    ? 'bg-[#FFF9E8] text-[#8C6D23] border border-[#E8D5A3]/60'
                                    : 'bg-[#FFF9E8] text-[#784453] border border-[#F5D9E5]'
                                }`}
                              >
                                {appliedPromo
                                  ? `Hemat ${discountPercent}% (Promo)`
                                  : `Hemat ${discountPercent}%`}
                              </span>
                            </div>
                          </div>

                          {/* Features Checklist (Exactly 6 rows for uniform height) */}
                          <ul className="space-y-2 mb-4">
                            {details.features.map((feature, fIdx) => (
                              <li
                                key={fIdx}
                                className="flex items-start gap-2 text-xs group/item transition-colors"
                              >
                                <div
                                  className={`w-3.5 h-3.5 rounded-full flex items-center justify-center shrink-0 mt-0.5 transition-transform duration-200 group-hover/item:scale-115 ${
                                    feature.highlight
                                      ? isEksklusif
                                        ? 'bg-[#8C6D23] text-[#FFF9E8]'
                                        : 'bg-[#850F37] text-[#FFF9E8]'
                                      : isEksklusif
                                      ? 'bg-[#FFF9E8] border border-[#E8D5A3] text-[#8C6D23]'
                                      : 'bg-[#FFF9E8] border border-[#F5D9E5] text-[#850F37]'
                                  }`}
                                >
                                  <Check className="w-2.5 h-2.5 stroke-[2.5]" />
                                </div>
                                <div className="flex-1 flex items-center justify-between gap-1 leading-snug">
                                  <span
                                    className={`text-[11.5px] transition-colors ${
                                      feature.highlight
                                        ? 'font-semibold text-[#300715]'
                                        : 'text-[#4A1525] group-hover/item:text-[#850F37]'
                                    }`}
                                  >
                                    {feature.text}
                                  </span>
                                  {feature.tag && (
                                    <span
                                      className={`text-[8.5px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider shrink-0 ${
                                        isPremium
                                          ? 'bg-[#F5D9E5] text-[#850F37]'
                                          : 'bg-[#FFF3D6] text-[#8C6D23] border border-[#E8D5A3]'
                                      }`}
                                    >
                                      {feature.tag}
                                    </span>
                                  )}
                                </div>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* CTA Action Button */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleChoosePlan(plan.id);
                          }}
                          className={`relative overflow-hidden group/btn w-full py-2.5 px-3.5 rounded-xl text-center text-xs font-semibold transition-all duration-300 flex items-center justify-center gap-1.5 min-h-[40px] cursor-pointer hover:scale-[1.02] active:scale-[0.98] ${
                            isPremium
                              ? 'bg-[#850F37] hover:bg-[#700C2E] text-[#FFF9E8] shadow-sm shadow-[#850F37]/35 hover:shadow-lg hover:shadow-[#850F37]/40 ring-1 ring-[#850F37]/20'
                              : isEksklusif
                              ? 'bg-gradient-to-r from-[#300715] via-[#4A0A1F] to-[#300715] hover:from-[#5E0824] hover:to-[#850F37] text-[#FFF9E8] shadow-2xs hover:shadow-sm'
                              : 'bg-[#FFF9E8] hover:bg-[#850F37] text-[#850F37] hover:text-[#FFF9E8] border border-[#F5D9E5] hover:border-[#850F37] shadow-2xs'
                          }`}
                        >
                          <span className="relative z-10">{details.ctaText}</span>
                          <ArrowRight className="w-3.5 h-3.5 relative z-10 group-hover/btn:translate-x-1.5 transition-transform duration-300" />
                          {/* Shimmer sweep effect */}
                          <div
                            className="absolute inset-0 -translate-x-full group-hover/btn:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/25 to-transparent pointer-events-none"
                            aria-hidden="true"
                          />
                        </button>
                      </div>
                    </div>
                  </TiltCard3D>
                </div>
              );
            })}
          </div>

          {/* Reassurance Micro-Strip */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-[#784453]">
            <div className="flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-[#1E7145] stroke-[2.5]" />
              <span className="font-medium text-[#300715]">Sekali Bayar Selamanya</span>
            </div>
            <span className="text-[#F5D9E5] hidden sm:inline">•</span>
            <div className="flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-[#1E7145] stroke-[2.5]" />
              <span className="font-medium text-[#300715]">0% Potongan Hadiah Tamu</span>
            </div>
            <span className="text-[#F5D9E5] hidden sm:inline">•</span>
            <div className="flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-[#1E7145] stroke-[2.5]" />
              <span className="font-medium text-[#300715]">Aktivasi Instan &amp; Garansi Bantuan</span>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          FEATURE COMPARISON TABLE
         ======================================================== */}
      <section className="space-y-6 pt-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-['Cormorant_Garamond'] text-xl sm:text-2xl font-semibold text-[#300715] tracking-tight">
              Perbandingan Detail Antar Paket
            </h2>
            <p className="text-xs sm:text-[13px] text-[#784453] mt-0.5 leading-relaxed">
              Rincian kuota tamu, akses tema, sampul 3D, hingga fasilitas ekspor data.
            </p>
          </div>

          {/* Clean Segmented Filter Pill */}
          <div className="flex items-center p-1 rounded-xl bg-white border border-[#F5D9E5] shadow-xs self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setShowAllFeatures(false)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                !showAllFeatures
                  ? 'bg-[#850F37] text-[#FFF9E8] shadow-xs'
                  : 'text-[#784453] hover:text-[#850F37]'
              }`}
            >
              Fitur Utama
            </button>
            <button
              type="button"
              onClick={() => setShowAllFeatures(true)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                showAllFeatures
                  ? 'bg-[#850F37] text-[#FFF9E8] shadow-xs'
                  : 'text-[#784453] hover:text-[#850F37]'
              }`}
            >
              Semua Fitur ({PRICING_COMPARISON_ROWS.length})
            </button>
          </div>
        </div>

        {/* Desktop Comparison Table */}
        <div className="hidden md:block rounded-2xl bg-white border border-[#F5D9E5] overflow-hidden shadow-xs">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#F5D9E5] bg-[#FFF9E8]/70 text-xs sm:text-sm">
                <th className="py-3.5 px-6 font-semibold text-[#300715] w-2/5">Fitur &amp; Fasilitas</th>
                <th className="py-3.5 px-6 font-semibold text-[#300715]">Basic</th>
                <th className="py-3.5 px-6 font-semibold text-[#850F37] bg-[#FFF5F0]/60">Premium (Rekomendasi)</th>
                <th className="py-3.5 px-6 font-semibold text-[#300715]">Eksklusif</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F5D9E5] text-xs sm:text-sm">
              {visibleComparisonRows.map((row) => (
                <tr key={row.id} className="hover:bg-[#FFFDF9] transition-colors">
                  <td className="py-3.5 px-6">
                    <p className="font-medium text-[#300715]">{row.fitur}</p>
                    {row.keterangan && (
                      <p className="text-[11px] text-[#784453] mt-0.5 leading-snug">{row.keterangan}</p>
                    )}
                  </td>
                  <td className="py-3.5 px-6 tabular-nums">{renderComparisonCell(row.basic)}</td>
                  <td className="py-3.5 px-6 tabular-nums bg-[#FFF5F0]/60">
                    {renderComparisonCell(row.premium)}
                  </td>
                  <td className="py-3.5 px-6 tabular-nums">{renderComparisonCell(row.eksklusif)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Stacked Comparison Cards */}
        <div className="md:hidden space-y-3">
          {visibleComparisonRows.map((row) => (
            <TiltCard3D key={row.id} maxTiltDeg={3}>
              <div className="rounded-2xl bg-white border border-[#F5D9E5] p-4 space-y-2.5 shadow-2xs">
                <div>
                  <h3 className="font-sans text-xs sm:text-sm font-semibold text-[#300715]">{row.fitur}</h3>
                  {row.keterangan && (
                    <p className="text-[11px] text-[#784453] mt-0.5 leading-snug">{row.keterangan}</p>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#F5D9E5] text-xs">
                  <div>
                    <span className="text-[#784453] block text-[10px] mb-1">Basic</span>
                    {renderComparisonCell(row.basic)}
                  </div>
                  <div>
                    <span className="text-[#850F37] font-semibold block text-[10px] mb-1">Premium</span>
                    {renderComparisonCell(row.premium)}
                  </div>
                  <div>
                    <span className="text-[#784453] block text-[10px] mb-1">Eksklusif</span>
                    {renderComparisonCell(row.eksklusif)}
                  </div>
                </div>
              </div>
            </TiltCard3D>
          ))}
        </div>
      </section>

      {/* ========================================================
          FAQ HARGA
         ======================================================== */}
      <section className="max-w-3xl mx-auto space-y-6 pt-4">
        <div className="text-center space-y-1">
          <h2 className="font-['Cormorant_Garamond'] text-xl sm:text-2xl font-semibold text-[#300715] tracking-tight">
            Pertanyaan Seputar Harga &amp; Pembayaran
          </h2>
          <p className="text-xs sm:text-[13px] text-[#784453] leading-relaxed">
            Penjelasan transparan mengenai masa aktif, upgrade paket, dan kode promo.
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-[#F5D9E5] p-3 sm:p-5 shadow-xs">
          <Accordion items={PRICING_FAQ_ITEMS} defaultOpenId="pfaq-1" />
        </div>
      </section>
    </div>
  );
};
