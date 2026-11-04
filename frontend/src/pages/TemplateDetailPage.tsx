import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Lock, Maximize2, Sparkles, X } from 'lucide-react';
import { Invitation, PlanTier, Template } from '../types';
import { COVER_VARIANT_MIN_PLAN, canAccessCoverVariant } from '../data/plans';
import { dataLayer } from '../lib/dataLayer';
import { getSampleCouple } from '../data/sampleCouples';
import { storage } from '../lib/storage';
import { getCoverVariant } from '../engine/covers/registry';
import { Badge, Button, Skeleton } from '../components/ui';
import { TemplateCard } from '../components/marketing/TemplateCard';
import { InvitationRenderer } from '../engine/InvitationRenderer';

const paketLabelMap: Record<PlanTier, string> = {
  basic: 'Paket Basic',
  premium: 'Paket Premium',
  eksklusif: 'Paket Eksklusif',
};

export const TemplateDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const [template, setTemplate] = useState<Template | null>(null);
  const [allTemplates, setAllTemplates] = useState<Template[]>([]);
  const [sampleInv, setSampleInv] = useState<Invitation | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const [efek3DAktif, setEfek3DAktif] = useState<boolean>(true);
  const [selectedCoverId, setSelectedCoverId] = useState<string>('classic');
  const [simulatedPlan, setSimulatedPlan] = useState<PlanTier>('eksklusif');
  const [fullScreenOpen, setFullScreenOpen] = useState<boolean>(false);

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

  const previewCouple = useMemo(
    () => getSampleCouple(template?.themeSlug),
    [template]
  );

  const previewConfig = useMemo(() => {
    if (!sampleInv || !template) return null;
    const activeCover = efek3DAktif ? selectedCoverId : 'classic';
    const couple = getSampleCouple(template.themeSlug);
    const amplop = sampleInv.config.amplopDigital;
    return {
      ...sampleInv.config,
      mempelai: {
        wanita: {
          ...sampleInv.config.mempelai.wanita,
          namaLengkap: couple.wanita,
          namaPanggilan: couple.wanita.split(' ').slice(-1)[0],
        },
        pria: {
          ...sampleInv.config.mempelai.pria,
          namaLengkap: couple.pria,
          namaPanggilan: couple.pria.split(' ').slice(-1)[0],
        },
      },
      amplopDigital: amplop
        ? {
            ...amplop,
            rekening: (amplop.rekening || []).map((r, i) => ({
              ...r,
              atasNama: i === 0 ? couple.wanita : couple.pria,
            })),
          }
        : amplop,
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
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-3xl font-semibold text-ink">Template Tidak Ditemukan</h1>
        <p className="text-sm text-ink-muted">
          Maaf, tema yang Anda cari tidak tersedia di katalog kami.
        </p>
        <Button variant="outline" onClick={() => navigate('/template')}>
          Kembali ke Katalog Template
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-16">
      {/* Breadcrumb Back Link */}
      <div>
        <Link
          to="/template"
          className="inline-flex items-center gap-2 text-sm font-medium text-ink-muted hover:text-ink transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Katalog Template</span>
        </Link>
      </div>

      {/* Main Split: Interactive 3D Preview Left + Info Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Column: Pratinjau Undangan Tanpa Bingkai Perangkat */}
        <div className="lg:col-span-7 space-y-4">
          {/* Preview Controls Bar */}
          <div className="rounded-2xl bg-surface border border-border-warm p-3 flex flex-wrap items-center justify-end gap-2 shadow-[var(--shadow-soft)]">
            {template.punya3D && (
              <button
                type="button"
                role="switch"
                aria-checked={efek3DAktif}
                onClick={() => setEfek3DAktif((prev) => !prev)}
                className={[
                  'min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-medium border inline-flex items-center gap-1.5 transition-colors cursor-pointer',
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
            >
              Layar Penuh
            </Button>
          </div>

          {/* Panggung Pratinjau Polos (tanpa bingkai HP/laptop) */}
          <div className="rounded-3xl bg-ivory-dark/70 border border-border-warm p-4 sm:p-6 flex justify-center">
            <div className="w-full max-w-md h-[700px] overflow-y-auto rounded-2xl bg-ivory border border-border-warm shadow-[var(--shadow-lifted)]">
              <InvitationRenderer
                key={`${template.slug}-${selectedCoverId}-${efek3DAktif}`}
                config={previewConfig}
                themeSlug={template.themeSlug || 'minimal-ivory'}
                mode="preview"
                guestName="Bapak Ir. Budi Santoso & Ibu"
                embedded={true}
                disableWebGL={true}
              />
            </div>
          </div>
          <p className="text-xs text-center text-ink-muted">
            Pratinjau ini menggunakan data pasangan contoh ({previewCouple.wanita} &amp; {previewCouple.pria}) sehingga Anda dapat menguji seluruh bagian tanpa perlu mendaftar terlebih dahulu.
          </p>
        </div>

        {/* Right Column: Template Information, Cover Variant Selector & CTA */}
        <div className="lg:col-span-5 rounded-3xl bg-surface border border-border-warm p-6 sm:p-8 space-y-6 shadow-[var(--shadow-soft)] lg:sticky lg:top-24">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge tone="neutral">{template.kategori}</Badge>
              <span className="text-xs text-ink-subtle" aria-hidden="true">
                ·
              </span>
              <Badge tone="rose">{paketLabelMap[template.paketMinimal]}</Badge>
              {template.punya3D && (
                <>
                  <span className="text-xs text-ink-subtle" aria-hidden="true">
                    ·
                  </span>
                  <Badge tone="gold">Mendukung Sampul 3D</Badge>
                </>
              )}
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink">
              {template.nama}
            </h1>
            <p className="text-sm text-ink-muted leading-relaxed">{template.deskripsi}</p>
          </div>

          {/* Interactive Cover Variants & Plan Tier Gate */}
          <div className="pt-4 border-t border-border-warm space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-ink-muted">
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
          <div className="pt-4 border-t border-border-warm space-y-2.5">
            <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Palet Warna Dominan
            </h2>
            <div className="flex items-center gap-2.5 flex-wrap">
              {template.warnaDominan.map((hex) => (
                <div
                  key={hex}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-ivory border border-border-warm text-xs"
                >
                  <span
                    style={{ backgroundColor: hex }}
                    className="w-4 h-4 rounded-full border border-black/15"
                  />
                  <span className="font-mono text-ink-muted">{hex}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Included Features */}
          <div className="pt-4 border-t border-border-warm space-y-3">
            <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Fitur Unggulan Template Ini
            </h2>
            <ul className="space-y-2.5 text-sm text-ink">
              {template.fitur.map((f) => (
                <li key={f} className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-sage shrink-0" aria-hidden="true" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Primary Actions */}
          <div className="pt-5 border-t border-border-warm space-y-3">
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
      <section className="pt-10 border-t border-border-warm space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink">
              Template Serupa
            </h2>
            <p className="text-sm text-ink-muted mt-1">
              Rekomendasi 4 tema lain dengan nuansa yang berdekatan.
            </p>
          </div>
          <Link to="/template" className="text-sm font-medium text-rose-clay hover:underline">
            Lihat Semua →
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {similarTemplates.map((item) => (
            <TemplateCard key={item.id} template={item} mode="catalog" />
          ))}
        </div>
      </section>

      {/* Fullscreen Preview Overlay Modal */}
      {fullScreenOpen && (
        <div
          className="fixed inset-0 z-50 bg-ink/85 flex flex-col"
          role="dialog"
          aria-modal="true"
          aria-label={`Pratinjau penuh ${template.nama}`}
        >
          <div className="flex items-center justify-between px-4 sm:px-6 py-3 bg-surface border-b border-border-warm">
            <div className="flex items-center gap-3">
              <span className="font-display text-lg font-semibold text-ink">{template.nama}</span>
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
                className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-xl text-ink hover:bg-ivory-dark cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto flex justify-center bg-ivory-dark/40 p-0 sm:p-6">
            <div className="w-full max-w-lg bg-ivory shadow-2xl sm:rounded-3xl overflow-hidden">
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
