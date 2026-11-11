import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, Camera, Maximize, Minimize, Sparkles, Wand2 } from 'lucide-react';
import { Invitation, SectionId, Template } from '../types';
import { FloatingNav } from '../engine/FloatingNav';
import { SEKAR_KENCANA_SLUG } from '../themes/sekar-kencana/theme';
import { DESA_BAHAGIA_SLUG } from '../themes/desa-bahagia-3d/theme';
import { dataLayer } from '../lib/dataLayer';
import { formatTanggalLengkap } from '../lib/date';
import { getSampleCouple } from '../data/sampleCouples';
import { getCoverVariant } from '../engine/covers/registry';
import { getThemeBySlug } from '../themes';
import { InvitationRenderer } from '../engine/InvitationRenderer';
import { useReducedMotion } from '../hooks/useReducedMotion';

/**
 * Pratinjau template layar penuh (100dvh), tanpa Navbar/Footer/katalog.
 *
 * - Desktop: split-screen — panel hero foto pasangan di kiri, undangan
 *   (kolom seukuran ponsel, gulir sendiri) di kanan.
 * - Mobile: undangan memenuhi seluruh layar.
 * Semua kontrol (kembali, sampul, 3D, layar penuh, pakai template)
 * mengambang di atas tampilan, bukan section tambahan.
 */

const glass =
  'bg-white/70 backdrop-blur-md border border-white/60 shadow-[0_8px_24px_-12px_rgba(48,7,21,0.35)]';

export const TemplateDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();

  const [template, setTemplate] = useState<Template | null>(null);
  const [sampleInv, setSampleInv] = useState<Invitation | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [efek3DAktif, setEfek3DAktif] = useState<boolean>(true);
  const [selectedCoverId, setSelectedCoverId] = useState<string>('classic');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [activeSection, setActiveSection] = useState<SectionId>('cover');
  const [scrollRequest, setScrollRequest] = useState<{ id: SectionId; nonce: number } | null>(null);
  const [customHeroPhoto, setCustomHeroPhoto] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setScrollRequest(null);
    setActiveSection('cover');
    setCustomHeroPhoto(null);
    Promise.all([
      dataLayer.getTemplateBySlug(slug || 'minimal-ivory'),
      dataLayer.getInvitation('laras-bima'),
    ]).then(([tpl, inv]) => {
      if (!mounted) return;
      setTemplate(tpl);
      setSampleInv(inv);
      if (tpl) {
        setEfek3DAktif(tpl.punya3D);
        setSelectedCoverId(tpl.varianSampul[0] || 'classic');
      }
      setLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, [slug]);

  // Halaman ini memenuhi viewport; gulir hanya terjadi di dalam undangan.
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    const sync = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);

  useEffect(() => {
    if (!template) return;
    const prev = document.title;
    document.title = `Pratinjau ${template.nama} — Undangin`;
    return () => {
      document.title = prev;
    };
  }, [template]);

  const theme = useMemo(() => getThemeBySlug(template?.themeSlug || template?.slug), [template]);
  const couple = useMemo(() => getSampleCouple(template?.themeSlug), [template]);

  const previewConfig = useMemo(() => {
    if (!sampleInv || !template) return null;
    const activeCover = efek3DAktif ? selectedCoverId : 'classic';
    const amplop = sampleInv.config.amplopDigital;
    const effectiveHeroPhoto = customHeroPhoto || couple.fotoSampul || sampleInv.config.fotoSampul;
    return {
      ...sampleInv.config,
      fotoSampul: effectiveHeroPhoto,
      mempelai: {
        wanita: {
          ...sampleInv.config.mempelai.wanita,
          namaLengkap: couple.wanita,
          namaPanggilan: couple.wanita.split(' ').slice(-1)[0],
          foto: couple.fotoWanita || sampleInv.config.mempelai.wanita.foto,
        },
        pria: {
          ...sampleInv.config.mempelai.pria,
          namaLengkap: couple.pria,
          namaPanggilan: couple.pria.split(' ').slice(-1)[0],
          foto: couple.fotoPria || sampleInv.config.mempelai.pria.foto,
        },
      },
      galeri: couple.galeri && couple.galeri.length > 0 ? couple.galeri : sampleInv.config.galeri,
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
  }, [sampleInv, template, couple, efek3DAktif, selectedCoverId, customHeroPhoto]);

  const handleUploadHeroPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const res = event.target?.result as string;
      if (res) setCustomHeroPhoto(res);
    };
    reader.readAsDataURL(file);
  };

  const handleUseTemplate = async () => {
    if (!template) return;
    const session = dataLayer.getSessionSync();
    if (!session) {
      await dataLayer.loginDemoAccount('pasangan');
    }
    const photoParam = customHeroPhoto ? `&fotoSampul=${encodeURIComponent(customHeroPhoto)}` : '';
    navigate(
      `/app/undangan/inv-laras-bima/editor?template=${encodeURIComponent(template.slug)}&sampul=${encodeURIComponent(
        selectedCoverId
      )}${photoParam}`
    );
  };

  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void document.documentElement.requestFullscreen?.().catch(() => undefined);
  }, []);

  if (loading) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-ivory" aria-busy="true" aria-label="Memuat pratinjau">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-rose-clay/20 border-t-rose-clay" />
      </div>
    );
  }

  if (!template || !previewConfig) {
    return (
      <div className="fixed inset-0 flex flex-col items-center justify-center gap-4 bg-ivory px-6 text-center">
        <h1 className="font-display text-3xl font-semibold text-ink">Template Tidak Ditemukan</h1>
        <p className="text-sm text-ink-muted">Maaf, tema yang Anda cari tidak tersedia di katalog kami.</p>
        <Link to="/template" className="text-sm font-medium text-rose-clay hover:underline">
          Kembali ke Katalog Template
        </Link>
      </div>
    );
  }

  const heroPhoto =
    customHeroPhoto ||
    previewConfig.fotoSampul ||
    couple.fotoSampul ||
    previewConfig.mempelai.wanita.foto ||
    previewConfig.galeri[0]?.url ||
    previewConfig.mempelai.pria.foto;
  const firstDate = previewConfig.acara[0]?.tanggal;
  const namaWanita = previewConfig.mempelai.wanita.namaPanggilan;
  const namaPria = previewConfig.mempelai.pria.namaPanggilan;

  // Sekar Kencana punya navigasi sendiri di dalam iframe-nya; tema engine
  // memakai satu menu yang diletakkan di hero (desktop) / bawah layar (mobile).
  const usesEngineNav = theme.slug !== SEKAR_KENCANA_SLUG && theme.slug !== DESA_BAHAGIA_SLUG;
  const heroNav = usesEngineNav ? (
    <FloatingNav
      config={previewConfig}
      theme={theme}
      activeSection={activeSection}
      onSelectSection={(id) => setScrollRequest({ id, nonce: Date.now() })}
      variant="glass"
      className="relative w-fit max-w-full"
    />
  ) : null;

  return (
    <div
      className="fixed inset-0 flex h-[100dvh] w-screen overflow-hidden"
      style={{ backgroundColor: theme.colors.background, color: theme.colors.text }}
    >
      {/* ================= Panel hero (desktop) ================= */}
      <section className="relative hidden min-w-0 flex-1 overflow-hidden lg:block" aria-label={`Sampul ${template.nama}`}>
        <motion.img
          src={heroPhoto}
          alt={`Foto ${namaWanita} & ${namaPria}`}
          className="absolute inset-0 h-full w-full object-cover"
          initial={{ scale: 1.08, opacity: 0 }}
          animate={{ scale: reducedMotion ? 1.02 : [1.08, 1.02], opacity: 1 }}
          transition={{ duration: reducedMotion ? 0.4 : 14, ease: 'easeOut', opacity: { duration: 1.2 } }}
        />
        {/* tirai warna tema agar teks terbaca di atas foto */}
        <div
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(to top, rgba(24,14,12,.82) 0%, rgba(24,14,12,.38) 40%, transparent 72%)',
          }}
          aria-hidden="true"
        />
        <div className="absolute inset-x-0 bottom-0 pb-10">
        <motion.div
          className="px-12 xl:px-16"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.4, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
          style={{ color: '#FFFDF7', textShadow: '0 2px 18px rgba(0,0,0,.25)' }}
        >
          <p className="text-xs font-semibold uppercase tracking-[0.35em] opacity-85">{couple.salam}</p>
          <h1
            className="mt-3 text-6xl leading-[1.05] xl:text-7xl"
            style={{ fontFamily: theme.fonts.script }}
          >
            {namaWanita} <span className="opacity-80">&amp;</span> {namaPria}
          </h1>
          {firstDate && (
            <p className="mt-4 text-lg tracking-wide opacity-90" style={{ fontFamily: theme.fonts.heading }}>
              {formatTanggalLengkap(firstDate)}
            </p>
          )}
          <div className="mt-6 h-px w-24 bg-current opacity-50" />
          <p className="mt-4 max-w-md text-sm leading-relaxed opacity-80">
            {template.nama} · {template.kategori}
          </p>
          {couple.deskripsiAdat && (
            <p className="mt-2 max-w-lg text-xs leading-relaxed opacity-85 italic">
              ✨ {couple.deskripsiAdat}
            </p>
          )}
          {customHeroPhoto && (
            <button
              type="button"
              onClick={() => setCustomHeroPhoto(null)}
              className="mt-3 text-[11px] font-medium text-amber-200 underline opacity-85 hover:opacity-100 cursor-pointer block"
            >
              ↺ Kembalikan ke Foto Adat Asli
            </button>
          )}
        </motion.div>

        {/* Menu section undangan — bagian dari hero, di tengah terhadap area foto */}
        {heroNav && (
          <motion.div
            className="mt-8 flex justify-center px-6"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, delay: 0.9, ease: [0.22, 1, 0.36, 1] }}
          >
            {heroNav}
          </motion.div>
        )}
        </div>
      </section>

      {/* ================= Undangan (kolom ponsel di desktop, penuh di mobile) ================= */}
      <section
        className="relative flex h-full w-full flex-col overflow-hidden lg:w-[440px] lg:shrink-0 xl:w-[470px]"
        style={{ boxShadow: '-24px 0 48px -24px rgba(0,0,0,0.25)' }}
        aria-label={`Pratinjau undangan ${template.nama}`}
      >
        <InvitationRenderer
          key={`${template.slug}-${selectedCoverId}-${efek3DAktif}`}
          config={previewConfig}
          themeSlug={template.themeSlug || 'minimal-ivory'}
          mode="preview"
          guestName="Bapak Ir. Budi Santoso & Ibu"
          embedded={true}
          disableWebGL={!efek3DAktif}
          hide3DToggle
          externalNav={usesEngineNav}
          onActiveSectionChange={setActiveSection}
          scrollRequest={scrollRequest}
        />

        {/* Mobile: panel hero tidak tampil, jadi menu yang sama mengambang di bawah undangan */}
        {heroNav && (
          <div className="pointer-events-none absolute inset-x-0 bottom-4 z-40 flex justify-center pl-2 pr-[4.25rem] lg:hidden">
            <div className="pointer-events-auto min-w-0 max-w-full">{heroNav}</div>
          </div>
        )}
      </section>

      {/* ================= Kontrol mengambang ================= */}
      {/* Di desktop kontrol duduk di atas panel foto, sehingga kolom undangan tetap bersih. */}
      <div className="pointer-events-none fixed left-0 right-0 top-0 z-[80] flex items-start justify-between gap-2 p-3 sm:p-4 lg:right-[440px] lg:p-6 xl:right-[470px]">
        <Link
          to="/template"
          className={`pointer-events-auto inline-flex h-10 min-w-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-3 text-sm font-medium text-ink transition-colors hover:bg-white/90 ${glass}`}
          aria-label="Kembali ke katalog template"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" />
          <span className="hidden max-w-[12rem] truncate sm:inline lg:hidden xl:inline">{template.nama}</span>
        </Link>

        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
          {template.varianSampul.length > 1 && (
            <label className={`hidden h-10 items-center gap-1.5 rounded-full pl-3 pr-1 text-xs text-ink sm:inline-flex ${glass}`}>
              <span className="text-ink-muted">Sampul</span>
              <select
                value={selectedCoverId}
                onChange={(e) => {
                  const id = e.target.value;
                  setSelectedCoverId(id);
                  setScrollRequest(null);
                  if (getCoverVariant(id, true).is3D) setEfek3DAktif(true);
                }}
                className="h-8 max-w-[8.5rem] cursor-pointer truncate rounded-full bg-transparent pr-1 text-xs font-semibold text-ink focus:outline-none xl:max-w-[12rem]"
              >
                {template.varianSampul.map((id) => (
                  <option key={id} value={id}>
                    {getCoverVariant(id, true).nama}
                  </option>
                ))}
              </select>
            </label>
          )}

          {template.punya3D && (
            <button
              type="button"
              role="switch"
              aria-checked={efek3DAktif}
              onClick={() => {
                setEfek3DAktif((v) => !v);
                setScrollRequest(null);
              }}
              className={`inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-xs font-semibold transition-colors ${glass} ${
                efek3DAktif ? 'text-rose-clay' : 'text-ink-muted'
              }`}
              aria-label={efek3DAktif ? 'Matikan efek 3D' : 'Aktifkan efek 3D'}
            >
              <Sparkles className="h-4 w-4" />
              <span className="hidden sm:inline">3D {efek3DAktif ? 'Aktif' : 'Mati'}</span>
            </button>
          )}

          <label
            className={`hidden md:inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-xs font-semibold cursor-pointer transition-colors hover:bg-white/90 ${glass}`}
            title="Ganti foto latar belakang sampul"
          >
            <Camera className="h-4 w-4 text-rose-clay" />
            <span className="hidden xl:inline">Ganti Foto Sampul</span>
            <input type="file" accept="image/*" className="hidden" onChange={handleUploadHeroPhoto} />
          </label>

          <button
            type="button"
            onClick={toggleFullscreen}
            className={`hidden h-10 w-10 items-center justify-center rounded-full text-ink transition-colors hover:bg-white/90 sm:inline-flex ${glass}`}
            aria-label={isFullscreen ? 'Keluar dari layar penuh' : 'Layar penuh'}
            title={isFullscreen ? 'Keluar dari layar penuh' : 'Layar penuh'}
          >
            {isFullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={handleUseTemplate}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-rose-clay px-4 text-xs font-semibold text-ivory shadow-[0_10px_24px_-12px_rgba(133,15,55,0.8)] transition-transform hover:-translate-y-px hover:bg-rose-clay-hover active:translate-y-0"
          >
            <Wand2 className="h-4 w-4" />
            <span>
              Pakai<span className="hidden sm:inline"> Template</span>
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
