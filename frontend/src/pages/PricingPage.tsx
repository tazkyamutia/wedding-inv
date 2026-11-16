import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Minus,
  Tag,
  X,
} from 'lucide-react';
import { Plan } from '../types';
import {
  MOCK_PROMO_CODES,
  PRICING_COMPARISON_ROWS,
  PRICING_FAQ_ITEMS,
  PromoCodeItem,
} from '../data/marketingContent';
import { dataLayer } from '../lib/dataLayer';
import { formatRupiah } from '../lib/date';
import {
  Accordion,
  Button,
  Skeleton,
  useToast,
} from '../components/ui';
import { Ornament } from '../legacy/components/Reveal';
import { PlanCardView } from '../legacy/components/PricingCard';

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
      <span className="inline-flex items-center gap-1.5 text-[#3B2418] font-medium text-xs">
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
  return <span className="font-medium text-[#2B1A11]">{val}</span>;
}

export const PricingPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();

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

  const handleChoosePlan = async (planId: string) => {
    if (contextInvitationId) {
      navigate(`/app/undangan/${encodeURIComponent(contextInvitationId)}/editor?plan=${planId}`);
      return;
    }

    const user = dataLayer.getSessionSync();
    if (user) {
      // Sudah masuk: jangan arahkan ke pendaftaran lagi.
      // Punya undangan → langsung checkout; belum → pilih desain dulu.
      const plan = plans.find((p) => p.id === planId);
      const [latest] = await dataLayer.listInvitations(user.id);
      if (!plan || !latest) {
        navigate(`/template?paket=${planId}`);
        return;
      }
      const order = await dataLayer.createOrder({
        userId: user.id,
        invitationId: latest.id,
        planId: plan.id,
        jumlah: getDiscountedPrice(plan.harga),
        metode: 'QRIS',
      });
      navigate(`/app/checkout/${order.id}`);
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16 sm:space-y-24">
      {/* Context Invitation Banner (for direct publishing flow) */}
      {contextInvitationId && (
        <div className="rounded-2xl bg-[#FCF6EE] border border-[#EBE0D3] p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-2xs">
          <div className="space-y-0.5 text-center sm:text-left">
            <span className="text-[11px] sm:text-[10px] uppercase tracking-wider font-medium text-[#C4652A] block">
              Publikasi Undangan
            </span>
            <p className="text-sm font-medium text-[#2B1A11]">
              Pilih paket untuk mengaktifkan publikasi undangan{' '}
              <span className="font-mono text-[#3B2418] font-medium">
                {contextSlug || contextInvitationId}
              </span>
            </p>
          </div>
          <Link
            to={`/app/undangan/${encodeURIComponent(contextInvitationId)}/editor`}
            className="px-4 py-2 rounded-xl bg-white border border-[#EBE0D3] text-xs font-medium text-[#3B2418] hover:bg-[#FCEBDD] inline-flex items-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Editor</span>
          </Link>
        </div>
      )}

      {/* ========================================================
          HERO HEADER & SLEEK PROMO CODE STRIP
         ======================================================== */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <Ornament />
        <h1 className="type-elegant text-[#2B1A11] text-balance">Paket &amp; Biaya</h1>
        <p className="type-lead text-[#7A6455]">Sekali bayar, tanpa langganan.</p>

        {/* Sleek Minimalist Promo Code Pill Bar */}
        <div className="pt-4 flex flex-col items-center gap-2">
          {!appliedPromo ? (
            <form
              onSubmit={handleApplyPromo}
              className="inline-flex items-center gap-2 p-1 rounded-full bg-white border border-[#EBE0D3] max-w-xs w-full transition-all focus-within:border-[#3B2418]/60 focus-within:ring-2 focus-within:ring-[#3B2418]/10"
            >
              <div className="flex items-center gap-2 pl-3 flex-1">
                <Tag className="w-3.5 h-3.5 text-[#3B2418] shrink-0" aria-hidden="true" />
                <input
                  type="text"
                  placeholder="Kode promo"
                  value={promoInput}
                  onChange={(e) => {
                    setPromoInput(e.target.value);
                    if (promoError) setPromoError(undefined);
                  }}
                  className="bg-transparent text-xs text-[#2B1A11] placeholder:text-[#7A6455]/60 focus:outline-none w-full uppercase tracking-wider font-medium"
                  aria-label="Masukkan kode promo"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-full bg-[#3B2418] hover:bg-[#2E1C12] text-white text-xs font-medium transition-colors cursor-pointer shrink-0 min-h-[34px]"
              >
                Terapkan
              </button>
            </form>
          ) : (
            <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-[#EBF7F0] border border-[#1E7145]/30 text-[#1E7145] text-xs font-medium shadow-2xs">
              <span className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Promo <strong>{appliedPromo.kode}</strong> aktif (-{appliedPromo.diskonPersen}%)</span>
              </span>
              <button
                type="button"
                onClick={handleRemovePromo}
                className="p-1 rounded-full hover:bg-black/5 text-[#7A6455] hover:text-[#2B1A11] transition-colors cursor-pointer"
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
              className="tap-target text-[11px] text-[#7A6455] hover:text-[#3B2418] transition-colors cursor-pointer"
            >
              Coba <span className="text-[#3B2418] underline">HEMAT10</span>
            </button>
          )}
        </div>
      </div>

      {/* ========================================================
          PRICING CARDS: ATELIER EQUAL BASELINE & SPRING LIFT
         ======================================================== */}
      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-md lg:max-w-5xl mx-auto">
          {Array.from({ length: 3 }).map((_, idx) => (
            <Skeleton key={idx} className="h-[520px] w-full rounded-[1.75rem]" />
          ))}
        </div>
      ) : (
        <div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-md lg:max-w-5xl mx-auto items-stretch">
            {plans.map((plan, idx) => {
              const details = PLAN_DETAILS[plan.id] || {
                tagline: plan.deskripsi,
                features: plan.fitur.slice(0, 6).map((f) => ({ text: f.nama })),
                ctaText: `Pilih ${plan.nama}`,
              };
              const isPremium = plan.populer || plan.id === 'premium';
              const isSelected = selectedPlanId === plan.id;
              const finalPrice = getDiscountedPrice(plan.harga);
              const discountPercent = Math.round(
                ((plan.hargaCoret - finalPrice) / plan.hargaCoret) * 100
              );

              return (
                <PlanCardView
                  key={plan.id}
                  index={idx}
                  name={plan.nama}
                  tagline={details.tagline}
                  price={formatRupiah(finalPrice)}
                  period={plan.batas.masaAktif}
                  originalPrice={formatRupiah(plan.hargaCoret)}
                  saving={`Hemat ${discountPercent}%`}
                  features={details.features}
                  ctaText={details.ctaText}
                  onCta={() => handleChoosePlan(plan.id)}
                  featured={isPremium}
                  badge={isPremium ? details.badge : undefined}
                  isSelected={isSelected}
                  onSelect={() => setSelectedPlanId((prev) => (prev === plan.id ? null : plan.id))}
                />
              );
            })}
          </div>

        </div>
      )}

      {/* ========================================================
          FEATURE COMPARISON TABLE
         ======================================================== */}
      <section className="space-y-6 pt-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-3 text-center sm:text-left">
            <Ornament align="left" />
            <h2 className="type-elegant text-[#2B1A11]">Perbandingan Paket</h2>
          </div>

          {/* Clean Segmented Filter Pill */}
          <div className="flex items-center p-1 rounded-full bg-white border border-[#EBE0D3] self-center sm:self-auto">
            <button
              type="button"
              onClick={() => setShowAllFeatures(false)}
              className={`px-3.5 py-2.5 sm:py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                !showAllFeatures
                  ? 'bg-[#3B2418] text-[#FCF6EE]'
                  : 'text-[#7A6455] hover:text-[#3B2418]'
              }`}
            >
              Fitur Utama
            </button>
            <button
              type="button"
              onClick={() => setShowAllFeatures(true)}
              className={`px-3.5 py-2.5 sm:py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                showAllFeatures
                  ? 'bg-[#3B2418] text-[#FCF6EE]'
                  : 'text-[#7A6455] hover:text-[#3B2418]'
              }`}
            >
              Semua Fitur
            </button>
          </div>
        </div>

        {/* Desktop Comparison Table */}
        <div className="hidden md:block rounded-[1.75rem] bg-white border border-[#EBE0D3]/80 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#EBE0D3]/80 text-[11px] uppercase tracking-[0.12em]">
                <th className="py-4 px-6 font-medium text-[#7A6455] w-2/5">Fitur</th>
                <th className="py-4 px-6 font-medium text-[#7A6455]">Basic</th>
                <th className="py-4 px-6 font-medium text-[#3B2418] bg-[#FCEBDD]/50">Premium</th>
                <th className="py-4 px-6 font-medium text-[#7A6455]">Eksklusif</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBE0D3]/60 text-[13px]">
              {visibleComparisonRows.map((row) => (
                <tr key={row.id} className="hover:bg-[#FFFDF9] transition-colors">
                  <td className="py-3.5 px-6">
                    <p className="text-[#2B1A11]">{row.fitur}</p>
                  </td>
                  <td className="py-3.5 px-6 tabular-nums">{renderComparisonCell(row.basic)}</td>
                  <td className="py-3.5 px-6 tabular-nums bg-[#FCEBDD]/50">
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
            <div key={row.id} className="rounded-2xl bg-white border border-[#EBE0D3]/80 p-4 space-y-2.5">
                <div>
                  <h3 className="font-sans text-xs sm:text-sm font-medium text-[#2B1A11]">{row.fitur}</h3>
                </div>
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#EBE0D3] text-xs">
                  <div>
                    <span className="text-[#7A6455] block text-[11px] sm:text-[10px] mb-1">Basic</span>
                    {renderComparisonCell(row.basic)}
                  </div>
                  <div>
                    <span className="text-[#3B2418] font-medium block text-[11px] sm:text-[10px] mb-1">Premium</span>
                    {renderComparisonCell(row.premium)}
                  </div>
                  <div>
                    <span className="text-[#7A6455] block text-[11px] sm:text-[10px] mb-1">Eksklusif</span>
                    {renderComparisonCell(row.eksklusif)}
                  </div>
                </div>
            </div>
          ))}
        </div>
      </section>

      {/* ========================================================
          FAQ HARGA
         ======================================================== */}
      <section className="max-w-3xl mx-auto space-y-6 pt-4">
        <div className="text-center space-y-3">
          <Ornament />
          <h2 className="type-elegant text-[#2B1A11]">Pertanyaan Umum</h2>
        </div>

        <div>
          <Accordion items={PRICING_FAQ_ITEMS} defaultOpenId="pfaq-1" />
        </div>
      </section>
    </div>
  );
};
