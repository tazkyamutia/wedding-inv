import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { resolveConfigMediaUrls } from '../lib/api';
import { Box, Music2 } from 'lucide-react';
import { InvitationConfig, SectionId } from '../types';
import { getThemeBySlug, ThemeDefinition } from '../themes';
import { getCoverVariant } from './covers/registry';
import { engineDictionaries } from './i18n';
import { formatTanggalLengkap, sanitizeGuestName } from '../lib/date';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useCapability3D } from '../hooks/useCapability3D';
import { FloatingNav } from './FloatingNav';
import { MusicButton } from './MusicButton';
import { greetingPropsFromConfig, hasPlayableGreeting, VoiceGreeting } from './VoiceGreeting';
import { Particles } from './Particles';
import { SafeImage, Skeleton } from '../components/ui';
import { Cover3DErrorBoundary } from '../components/system/ErrorBoundary';
import { useInkAccent } from './contrastInk';
import { SEKAR_KENCANA_SLUG } from '../themes/sekar-kencana/theme';
import { DESA_BAHAGIA_SLUG } from '../themes/desa-bahagia-3d/theme';
import { STORY_TEMPLATE_SLUGS } from '../templates/shared/storySlugs';

// Code-split sections for fast initial render
const CoupleSection = React.lazy(() => import('./sections/CoupleSection'));
const CountdownSection = React.lazy(() => import('./sections/CountdownSection'));
const EventsSection = React.lazy(() => import('./sections/EventsSection'));
const LoveStorySection = React.lazy(() => import('./sections/LoveStorySection'));
const GallerySection = React.lazy(() => import('./sections/GallerySection'));
const RsvpSection = React.lazy(() => import('./sections/RsvpSection'));
const GiftSection = React.lazy(() => import('./sections/GiftSection'));
const WishesSection = React.lazy(() => import('./sections/WishesSection'));
const ClosingSection = React.lazy(() => import('./sections/ClosingSection'));

export interface InvitationRendererProps {
  config: InvitationConfig;
  theme?: ThemeDefinition;
  themeSlug?: string;
  mode?: 'live' | 'preview';
  guestName?: string;
  embedded?: boolean;
  invitationId?: string;
  disableWebGL?: boolean;
  /** Gulir otomatis pelan pada mode pratinjau (berhenti saat disentuh/di-scroll manual atau reducedMotion aktif) */
  autoScroll?: boolean;
  /** Bagian awal yang ditampilkan saat pratinjau dimuat atau tab berganti */
  initialSection?: SectionId;
  onEdit?: () => void;
  /** Sembunyikan tombol 3D bawaan bila halaman induk menyediakan kontrolnya sendiri. */
  hide3DToggle?: boolean;
  /**
   * Navigasi section dikendalikan halaman induk (mis. menu di panel hero
   * pratinjau template): FloatingNav bawaan disembunyikan, section aktif
   * dilaporkan lewat `onActiveSectionChange`, dan gulir diminta lewat
   * `scrollRequest` (nonce baru = gulir lagi walau id sama).
   */
  externalNav?: boolean;
  onActiveSectionChange?: (id: SectionId) => void;
  scrollRequest?: { id: SectionId; nonce: number } | null;
  /**
   * Pratinjau template: sampul tetap menampilkan tombol "Buka Undangan"; setiap diklik,
   * sambutan suara pengantin tampil layar penuh, lalu undangan terbuka seperti di halaman tamu.
   */
  greetingPreview?: boolean;
}

const EngineInvitationRenderer: React.FC<InvitationRendererProps> = ({
  config,
  theme: propTheme,
  themeSlug = 'minimal-ivory',
  mode = 'preview',
  guestName: rawGuestName,
  embedded = false,
  invitationId = 'inv-laras-bima',
  disableWebGL = false,
  autoScroll = false,
  initialSection,
  onEdit,
  hide3DToggle = false,
  externalNav = false,
  onActiveSectionChange,
  scrollRequest,
  greetingPreview = false,
}) => {
  const reducedMotion = useReducedMotion();
  const theme = propTheme || getThemeBySlug(themeSlug);
  const dict = engineDictionaries[config.bahasa || 'id'];
  const sanitizedGuest = sanitizeGuestName(rawGuestName, dict.tamuDefault);

  // Check 3D device capability + config.tampilan.efek3D + localStorage user preference
  const { canUse3D, report, toggleUser3D } = useCapability3D(config.tampilan.efek3D);

  // In 'live' mode, scroll is locked until user clicks "Buka Undangan"
  // Pratinjau biasanya langsung terbuka. Pratinjau template dengan sambutan suara mulai
  // dari sampul ("Buka Undangan" → sambutan → isi undangan), seperti yang dialami tamu.
  const [opened, setOpened] = useState<boolean>(
    () => (mode === 'preview' || embedded) && !(greetingPreview && hasPlayableGreeting(config.sambutan)),
  );
  const [activeSection, setActiveSection] = useState<SectionId>(initialSection || 'cover');
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const userInteractedRef = useRef<boolean>(false);

  const requestedCoverId = config.tampilan.jenisSampul || theme.defaultCover;
  const requestedVariant = getCoverVariant(requestedCoverId, true);
  // Automatically falls back to "classic" 2D when canUse3D is false
  const effectiveCoverVariant = getCoverVariant(requestedCoverId, canUse3D);
  const CoverComponent = effectiveCoverVariant.Component;

  const accentColor = config.tampilan.warnaAksen || theme.colors.accent;
  // Aksen tema dipilih demi karakter budaya, bukan keterbacaan; varian ini untuk TEKS.
  const inkAccent = useInkAccent(accentColor, theme.colors.background);
  const headingFont = config.tampilan.fontJudul || theme.fonts.heading;
  const bodyFont = config.tampilan.fontIsi || theme.fonts.body;
  const particleType =
    config.tampilan.partikel !== undefined ? config.tampilan.partikel : theme.defaultParticles;

  // Sambutan suara pengantin tampil di antara sampul dan isi undangan.
  // Halaman tamu: sekali per kunjungan. Pratinjau template: setiap kali "Buka Undangan" diklik.
  const hasVoiceGreeting = hasPlayableGreeting(config.sambutan) && (mode === 'live' || greetingPreview);
  const [showGreeting, setShowGreeting] = useState(false);
  const greetingDoneRef = useRef(false);

  const handleOpenInvitation = () => {
    if (hasVoiceGreeting && (greetingPreview || !greetingDoneRef.current) && !showGreeting) {
      setShowGreeting(true);
      return;
    }
    revealInvitation();
  };

  const revealInvitation = () => {
    greetingDoneRef.current = true;
    setShowGreeting(false);
    // Setelah sambutan (juga di pratinjau template) langsung masuk ke isi undangan.
    setOpened(true);
    const firstNonCover = config.sections.find((s) => s.aktif && s.id !== 'cover');
    if (firstNonCover) {
      // Bagian isi dimuat lazy (Suspense): tunggu elemennya ada sebelum menggulir,
      // kalau tidak pengguliran gagal diam-diam dan tamu tetap di sampul.
      let attempts = 0;
      const tryScroll = () => {
        const container = scrollContainerRef.current;
        const el = container
          ? container.querySelector(`#section-${firstNonCover.id}`)
          : document.getElementById(`section-${firstNonCover.id}`);
        if (el) {
          scrollToSection(firstNonCover.id);
        } else if (attempts++ < 30) {
          window.setTimeout(tryScroll, 100);
        }
      };
      window.setTimeout(tryScroll, 120);
    }
  };

  const scrollToSection = (sectionId: SectionId) => {
    setActiveSection(sectionId);
    const container = scrollContainerRef.current;
    const targetEl = container
      ? (container.querySelector(`#section-${sectionId}`) as HTMLElement | null)
      : document.getElementById(`section-${sectionId}`);

    if (targetEl) {
      targetEl.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  // Scroll to initialSection when specified/changed
  useEffect(() => {
    if (!initialSection || !opened) return;
    const timer = window.setTimeout(() => {
      scrollToSection(initialSection);
    }, 140);
    return () => window.clearTimeout(timer);
  }, [initialSection, opened]);

  // Gentle auto-scroll in preview mode when autoScroll=true and reducedMotion=false
  useEffect(() => {
    if (!autoScroll || reducedMotion || !embedded || !opened) return;
    const container = scrollContainerRef.current;
    if (!container) return;

    let rafId = 0;
    let direction = 1;
    let lastTick = performance.now();

    const stopOnUserInteraction = () => {
      userInteractedRef.current = true;
    };

    container.addEventListener('pointerdown', stopOnUserInteraction, { passive: true });
    container.addEventListener('wheel', stopOnUserInteraction, { passive: true });
    container.addEventListener('touchstart', stopOnUserInteraction, { passive: true });

    const step = (now: number) => {
      if (userInteractedRef.current) return;
      if (!document.hidden) {
        const dt = now - lastTick;
        if (dt >= 32) {
          lastTick = now;
          const maxScroll = container.scrollHeight - container.clientHeight;
          if (maxScroll > 20) {
            container.scrollTop += direction * 0.65;
            if (container.scrollTop >= maxScroll - 4) {
              direction = -1;
            } else if (container.scrollTop <= 2) {
              direction = 1;
            }
          }
        }
      }
      rafId = window.requestAnimationFrame(step);
    };

    const startDelay = window.setTimeout(() => {
      rafId = window.requestAnimationFrame(step);
    }, 900);

    return () => {
      window.clearTimeout(startDelay);
      window.cancelAnimationFrame(rafId);
      container.removeEventListener('pointerdown', stopOnUserInteraction);
      container.removeEventListener('wheel', stopOnUserInteraction);
      container.removeEventListener('touchstart', stopOnUserInteraction);
    };
  }, [autoScroll, reducedMotion, embedded, opened]);

  // Navigasi eksternal: laporkan section aktif & layani permintaan gulir.
  useEffect(() => {
    onActiveSectionChange?.(activeSection);
  }, [activeSection, onActiveSectionChange]);

  useEffect(() => {
    if (!scrollRequest || !opened) return;
    scrollToSection(scrollRequest.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scrollRequest?.nonce, opened]);

  // Track active section on scroll
  useEffect(() => {
    if (!opened) return;
    const rootEl = embedded ? scrollContainerRef.current : null;
    const sectionIds = config.sections.filter((s) => s.aktif).map((s) => s.id);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.id.replace('section-', '') as SectionId;
            setActiveSection(id);
            break;
          }
        }
      },
      {
        root: rootEl,
        threshold: 0.3,
      }
    );

    sectionIds.forEach((id) => {
      const el = rootEl
        ? rootEl.querySelector(`#section-${id}`)
        : document.getElementById(`section-${id}`);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [opened, embedded, config.sections]);

  // Lock window body scroll when in live full-page mode and cover is not yet opened
  useEffect(() => {
    if (embedded || mode === 'preview') return;
    if (!opened) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [opened, embedded, mode]);

  const renderSectionById = (id: SectionId) => {
    const commonProps = {
      config,
      theme,
      reducedMotion,
      invitationId,
      guestName: sanitizedGuest,
      mode,
      embedded,
    };

    switch (id) {
      case 'cover': {
        const coverProps = {
          config,
          theme,
          guestName: sanitizedGuest,
          onOpen: handleOpenInvitation,
          opened,
          reducedMotion,
          disableWebGL,
          embedded,
        };
        return (
          <Cover3DErrorBoundary key={`cover-eb-${effectiveCoverVariant.id}`} fallbackProps={coverProps}>
            <CoverComponent key={`cover-${effectiveCoverVariant.id}`} {...coverProps} />
          </Cover3DErrorBoundary>
        );
      }
      case 'couple':
        return <CoupleSection key="couple" {...commonProps} />;
      case 'countdown':
        return <CountdownSection key="countdown" {...commonProps} />;
      case 'events':
        return <EventsSection key="events" {...commonProps} />;
      case 'loveStory':
        return <LoveStorySection key="loveStory" {...commonProps} />;
      case 'gallery':
        return <GallerySection key="gallery" {...commonProps} />;
      case 'rsvp':
        return <RsvpSection key="rsvp" {...commonProps} />;
      case 'gift':
        return <GiftSection key="gift" {...commonProps} />;
      case 'wishes':
        return <WishesSection key="wishes" {...commonProps} />;
      case 'closing':
        return <ClosingSection key="closing" {...commonProps} />;
      default:
        return null;
    }
  };

  const orderedSections = config.sections.filter((s) => s.aktif);
  const coverEnabled = orderedSections.some((s) => s.id === 'cover');
  const bodySections = orderedSections.filter((s) => s.id !== 'cover');

  const coverPhoto =
    config.fotoSampul || config.galeri[0]?.url || config.mempelai.wanita.foto || config.mempelai.pria.foto;

  // Show user 3D preference button ONLY on standalone cover screen (!embedded && !opened)
  // Inside embedded phone preview or after opening, the parent toolbar controls 3D to avoid overlapping section headers.
  // hide3DToggle: halaman induk menyediakan kontrol 3D sendiri.
  const show3DToggleControl =
    !hide3DToggle && !embedded && !opened && requestedVariant.is3D && config.tampilan.efek3D;

  // Tampilan Embedded (Pratinjau Editor / Kartu Workspace)
  if (embedded) {
    return (
      <div
        style={{
          backgroundColor: theme.colors.background,
          color: theme.colors.text,
          fontFamily: bodyFont,
        }}
        className="h-full w-full relative overflow-hidden select-none"
      >
        {/* Scrollable Container */}
        <div
          ref={scrollContainerRef}
          className="h-full w-full overflow-y-auto overflow-x-hidden scroll-smooth relative"
        >
          {/* Small Floating Button: 3D toggle if applicable */}
          {show3DToggleControl && (
            <div className="sticky top-2 ml-2 z-40 w-fit">
              <button
                type="button"
                onClick={() => toggleUser3D(report.userDisabled3D)}
                style={{
                  backgroundColor: theme.colors.surfaceElevated,
                  borderColor: theme.colors.border,
                  color: theme.colors.text,
                  boxShadow: theme.shadow.card,
                }}
                className="min-h-[36px] px-3 py-1.5 rounded-full border text-[11px] font-medium inline-flex items-center gap-1.5 hover:opacity-90 transition-opacity cursor-pointer"
              >
                <Box className="w-3.5 h-3.5" style={{ color: inkAccent }} aria-hidden="true" />
                <span>
                  {canUse3D
                    ? 'Matikan efek 3D'
                    : report.userDisabled3D
                      ? 'Aktifkan efek 3D'
                      : 'Mode 2D (Otomatis)'}
                </span>
              </button>
            </div>
          )}

          {/* Full-width Single-column Invitation Content */}
          <div className="w-full min-w-0">
            {coverEnabled && renderSectionById('cover')}

            {(opened || !coverEnabled) && (
              <Suspense
                fallback={
                  <div className="p-8 space-y-4">
                    <Skeleton className="h-40 w-full" />
                    <Skeleton className="h-40 w-full" />
                  </div>
                }
              >
                <div className="divide-y divide-black/5">
                  {bodySections.map((sec) => renderSectionById(sec.id))}
                </div>
              </Suspense>
            )}
          </div>
        </div>

        {showGreeting && hasPlayableGreeting(config.sambutan) && (
          <VoiceGreeting
            sambutan={config.sambutan}
            {...greetingPropsFromConfig(config)}
            theme={theme}
            accentColor={accentColor}
            inkAccent={inkAccent}
            guestName={sanitizedGuest}
            reducedMotion={reducedMotion}
            onDone={revealInvitation}
            // Pratinjau template: layar penuh; editor: di dalam bingkai ponsel.
            contained={!greetingPreview}
          />
        )}

        {/* Pinned Floating Controls Overlay (Strictly contained inside the preview container) */}
        {opened && (
          <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
            {/* Floating Music Button — absolute bottom-right */}
            <div
              className={`absolute right-3 sm:right-5 pointer-events-auto ${externalNav ? 'bottom-4' : 'bottom-16'
                }`}
            >
              <MusicButton
                config={config}
                theme={theme}
                opened={opened}
                reducedMotion={reducedMotion}
                embedded={true}
                mode={mode}
              />
            </div>

            {/* Floating Bottom Nav — absolute bottom-center (kecuali dikendalikan induk) */}
            {!externalNav && (
              <div className="absolute bottom-4 left-0 right-0 flex justify-center px-2 pointer-events-auto">
                <FloatingNav
                  config={config}
                  theme={theme}
                  activeSection={activeSection}
                  onSelectSection={scrollToSection}
                  embedded={true}
                />
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  // Tampilan Standalone (Halaman Publik Undangan & Layar Penuh)
  return (
    <div
      ref={scrollContainerRef}
      style={{
        backgroundColor: theme.colors.background,
        color: theme.colors.text,
        fontFamily: bodyFont,
      }}
      className={`${
        embedded
          ? 'h-full overflow-y-auto overflow-x-hidden no-scrollbar scrollbar-none'
          : !opened && coverEnabled
          ? 'h-[100dvh] overflow-y-auto overflow-x-hidden no-scrollbar scrollbar-none'
          : 'min-h-screen overflow-x-clip' /* clip, bukan hidden: hidden membuat wadah scroll sehingga foto kiri (sticky) ikut ter-scroll */
      } w-full relative`}
    >
      {/* Small Floating Button: "Matikan efek 3D" / "Aktifkan efek 3D" (saved in localStorage) */}
      {show3DToggleControl && (
        <div className="fixed top-3 left-3 z-40 w-fit">
          <button
            type="button"
            onClick={() => toggleUser3D(report.userDisabled3D)}
            style={{
              backgroundColor: theme.colors.surfaceElevated,
              borderColor: theme.colors.border,
              color: theme.colors.text,
              boxShadow: theme.shadow.card,
            }}
            className="min-h-[36px] px-3 py-1.5 rounded-full border text-[11px] font-medium inline-flex items-center gap-1.5 hover:opacity-90 transition-opacity cursor-pointer"
          >
            <Box className="w-3.5 h-3.5" style={{ color: inkAccent }} aria-hidden="true" />
            <span>
              {canUse3D
                ? 'Matikan efek 3D'
                : report.userDisabled3D
                  ? 'Aktifkan efek 3D'
                  : 'Mode 2D (Otomatis)'}
            </span>
          </button>
        </div>
      )}

      {/* Decorative Particles (auto-disabled on reducedMotion) */}
      <Particles
        tipe={particleType}
        theme={theme}
        accentColor={accentColor}
        reducedMotion={reducedMotion}
      />

      {/* Two-Column Layout on Large Screens (50% / 50% split like reference) */}
      <div className="lg:grid lg:grid-cols-12 min-h-screen w-full items-start">
        {/* Left Sticky Visual Pane on Desktop (lg:col-span-6) */}
        <aside
          className="hidden lg:flex lg:col-span-6 xl:col-span-5 lg:sticky lg:top-0 lg:self-start h-screen max-h-screen border-r border-black/10 flex-col justify-end relative overflow-hidden bg-stone-900 select-none shrink-0"
        >
          {/* Full-Bleed Photograph of Couple */}
          <div className="absolute inset-0 w-full h-full">
            <SafeImage
              src={coverPhoto}
              alt={`${config.mempelai.wanita.namaPanggilan} & ${config.mempelai.pria.namaPanggilan}`}
              fallbackColors={[theme.colors.background, accentColor, theme.colors.text]}
              className="w-full h-full object-cover"
            />
            {/* Vignette / Bottom Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />
            <div className="absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-black/25 to-transparent pointer-events-none" />
          </div>

          {/* Bottom Left Script Names Overlay */}
          <div className="relative z-10 p-8 sm:p-10 text-left">
            <p
              style={{ fontFamily: theme.fonts.script }}
              className="text-4xl sm:text-5xl lg:text-6xl font-normal tracking-wide text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.85)] leading-tight"
            >
              {config.mempelai.wanita.namaPanggilan} &amp; {config.mempelai.pria.namaPanggilan}
            </p>
            {config.acara[0] && (
              <p className="text-white/80 text-xs sm:text-sm tracking-[0.25em] font-medium pt-1 drop-shadow-md">
                {config.acara[0].tanggal.split('-').reverse().join(' . ')}
              </p>
            )}
          </div>
        </aside>

        {/* Right Scrollable Content Column */}
        <div className={`${embedded ? 'w-full' : 'lg:col-span-6 xl:col-span-7 w-full min-w-0'} pb-24 sm:pb-28 relative`}>
          {/* Cover Section */}
          {coverEnabled && renderSectionById('cover')}

          {/* Remaining Sections (rendered once opened, or immediately in preview) */}
          {(opened || !coverEnabled) && (
            <Suspense
              fallback={
                <div className="p-8 space-y-4">
                  <Skeleton className="h-40 w-full" />
                  <Skeleton className="h-40 w-full" />
                </div>
              }
            >
              <div className="divide-y divide-black/5">
                {bodySections.map((sec) => renderSectionById(sec.id))}
              </div>
            </Suspense>
          )}
        </div>
      </div>

      {showGreeting && hasPlayableGreeting(config.sambutan) && (
        <VoiceGreeting
          sambutan={config.sambutan}
          {...greetingPropsFromConfig(config)}
          theme={theme}
          accentColor={accentColor}
          inkAccent={inkAccent}
          guestName={sanitizedGuest}
          reducedMotion={reducedMotion}
          onDone={revealInvitation}
        />
      )}

      {/* Floating Music Control & Bottom Section Navigation */}
      {opened && (
        <>
          <MusicButton
            config={config}
            theme={theme}
            opened={opened}
            reducedMotion={reducedMotion}
            embedded={embedded}
            mode={mode}
          />
          <FloatingNav
            config={config}
            theme={theme}
            activeSection={activeSection}
            onSelectSection={scrollToSection}
            embedded={embedded}
          />
        </>
      )}
    </div>
  );
};

// Template berilustrasi khusus yang punya renderer sendiri (bukan section engine).
const SekarKencanaHost = React.lazy(() => import('../templates/sekar-kencana/Host'));
const DesaBahagiaHost = React.lazy(() => import('../templates/desa-bahagia/Host'));
const StoryTemplateHost = React.lazy(() => import('../templates/shared/storyTemplates'));

/**
 * Titik masuk renderer undangan. Tema dengan template khusus (Sekar Kencana)
 * dialihkan ke renderernya sendiri; tema lain memakai section engine.
 * Dipisah sebagai pembungkus supaya urutan hook tiap renderer tetap stabil
 * ketika tema diganti di editor.
 */
export const InvitationRenderer: React.FC<InvitationRendererProps> = (rawProps) => {
  // Foto & audio unggahan disimpan sebagai "/api/media/..."; ubah ke URL yang bisa dimuat
  // (termasuk saat API berada di domain lain lewat VITE_API_URL) untuk semua template.
  const resolvedConfig = useMemo(() => resolveConfigMediaUrls(rawProps.config), [rawProps.config]);
  const props = resolvedConfig === rawProps.config ? rawProps : { ...rawProps, config: resolvedConfig };
  const theme = props.theme || getThemeBySlug(props.themeSlug || 'minimal-ivory');
  if (theme.slug === SEKAR_KENCANA_SLUG) {
    return (
      <Suspense fallback={<div className="h-full min-h-[60vh] w-full" style={{ background: theme.colors.background }} aria-busy="true" />}>
        <SekarKencanaHost
          config={props.config}
          mode={props.mode}
          embedded={props.embedded}
          guestName={props.guestName}
          invitationId={props.invitationId}
        />
      </Suspense>
    );
  }
  if (theme.slug === DESA_BAHAGIA_SLUG) {
    return (
      <Suspense fallback={<div className="h-full min-h-[60vh] w-full" style={{ background: '#7FD0E6' }} aria-busy="true" />}>
        <DesaBahagiaHost
          config={props.config}
          mode={props.mode}
          embedded={props.embedded}
          guestName={props.guestName}
          invitationId={props.invitationId}
        />
      </Suspense>
    );
  }
  if (STORY_TEMPLATE_SLUGS.includes(theme.slug)) {
    return (
      <Suspense fallback={<div className="h-full min-h-[60vh] w-full" style={{ background: theme.colors.background }} aria-busy="true" />}>
        <StoryTemplateHost
          slug={theme.slug}
          config={props.config}
          mode={props.mode}
          embedded={props.embedded}
          guestName={props.guestName}
          invitationId={props.invitationId}
          onSection={props.onActiveSectionChange}
          sectionRequest={props.scrollRequest}
        />
      </Suspense>
    );
  }
  return <EngineInvitationRenderer {...props} />;
};
