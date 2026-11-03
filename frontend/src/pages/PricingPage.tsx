import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Check, Minus, Tag, X } from 'lucide-react';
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
  Badge,
  Button,
  FloralDivider,
  Input,
  Skeleton,
  useToast,
} from '../components/ui';
import { DepthLayer3D, FloatingOrnaments3D, TiltCard3D } from '../components/three-d';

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

  const contextInvitationId = searchParams.get('invitationId');
  const contextSlug = searchParams.get('slug');

  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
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
      setPromoError('Masukkan kode promo terlebih dahulu.');
      return;
    }

    const found = MOCK_PROMO_CODES[normalized];
    if (!found) {
      setAppliedPromo(null);
      setPromoError('Kode promo tidak ditemukan. Coba gunakan kode contoh: HEMAT10');
      return;
    }

    setAppliedPromo(found);
    showToast({
      judul: `Kode promo ${found.kode} aktif`,
      deskripsi: found.deskripsi,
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

  const visibleComparisonRows = showAllFeatures
    ? PRICING_COMPARISON_ROWS
    : PRICING_COMPARISON_ROWS.filter((r) => r.utama);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-16">
      {contextInvitationId && (
        <div className="rounded-2xl bg-[#FFF9E8] border border-[#F5D9E5] p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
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

      {/* Header & Promo Code Bar with Soft 3D Floating Ornaments */}
      <div className="relative rounded-3xl bg-white/80 border border-[#F5D9E5] p-6 sm:p-10 text-center max-w-4xl mx-auto space-y-6 overflow-hidden shadow-xs">
        <FloatingOrnaments3D variant="header" className="absolute inset-0" />
        <FloralDivider className="mx-auto relative z-10" />
        <h1 className="relative z-10 font-['Playfair_Display'] text-3xl sm:text-4xl lg:text-[2.65rem] font-semibold text-[#300715] tracking-tight leading-[1.2] text-balance">
          Pilih Paket Sesuai Kebutuhan Acara Pernikahan Anda
        </h1>
        <p className="relative z-10 text-sm sm:text-base text-[#784453] leading-relaxed max-w-2xl mx-auto">
          Sekali bayar tanpa biaya tersembunyi. Seluruh paket sudah termasuk akses editor langsung,
          buku tamu ucapan, dan pengingat kalender.
        </p>

        {/* Promo Code Input Box (Mock: HEMAT10) */}
        <div className="relative z-10 max-w-md mx-auto pt-2">
          <form
            onSubmit={handleApplyPromo}
            className="rounded-2xl bg-[#FFFDF9] border border-[#F5D9E5] p-3.5 shadow-2xs space-y-2 text-left"
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#300715] flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-[#850F37]" aria-hidden="true" />
                <span>Punya Kode Promo?</span>
              </span>
              <button
                type="button"
                onClick={() => setPromoInput('HEMAT10')}
                className="text-[#850F37] hover:underline font-medium cursor-pointer"
              >
                Gunakan contoh: HEMAT10
              </button>
            </div>

            <div className="flex items-start gap-2">
              <Input
                aria-label="Kode promo"
                placeholder="Ketik HEMAT10"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                error={promoError}
              />
              <Button type="submit" variant="secondary" size="md" className="!bg-[#850F37] hover:!bg-[#700C2E] !text-white rounded-xl min-h-[44px] px-4 font-medium text-xs shrink-0 cursor-pointer shadow-2xs">
                Terapkan
              </Button>
            </div>

            {appliedPromo && (
              <div className="flex items-center justify-between gap-2 pt-1 text-xs text-[#850F37] font-medium">
                <span>
                  ✓ Promo {appliedPromo.kode} aktif (-{appliedPromo.diskonPersen}%)
                </span>
                <button
                  type="button"
                  onClick={handleRemovePromo}
                  className="inline-flex items-center gap-1 text-[#784453] hover:text-[#300715] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Hapus</span>
                </button>
              </div>
            )}
          </form>
        </div>
      </div>

      {/* Pricing Cards (Mobile & Desktop) */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, idx) => (
            <Skeleton key={idx} className="h-[460px] w-full rounded-3xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch pt-2">
          {plans.map((plan) => {
            const finalPrice = getDiscountedPrice(plan.harga);
            return (
              <div
                key={plan.id}
                className={`h-full transition-transform ${
                  plan.populer ? 'md:-translate-y-2 z-10' : ''
                }`}
              >
                <TiltCard3D maxTiltDeg={2} className="h-full">
                  <div
                    className={[
                      'h-full rounded-2xl bg-white p-4.5 sm:p-5 flex flex-col justify-between border transition-all',
                      plan.populer
                        ? 'border-2 border-[#850F37]/80 shadow-xs ring-1 ring-[#850F37]/10'
                        : 'border-[#F5D9E5]/80 shadow-2xs',
                    ].join(' ')}
                  >
                    <div className="space-y-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <DepthLayer3D depthZ={14}>
                          <h2 className="font-['Cormorant_Garamond'] text-xl font-semibold text-[#300715]">
                            {plan.nama}
                          </h2>
                        </DepthLayer3D>
                        {plan.populer && (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-[#850F37] text-[#FFF9E8]">
                            Rekomendasi
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-[#784453] leading-relaxed">
                        {plan.deskripsi}
                      </p>

                      <DepthLayer3D depthZ={18} className="pt-3 border-t border-[#F5D9E5]/70">
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-stone-400 line-through tabular-nums">
                            {formatRupiah(appliedPromo ? plan.harga : plan.hargaCoret)}
                          </span>
                          {appliedPromo && (
                            <span className="text-[10px] font-medium text-[#850F37] bg-[#F5D9E5]/60 px-1.5 py-0.5 rounded">
                              Hemat {appliedPromo.diskonPersen}%
                            </span>
                          )}
                        </div>

                        <div className="flex items-baseline gap-2 mt-0.5">
                          <span className="font-['Cormorant_Garamond'] text-2xl sm:text-3xl font-semibold text-[#850F37] tabular-nums">
                            {formatRupiah(finalPrice)}
                          </span>
                          <span className="text-xs text-[#784453]">
                            / {plan.batas.masaAktif}
                          </span>
                        </div>
                      </DepthLayer3D>

                      {/* Quick Quota Summary */}
                      <DepthLayer3D
                        depthZ={12}
                        className="grid grid-cols-3 gap-2 p-2 rounded-xl bg-[#FFFDF9] border border-[#F5D9E5] text-center text-xs"
                      >
                        <div>
                          <span className="text-[#784453] block text-[11px]">Tamu</span>
                          <strong className="text-[#300715] tabular-nums font-semibold">{plan.batas.tamu}</strong>
                        </div>
                        <div>
                          <span className="text-[#784453] block text-[11px]">Foto</span>
                          <strong className="text-[#300715] tabular-nums font-semibold">{plan.batas.foto}</strong>
                        </div>
                        <div>
                          <span className="text-[#784453] block text-[11px]">Aktif</span>
                          <strong className="text-[#300715] font-semibold">{plan.batas.masaAktif}</strong>
                        </div>
                      </DepthLayer3D>

                      <ul className="space-y-2 pt-2 text-xs">
                        {plan.fitur.map((f) => (
                          <li
                            key={f.nama}
                            className={`flex items-start gap-2.5 ${
                              f.termasuk ? 'text-[#300715]' : 'text-stone-400 line-through'
                            }`}
                          >
                            {f.termasuk ? (
                              <Check
                                className="w-4 h-4 shrink-0 mt-0.5 text-[#850F37] stroke-[2.5]"
                                aria-hidden="true"
                              />
                            ) : (
                              <Minus
                                className="w-4 h-4 shrink-0 mt-0.5 text-stone-300"
                                aria-hidden="true"
                              />
                            )}
                            <span>{f.nama}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <DepthLayer3D depthZ={16} className="pt-5 mt-5 border-t border-[#F5D9E5]">
                      <Button
                        fullWidth
                        size="lg"
                        variant={plan.populer ? 'primary' : 'outline'}
                        className={
                          plan.populer
                            ? '!bg-[#850F37] hover:!bg-[#700C2E] !text-white rounded-xl min-h-[44px] font-medium text-sm shadow-xs'
                            : 'border-[#F5D9E5] !text-[#850F37] hover:!bg-[#FFF5F0] rounded-xl min-h-[44px] font-medium text-sm'
                        }
                        onClick={() =>
                          navigate(
                            `/daftar?plan=${plan.id}${
                              appliedPromo ? `&promo=${appliedPromo.kode}` : ''
                            }`
                          )
                        }
                      >
                        Pilih Paket {plan.nama}
                      </Button>
                    </DepthLayer3D>
                  </div>
                </TiltCard3D>
              </div>
            );
          })}
        </div>
      )}

      {/* Feature Comparison Table + Toggle "Lihat semua fitur" */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-['Playfair_Display'] text-2xl sm:text-3xl font-semibold text-[#300715]">
              Perbandingan Detail Antar Paket
            </h2>
            <p className="text-sm text-[#784453] mt-1">
              Rincian kuota tamu, akses tema, sampul 3D, hingga fasilitas ekspor data.
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={showAllFeatures}
            onClick={() => setShowAllFeatures((prev) => !prev)}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-[#F5D9E5] text-xs font-medium text-[#300715] inline-flex items-center gap-3 self-start sm:self-auto cursor-pointer shadow-2xs"
          >
            <span>Lihat semua fitur ({PRICING_COMPARISON_ROWS.length})</span>
            <span
              className={`w-9 h-5 rounded-full transition-colors relative ${
                showAllFeatures ? 'bg-[#850F37]' : 'bg-stone-200'
              }`}
            >
              <span
                className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
                  showAllFeatures ? 'left-4.5' : 'left-0.5'
                }`}
              />
            </span>
          </button>
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block rounded-3xl bg-white border border-[#F5D9E5] overflow-hidden shadow-xs">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#F5D9E5] bg-[#FFF9E8]/70 text-sm">
                <th className="py-4 px-6 font-semibold text-[#300715] w-2/5">Fitur &amp; Fasilitas</th>
                <th className="py-4 px-6 font-semibold text-[#300715]">Basic</th>
                <th className="py-4 px-6 font-semibold text-[#850F37] bg-[#FFF5F0]/60">Premium (Rekomendasi)</th>
                <th className="py-4 px-6 font-semibold text-[#300715]">Eksklusif</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F5D9E5] text-sm">
              {visibleComparisonRows.map((row) => (
                <tr key={row.id} className="hover:bg-[#FFFDF9] transition-colors">
                  <td className="py-4 px-6">
                    <p className="font-medium text-[#300715]">{row.fitur}</p>
                    {row.keterangan && (
                      <p className="text-xs text-[#784453] mt-0.5">{row.keterangan}</p>
                    )}
                  </td>
                  <td className="py-4 px-6 tabular-nums">{renderComparisonCell(row.basic)}</td>
                  <td className="py-4 px-6 tabular-nums bg-[#FFF5F0]/60">
                    {renderComparisonCell(row.premium)}
                  </td>
                  <td className="py-4 px-6 tabular-nums">{renderComparisonCell(row.eksklusif)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Stacked Comparison Cards with <TiltCard> */}
        <div className="md:hidden space-y-4">
          {visibleComparisonRows.map((row) => (
            <TiltCard3D key={row.id} maxTiltDeg={4}>
              <div className="rounded-2xl bg-white border border-[#F5D9E5] p-4 space-y-3 shadow-xs">
                <div>
                  <h3 className="font-sans text-sm font-semibold text-[#300715]">{row.fitur}</h3>
                  {row.keterangan && (
                    <p className="text-xs text-[#784453] mt-0.5">{row.keterangan}</p>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#F5D9E5] text-xs">
                  <div>
                    <span className="text-[#784453] block mb-1">Basic</span>
                    {renderComparisonCell(row.basic)}
                  </div>
                  <div>
                    <span className="text-[#850F37] font-semibold block mb-1">Premium</span>
                    {renderComparisonCell(row.premium)}
                  </div>
                  <div>
                    <span className="text-[#784453] block mb-1">Eksklusif</span>
                    {renderComparisonCell(row.eksklusif)}
                  </div>
                </div>
              </div>
            </TiltCard3D>
          ))}
        </div>
      </section>

      {/* FAQ Harga */}
      <section className="max-w-4xl mx-auto space-y-8">
        <div className="text-center">
          <h2 className="font-['Playfair_Display'] text-2xl sm:text-3xl font-semibold text-[#300715]">
            Pertanyaan Seputar Harga &amp; Pembayaran
          </h2>
          <p className="text-sm text-[#784453] mt-2">
            Penjelasan transparan mengenai masa aktif, upgrade paket, dan kode promo.
          </p>
        </div>

        <div className="rounded-3xl bg-white border border-[#F5D9E5] px-6 py-4 shadow-xs">
          <Accordion items={PRICING_FAQ_ITEMS} defaultOpenId="pfaq-1" />
        </div>
      </section>
    </div>
  );
};
