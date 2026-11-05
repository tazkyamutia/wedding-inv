import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Lock,
  Maximize2,
  Monitor,
  Move3d,
  RotateCcw,
  Smartphone,
  Sparkles,
  X,
} from 'lucide-react';
import { Invitation, PlanTier, Template } from '../types';
import { COVER_VARIANT_MIN_PLAN, canAccessCoverVariant } from '../data/plans';
import { dataLayer } from '../lib/dataLayer';
import { storage } from '../lib/storage';
import { getCoverVariant } from '../engine/covers/registry';
import { Badge, Button, Skeleton } from '../components/ui';
import { TemplateCard } from '../components/marketing/TemplateCard';
import { InvitationRenderer } from '../engine/InvitationRenderer';
import { Phone3D } from '../components/three-d';
import { useCapability3D } from '../hooks/useCapability3D';

const paketLabelMap: Record<PlanTier, string> = {
  basic: 'Paket Basic',
  premium: 'Paket Premium',
  eksklusif: 'Paket Eksklusif',
};

/**
 * Bingkai Laptop 3D sederhana (CSS 3D preserve-3d) untuk mode pratinjau Desktop
 * di halaman Detail Template (/template/:slug).
 */
const Laptop3DFrame: React.FC<{
  rotation: { x: number; y: number; z: number };
  css3d: boolean;
  children: React.ReactNode;
}> = ({ rotation, css3d, children }) => {
  return (
    <div
      style={css3d ? { perspective: '1400px' } : undefined}
      className="w-full flex flex-col items-center justify-center py-4 select-none"
    >
      <div
        style={
          css3d
            ? {
                transformStyle: 'preserve-3d',
                transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg) rotateZ(${rotation.z}deg)`,
                transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
              }
            : undefined
        }
        className="relative w-full max-w-[680px]"
      >
        {/* Layar Laptop Atas */}
        <div
          style={
            css3d
              ? {
                  transform: 'translateZ(14px)',
                  boxShadow: '0 26px 52px -16px rgba(42, 33, 29, 0.32)',
                }
              : undefined
          }
          className="relative w-full h-[460px] sm:h-[520px] rounded-t-3xl bg-[#261E1B] p-2.5 sm:p-3.5 border-2 border-[#4B3D37]"
        >
          {/* Kamera Bezel Atas */}
          <div
            aria-hidden="true"
            className="absolute top-1.5 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-[#4B3D37]"
          />
          <div className="w-full h-full rounded-xl overflow-hidden bg-ivory select-auto">
            {children}
          </div>
        </div>

        {/* Dek Bawah / Keyboard Base Laptop 3D */}
        <div
          aria-hidden="true"
          style={
            css3d
              ? {
                  transform: 'rotateX(72deg) translateZ(-6px) translateY(-8px)',
                  transformOrigin: 'top center',
                }
              : undefined
          }
          className="mx-auto w-[104%] -ml-[2%] h-7 rounded-b-2xl bg-gradient-to-b from-[#4A3D37] via-[#342A25] to-[#221A17] border-t border-white/15 shadow-xl flex items-center justify-center"
        >
          {/* Lekukan Trackpad */}
          <div className="w-24 h-2 rounded-full bg-black/30" />
        </div>
      </div>
    </div>
  );
};

export const TemplateDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { css3d } = useCapability3D(true);

  const [template, setTemplate] = useState<Template | null>(null);
  const [allTemplates, setAllTemplates] = useState<Template[]>([]);
  const [sampleInv, setSampleInv] = useState<Invitation | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const [viewportMode, setViewportMode] = useState<'mobile' | 'desktop'>('mobile');
  const [efek3DAktif, setEfek3DAktif] = useState<boolean>(true);
  const [selectedCoverId, setSelectedCoverId] = useState<string>('classic');
  const [simulatedPlan, setSimulatedPlan] = useState<PlanTier>('eksklusif');
  const [fullScreenOpen, setFullScreenOpen] = useState<boolean>(false);

  // State kemiringan perangkat 3D (drag untuk memiringkan)
  const [deviceRotation, setDeviceRotation] = useState<{ x: number; y: number; z: number }>({
    x: 4,
    y: -8,
    z: 0,
  });
  const isDraggingRef = useRef<boolean>(false);
  const dragStartRef = useRef<{ clientX: number; clientY: number; rotX: number; rotY: number }>({
    clientX: 0,
    clientY: 0,
    rotX: 4,
    rotY: -8,
  });

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    Promise.all([
      dataLayer.getTemplateBySlug(slug || 'minimal-ivory'),
      dataLayer.getTemplates(),
      dataLayer.getInvitation('laras-bima'),
    ]).then(([tpl, list, inv]) => {
      if (!mounted) return;
      setTemplate(tpl);
      setAllTemplates(list.filter((t) => t.aktif));
      setSampleInv(inv);
      if (tpl) {
        setEfek3DAktif(tpl.punya3D);
        setSelectedCoverId(tpl.varianSampul[0] || 'classic');
        setSimulatedPlan(tpl.paketMinimal === 'basic' ? 'premium' : 'eksklusif');
      }
      setLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, [slug]);

  const previewConfig = useMemo(() => {
    if (!sampleInv || !template) return null;
    const activeCover = efek3DAktif ? selectedCoverId : 'classic';
    return {
      ...sampleInv.config,
      tampilan: {
        ...sampleInv.config.tampilan,
        warnaAksen: template.warnaDominan[1] || sampleInv.config.tampilan.warnaAksen,
        jenisSampul: activeCover,
        efek3D: template.punya3D ? efek3DAktif : false,
      },
    };
  }, [sampleInv, template, efek3DAktif, selectedCoverId]);

  const similarTemplates = useMemo(() => {
    if (!template) return [];
    const sameCategory = allTemplates.filter(
      (t) => t.id !== template.id && t.kategori === template.kategori
    );
    const others = allTemplates.filter(
      (t) => t.id !== template.id && t.kategori !== template.kategori
    );
    return [...sameCategory, ...others].slice(0, 4);
  }, [template, allTemplates]);

  const handleUseTemplate = () => {
    if (!template) return;
    const isLoggedIn = storage.get<boolean>('loggedIn', false);
    const targetAfterAuth = `/app/undangan/inv-laras-bima/editor?template=${encodeURIComponent(
      template.slug
    )}&sampul=${encodeURIComponent(selectedCoverId)}`;
    if (!isLoggedIn) {
      navigate(
        `/daftar?template=${encodeURIComponent(template.slug)}&redirect=${encodeURIComponent(
          targetAfterAuth
        )}`
      );
    } else {
      navigate(targetAfterAuth);
    }
  };

  // Handler drag untuk memiringkan bingkai 3D
  const handleTiltPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!css3d) return;
    isDraggingRef.current = true;
    dragStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      rotX: deviceRotation.x,
      rotY: deviceRotation.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleTiltPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current || !css3d) return;
    const dx = e.clientX - dragStartRef.current.clientX;
    const dy = e.clientY - dragStartRef.current.clientY;
    const nextY = Math.max(-22, Math.min(22, dragStartRef.current.rotY + dx * 0.14));
    const nextX = Math.max(-16, Math.min(16, dragStartRef.current.rotX - dy * 0.12));
    setDeviceRotation({
      x: Number(nextX.toFixed(1)),
      y: Number(nextY.toFixed(1)),
      z: 0,
    });
  };

  const handleTiltPointerUp = () => {
    isDraggingRef.current = false;
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7">
            <Skeleton className="h-[600px] w-full" />
          </div>
          <div className="lg:col-span-5 space-y-4">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-48 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!template || !previewConfig) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-3">
        <h1 className="font-['Cormorant_Garamond'] text-2xl sm:text-3xl font-semibold text-[#300715] tracking-tight">Template Tidak Ditemukan</h1>
        <p className="text-xs sm:text-[13px] text-[#784453] leading-relaxed">
          Maaf, tema yang Anda cari tidak tersedia di katalog kami.
        </p>
        <Button variant="outline" onClick={() => navigate('/template')}>
          Kembali ke Katalog Template
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-12 space-y-12 sm:space-y-16">
      {/* Breadcrumb Back Link */}
      <div>
        <Link
          to="/template"
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#784453] hover:text-[#850F37] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Katalog Template</span>
        </Link>
      </div>

      {/* Main Split: Interactive 3D Preview Left + Info Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left Column: Device Toolbar + <Phone3D> / <Laptop3DFrame> Stage */}
        <div className="lg:col-span-7 space-y-4">
          {/* Preview Controls Bar */}
          <div className="rounded-2xl bg-[#FFFFFF] border border-[#F5D9E5] p-2.5 sm:p-3 flex flex-wrap items-center justify-between gap-2.5 shadow-2xs">
            {/* Viewport Switcher: HP (<Phone3D>) / Desktop (Bingkai Laptop 3D) */}
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#FFFDF9] border border-[#F5D9E5]">
              <button
                type="button"
                onClick={() => setViewportMode('mobile')}
                className={[
                  'min-h-[34px] px-3 py-1 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer',
                  viewportMode === 'mobile'
                    ? 'bg-[#850F37] text-[#FFF9E8] shadow-xs font-semibold'
                    : 'text-[#784453] hover:text-[#300715]',
                ].join(' ')}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>HP 3D</span>
              </button>
              <button
                type="button"
                onClick={() => setViewportMode('desktop')}
                className={[
                  'min-h-[34px] px-3 py-1 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer',
                  viewportMode === 'desktop'
                    ? 'bg-[#850F37] text-[#FFF9E8] shadow-xs font-semibold'
                    : 'text-[#784453] hover:text-[#300715]',
                ].join(' ')}
              >
                <Monitor className="w-3.5 h-3.5" />
                <span>Laptop 3D</span>
              </button>
            </div>

            {/* 3D Toggle, Reset Tilt & Fullscreen Button */}
            <div className="flex flex-wrap items-center gap-2">
              {css3d && (
                <button
                  type="button"
                  onClick={() => setDeviceRotation({ x: 4, y: -8, z: 0 })}
                  className="min-h-[34px] px-2.5 py-1 rounded-xl text-xs font-medium bg-[#FFFDF9] border border-[#F5D9E5] text-[#784453] hover:text-[#300715] inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Sudut</span>
                </button>
              )}

              {template.punya3D && (
                <button
                  type="button"
                  role="switch"
                  aria-checked={efek3DAktif}
                  onClick={() => setEfek3DAktif((prev) => !prev)}
                  className={[
                    'min-h-[34px] px-3 py-1 rounded-xl text-xs font-medium border inline-flex items-center gap-1.5 transition-colors cursor-pointer',
                    efek3DAktif
                      ? 'bg-[#FFF5F0] border-2 border-[#850F37] text-[#850F37] font-semibold shadow-2xs'
                      : 'bg-white border-[#F5D9E5] text-[#784453] hover:text-[#850F37]',
                  ].join(' ')}
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#850F37]" />
                  <span>Sampul 3D: {efek3DAktif ? 'Aktif' : 'Mati'}</span>
                </button>
              )}

              <Button
                size="sm"
                variant="outline"
                onClick={() => setFullScreenOpen(true)}
                leftIcon={<Maximize2 className="w-3.5 h-3.5" />}
                className="text-xs py-1"
              >
                Layar Penuh
              </Button>
            </div>
          </div>

          {/* Panggung Pratinjau 3D dengan Pegangan Drag untuk Memiringkan */}
          <div className="rounded-3xl bg-[#FFFDF9] border border-[#F5D9E5] p-3 sm:p-6 flex flex-col items-center justify-between min-h-[580px] sm:min-h-[660px] shadow-xs">
            {/* Handle Drag untuk Memiringkan Sudut 3D */}
            {css3d && (
              <div
                onPointerDown={handleTiltPointerDown}
                onPointerMove={handleTiltPointerMove}
                onPointerUp={handleTiltPointerUp}
                onPointerCancel={handleTiltPointerUp}
                className="mb-3 px-3.5 py-1.5 rounded-full bg-[#FFFFFF]/95 border border-[#F5D9E5] shadow-2xs inline-flex items-center gap-2 text-xs font-medium text-[#300715] cursor-grab active:cursor-grabbing select-none touch-none"
              >
                <Move3d className="w-4 h-4 text-[#850F37]" />
                <span>Geser untuk memutar {viewportMode === 'mobile' ? 'HP 3D' : 'Laptop 3D'}</span>
                <span className="text-[#A87B8A] tabular-nums">
                  ({deviceRotation.x}°, {deviceRotation.y}°)
                </span>
              </div>
            )}

            <div className="flex-1 w-full flex items-center justify-center overflow-hidden">
              {viewportMode === 'mobile' ? (
                <Phone3D
                  rotation={deviceRotation}
                  autoRotate={false}
                  followPointer={false}
                  scrollLinked={false}
                >
                  <InvitationRenderer
                    key={`${template.slug}-${selectedCoverId}-${efek3DAktif}-mobile`}
                    config={previewConfig}
                    themeSlug={template.themeSlug || 'minimal-ivory'}
                    mode="preview"
                    guestName="Bapak Ir. Budi Santoso & Ibu"
                    embedded={true}
                    disableWebGL={true}
                  />
                </Phone3D>
              ) : (
                <Laptop3DFrame rotation={deviceRotation} css3d={css3d}>
                  <InvitationRenderer
                    key={`${template.slug}-${selectedCoverId}-${efek3DAktif}-desktop`}
                    config={previewConfig}
                    themeSlug={template.themeSlug || 'minimal-ivory'}
                    mode="preview"
                    guestName="Bapak Ir. Budi Santoso & Ibu"
                    embedded={true}
                    disableWebGL={true}
                  />
                </Laptop3DFrame>
              )}
            </div>
          </div>
          <p className="text-xs text-center text-[#784453]">
            Pratinjau ini menggunakan data pasangan contoh (Laras &amp; Bima) sehingga Anda dapat menguji seluruh bagian tanpa perlu mendaftar terlebih dahulu.
          </p>
        </div>

        {/* Right Column: Template Information, Cover Variant Selector & CTA */}
        <div className="lg:col-span-5 rounded-3xl bg-[#FFFFFF] border border-[#F5D9E5] p-5 sm:p-8 space-y-6 shadow-xs lg:sticky lg:top-24">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge tone="neutral">{template.kategori}</Badge>
              <span className="text-xs text-[#A87B8A]" aria-hidden="true">
                ·
              </span>
              <Badge tone="rose">{paketLabelMap[template.paketMinimal]}</Badge>
              {template.punya3D && (
                <>
                  <span className="text-xs text-[#A87B8A]" aria-hidden="true">
                    ·
                  </span>
                  <Badge tone="gold">Mendukung Sampul 3D</Badge>
                </>
              )}
            </div>

            <h1 className="font-['Cormorant_Garamond'] text-2xl sm:text-3xl font-semibold text-[#300715] tracking-tight leading-snug">
              {template.nama}
            </h1>
            <p className="text-xs sm:text-[13px] text-[#784453] leading-relaxed font-normal">{template.deskripsi}</p>
          </div>

          {/* Interactive Cover Variants & Plan Tier Gate */}
          <div className="pt-4 border-t border-[#F5D9E5] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#784453]">
                Pilihan Varian Sampul ({template.varianSampul.length})
              </h2>
              <div className="flex items-center gap-1 text-[11px] text-[#784453]">
                <span>Simulasi Paket:</span>
                {(['basic', 'premium', 'eksklusif'] as PlanTier[]).map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setSimulatedPlan(tier)}
                    className={`px-2 py-0.5 rounded-md font-medium capitalize cursor-pointer transition-colors ${
                      simulatedPlan === tier
                        ? 'bg-[#850F37] text-[#FFF9E8]'
                        : 'bg-[#FFFDF9] text-[#784453] hover:text-[#850F37] border border-[#F5D9E5]'
                    }`}
                  >
                    {tier}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2">
              {template.varianSampul.map((varId) => {
                const variantInfo = getCoverVariant(varId, true);
                const minTier = COVER_VARIANT_MIN_PLAN[varId] || 'basic';
                const allowedByPlan = canAccessCoverVariant(simulatedPlan, varId);
                const isSelected = selectedCoverId === varId;

                return (
                  <button
                    key={varId}
                    type="button"
                    onClick={() => {
                      if (!allowedByPlan) return;
                      setSelectedCoverId(varId);
                      if (variantInfo.is3D) setEfek3DAktif(true);
                    }}
                    className={[
                      'w-full min-h-[44px] px-4 py-2.5 rounded-2xl border text-left flex items-center justify-between gap-3 transition-colors',
                      !allowedByPlan
                        ? 'opacity-60 bg-[#FFFDF9]/60 border-[#F5D9E5] cursor-not-allowed'
                        : isSelected
                        ? 'border-2 border-[#850F37] bg-[#FFF5F0] text-[#300715] cursor-pointer shadow-2xs'
                        : 'border-[#F5D9E5] bg-[#FFFDF9] hover:bg-[#FFF5F0]/50 text-[#300715] cursor-pointer',
                    ].join(' ')}
                  >
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-semibold flex items-center gap-1.5 text-[#300715]">
                        <span>{variantInfo.nama}</span>
                        {variantInfo.is3D && (
                          <Sparkles className="w-3.5 h-3.5 text-[#850F37] shrink-0" />
                        )}
                      </p>
                      <p className="text-[11px] text-[#784453]">
                        Minimal {paketLabelMap[minTier]}
                      </p>
                    </div>

                    {!allowedByPlan ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#850F37] shrink-0">
                        <Lock className="w-3.5 h-3.5 text-[#850F37]" />
                        <span>Perlu {minTier}</span>
                      </span>
                    ) : (
                      <span className="text-xs font-semibold text-[#850F37] shrink-0">
                        {isSelected ? 'Aktif' : 'Pilih'}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dominant Colors */}
          <div className="pt-4 border-t border-[#F5D9E5] space-y-2.5">
            <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#784453]">
              Palet Warna Dominan
            </h2>
            <div className="flex items-center gap-2.5 flex-wrap">
              {template.warnaDominan.map((hex) => (
                <div
                  key={hex}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#FFFDF9] border border-[#F5D9E5] text-xs"
                >
                  <span
                    style={{ backgroundColor: hex }}
                    className="w-4 h-4 rounded-full border border-black/15 shrink-0"
                  />
                  <span className="font-mono text-[#784453]">{hex}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Included Features */}
          <div className="pt-4 border-t border-[#F5D9E5] space-y-3">
            <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#784453]">
              Fitur Unggulan Template Ini
            </h2>
            <ul className="space-y-2.5 text-xs sm:text-sm text-[#300715]">
              {template.fitur.map((f) => (
                <li key={f} className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#5F7A61] shrink-0" aria-hidden="true" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Primary Actions */}
          <div className="pt-5 border-t border-[#F5D9E5] space-y-3">
            <Button size="lg" fullWidth onClick={handleUseTemplate}>
              Pakai Template Ini
            </Button>
            <Button
              size="md"
              variant="outline"
              fullWidth
              onClick={() => setFullScreenOpen(true)}
              leftIcon={<Maximize2 className="w-4 h-4" />}
            >
              Buka Pratinjau Layar Penuh
            </Button>
          </div>
        </div>
      </div>

      {/* Similar Templates (4 Kartu <TiltCard>) */}
      <section className="pt-10 border-t border-[#F5D9E5] space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-['Cormorant_Garamond'] text-xl sm:text-2xl font-semibold text-[#300715] tracking-tight">
              Template Serupa
            </h2>
            <p className="text-xs sm:text-[13px] text-[#784453] mt-0.5 leading-relaxed">
              Rekomendasi 4 tema lain dengan nuansa yang berdekatan.
            </p>
          </div>
          <Link to="/template" className="text-xs font-semibold text-[#850F37] hover:underline">
            Lihat Semua →
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          {similarTemplates.map((item) => (
            <TemplateCard key={item.id} template={item} mode="catalog" />
          ))}
        </div>
      </section>

      {/* Fullscreen Preview Overlay Modal */}
      {fullScreenOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#300715]/80 backdrop-blur-xs flex flex-col"
          role="dialog"
          aria-modal="true"
          aria-label={`Pratinjau penuh ${template.nama}`}
        >
          <div className="flex items-center justify-between px-4 sm:px-6 py-3 bg-[#FFFFFF] border-b border-[#F5D9E5]">
            <div className="flex items-center gap-3">
              <span className="font-['Cormorant_Garamond'] text-base sm:text-lg font-semibold text-[#300715] tracking-tight">{template.nama}</span>
              <Badge tone="rose">{paketLabelMap[template.paketMinimal]}</Badge>
            </div>
            <div className="flex items-center gap-2">
              <Button size="sm" onClick={handleUseTemplate}>
                Pakai Template
              </Button>
              <button
                type="button"
                onClick={() => setFullScreenOpen(false)}
                aria-label="Tutup pratinjau layar penuh"
                className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-xl text-[#300715] hover:bg-[#FFF5F0] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto flex justify-center bg-[#FFFDF9]/40 p-0 sm:p-6">
            <div className="w-full max-w-lg bg-[#FFFDF9] shadow-2xl sm:rounded-3xl overflow-hidden border border-[#F5D9E5]/60">
              <InvitationRenderer
                config={previewConfig}
                themeSlug={template.themeSlug || 'minimal-ivory'}
                mode="preview"
                guestName="Bapak Ir. Budi Santoso & Ibu"
                embedded={true}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
