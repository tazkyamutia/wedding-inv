import React from 'react';
import { motion } from 'motion/react';
import { MailOpen } from 'lucide-react';
import { CoverProps } from './registry';
import { engineDictionaries } from '../i18n';
import { SafeImage } from '../../components/ui';
import { ThemeBorder, ThemeLandmark } from '../ThemeOrnaments';
import { useInkAccent } from '../contrastInk';
import { getAdatSubtype, getCoupleCulturalLabels } from '../layoutVariants';

function getPortraitFrameClasses(style: string): string {
  switch (style) {
    case 'oval':
      return 'rounded-full w-40 h-52 sm:w-48 sm:h-60';
    case 'octagon':
      return 'rounded-[28px] w-44 h-56 sm:w-48 sm:h-60';
    case 'rectangle':
      return 'rounded-2xl w-44 h-56 sm:w-48 sm:h-60';
    case 'arch':
    default:
      return 'rounded-t-full rounded-b-2xl w-44 h-56 sm:w-48 sm:h-60';
  }
}

export const ClassicCover: React.FC<CoverProps> = ({
  config,
  theme,
  guestName,
  onOpen,
  opened,
  reducedMotion,
  embedded = false,
}) => {
  const dict = engineDictionaries[config.bahasa || 'id'];
  const accentColor = config.tampilan.warnaAksen || theme.colors.accent;
  const inkAccent = useInkAccent(accentColor, theme.colors.background);
  const headingFont = config.tampilan.fontJudul || theme.fonts.heading;
  const coverPhoto =
    config.fotoSampul || config.galeri[0]?.url || config.mempelai.wanita.foto || config.mempelai.pria.foto;

  const layout = theme.coverLayout || 'medallion';
  const labels = getCoupleCulturalLabels(theme);
  const adat = getAdatSubtype(theme);

  const animProps = reducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 14 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
      };

  const formattedDate = config.acara[0]
    ? config.acara[0].tanggal.split('-').reverse().join(' . ')
    : '';

  return (
    <section
      id="section-cover"
      style={{
        backgroundColor: theme.colors.background,
        backgroundImage: theme.assets.backgroundPatternCss,
        color: theme.colors.text,
      }}
      className="relative min-h-[100dvh] w-full flex flex-col items-center justify-between px-4 sm:px-8 py-8 sm:py-12 text-center overflow-hidden"
    >
      {/* Bingkai ornamen penuh tema */}
      <ThemeBorder theme={theme} color={accentColor} className="opacity-70" />

      {/* Decorative Theme SVG Corners */}
      <div
        style={{ color: accentColor }}
        className="pointer-events-none absolute top-3 left-3 w-12 h-12 sm:w-16 sm:h-16 opacity-70"
        dangerouslySetInnerHTML={{ __html: theme.assets.cornerSvg }}
      />
      <div
        style={{ color: accentColor }}
        className="pointer-events-none absolute top-3 right-3 w-12 h-12 sm:w-16 sm:h-16 opacity-70 scale-x-[-1]"
        dangerouslySetInnerHTML={{ __html: theme.assets.cornerSvg }}
      />

      {/* ================================================================ */}
      {/* 5 ARSITEKTUR LAYOUT SAMPUL (Medallion, Pillar, Frame, Banner, Horizon) */}
      {/* ================================================================ */}

      {layout === 'pillar' ? (
        /* 1. PILLAR LAYOUT (Asymmetrical, Modern Editorial / Minimalis) */
        <motion.div {...animProps} className="z-10 w-full max-w-2xl lg:max-w-3xl my-auto text-left py-8 sm:py-12 px-4 space-y-8">
          <div className="border-l-4 pl-6 space-y-3" style={{ borderColor: accentColor }}>
            <span
              style={{ color: accentColor }}
              className="text-xs sm:text-sm tracking-[0.28em] uppercase font-mono font-medium"
            >
              {theme.kategori} • {labels.sectionTitle || dict.theWeddingOf}
            </span>
            <h1
              style={{ fontFamily: headingFont }}
              className="text-5xl sm:text-7xl font-light tracking-tight text-ink leading-[1.05]"
            >
              {config.mempelai.wanita.namaPanggilan}
              <span className="block italic text-3xl sm:text-5xl font-serif text-ink-muted">
                &amp; {config.mempelai.pria.namaPanggilan}
              </span>
            </h1>
            {formattedDate && (
              <p
                style={{ color: theme.colors.textMuted }}
                className="text-sm sm:text-base font-mono tracking-widest pt-2"
              >
                {formattedDate}
              </p>
            )}
          </div>

          {/* Clean Mobile Portrait Frame */}
          <div className="lg:hidden w-44 h-60 rounded-2xl overflow-hidden shadow-lg border-2" style={{ borderColor: theme.colors.border }}>
            <SafeImage
              src={coverPhoto}
              alt="Mempelai"
              fallbackColors={[theme.colors.background, accentColor, theme.colors.text]}
              className="w-full h-full object-cover"
            />
          </div>
        </motion.div>
      ) : layout === 'banner' ? (
        /* 2. BANNER LAYOUT (Woven/Architectural Horizontal Band - Batak, Lampung, Nusantara) */
        <motion.div {...animProps} className="z-10 w-full my-auto py-8 sm:py-12 space-y-6">
          <div className="space-y-3">
            <span
              style={{ backgroundColor: theme.colors.accentSoft, color: accentColor }}
              className="inline-block px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium tracking-[0.2em] uppercase border"
            >
              {labels.sectionTitle || dict.theWeddingOf}
            </span>
            <ThemeLandmark theme={theme} color={accentColor} className="mx-auto w-44 sm:w-60 h-20 sm:h-24 opacity-80" />
          </div>

          {/* Banner Horizontal Band */}
          <div
            style={{
              backgroundColor: theme.colors.surface,
              borderColor: accentColor,
              boxShadow: theme.shadow.card,
            }}
            className="w-full max-w-3xl lg:max-w-4xl mx-auto py-8 sm:py-10 px-6 sm:px-12 border-y-2 relative overflow-hidden rounded-xl"
          >
            <div
              style={{ color: accentColor }}
              className="w-40 sm:w-52 h-5 mx-auto mb-3 opacity-80"
              dangerouslySetInnerHTML={{ __html: theme.assets.dividerSvg }}
            />
            <h1
              style={{ fontFamily: theme.fonts.script, color: inkAccent }}
              className="text-5xl sm:text-7xl lg:text-8xl font-normal tracking-wide leading-tight"
            >
              {config.mempelai.wanita.namaPanggilan}{' '}
              <span className="text-3xl sm:text-4xl font-serif text-ink-muted">&amp;</span>{' '}
              {config.mempelai.pria.namaPanggilan}
            </h1>
            {formattedDate && (
              <p
                style={{ color: theme.colors.textMuted }}
                className="text-sm sm:text-base font-medium tracking-[0.25em] pt-2"
              >
                {formattedDate}
              </p>
            )}
          </div>

          {/* Mobile Portrait Frame */}
          <div
            style={{ borderColor: accentColor }}
            className={`lg:hidden mx-auto p-1.5 border-2 overflow-hidden shadow-lg ${getPortraitFrameClasses(
              theme.assets.portraitFrameStyle
            )}`}
          >
            <SafeImage
              src={coverPhoto}
              alt="Mempelai"
              fallbackColors={[theme.colors.background, accentColor, theme.colors.text]}
              className="w-full h-full object-cover rounded-[inherit]"
            />
          </div>
        </motion.div>
      ) : layout === 'frame' ? (
        /* 3. FRAME LAYOUT (Full Boxed/Ornate Border - Minang, Luxury, Aceh, Vintage) */
        <motion.div {...animProps} className="z-10 w-full max-w-xl sm:max-w-2xl lg:max-w-3xl my-auto py-8 sm:py-12 px-4">
          <div
            style={{
              backgroundColor: theme.colors.surface,
              borderColor: accentColor,
              borderRadius: theme.radius.card,
              boxShadow: theme.shadow.floating,
            }}
            className="p-8 sm:p-12 lg:p-16 border-2 outline outline-1 outline-offset-4 sm:outline-offset-8 outline-amber-600/30 space-y-6 relative rounded-3xl"
          >
            <p
              style={{ color: theme.colors.textMuted }}
              className="text-xs sm:text-sm uppercase tracking-[0.25em] font-medium"
            >
              {labels.sectionTitle || dict.theWeddingOf}
            </p>

            <ThemeLandmark theme={theme} color={accentColor} className="mx-auto w-40 sm:w-52 h-20 opacity-75" />

            {/* Mobile Portrait Frame */}
            <div
              style={{ borderColor: accentColor }}
              className={`lg:hidden mx-auto p-1.5 border-2 overflow-hidden shadow-md ${getPortraitFrameClasses(
                theme.assets.portraitFrameStyle
              )}`}
            >
              <SafeImage
                src={coverPhoto}
                alt="Mempelai"
                fallbackColors={[theme.colors.background, accentColor, theme.colors.text]}
                className="w-full h-full object-cover rounded-[inherit]"
              />
            </div>

            <div className="space-y-4">
              <h1
                style={{ fontFamily: theme.fonts.script, color: inkAccent }}
                className="text-4xl sm:text-6xl lg:text-7xl font-normal tracking-wide leading-tight"
              >
                {config.mempelai.wanita.namaPanggilan}
                <span className="block text-2xl sm:text-3xl font-serif text-ink-muted">&amp;</span>
                {config.mempelai.pria.namaPanggilan}
              </h1>

              {formattedDate && (
                <div className="inline-block px-4 py-1.5 rounded-full border text-xs sm:text-sm tracking-widest font-mono" style={{ borderColor: theme.colors.border }}>
                  {formattedDate}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      ) : layout === 'horizon' ? (
        /* 4. HORIZON LAYOUT (Two-tone Split Horizon - Betawi, Palembang, Animasi) */
        <motion.div {...animProps} className="z-10 w-full max-w-2xl lg:max-w-3xl my-auto py-8 sm:py-12 px-4 space-y-6">
          <ThemeLandmark theme={theme} color={accentColor} className="mx-auto w-44 sm:w-56 h-20 opacity-80" />

          {/* Mobile Portrait Frame */}
          <div
            style={{ borderColor: accentColor }}
            className={`lg:hidden mx-auto p-1.5 border-2 overflow-hidden shadow-lg ${getPortraitFrameClasses(
              theme.assets.portraitFrameStyle
            )}`}
          >
            <SafeImage
              src={coverPhoto}
              alt="Mempelai"
              fallbackColors={[theme.colors.background, accentColor, theme.colors.text]}
              className="w-full h-full object-cover rounded-[inherit]"
            />
          </div>

          <div className="space-y-3 relative">
            <div className="h-0.5 w-32 mx-auto rounded-full" style={{ backgroundColor: accentColor }} />
            <p style={{ color: theme.colors.textMuted }} className="text-xs sm:text-sm uppercase tracking-[0.2em] font-medium">
              {labels.sectionTitle || dict.theWeddingOf}
            </p>
            <h1
              style={{ fontFamily: theme.fonts.script, color: inkAccent }}
              className="text-4xl sm:text-6xl font-normal tracking-wide leading-tight"
            >
              {config.mempelai.wanita.namaPanggilan}{' '}
              <span className="text-2xl sm:text-3xl font-serif">&amp;</span>{' '}
              {config.mempelai.pria.namaPanggilan}
            </h1>
            {formattedDate && (
              <p style={{ color: theme.colors.textMuted }} className="text-xs sm:text-sm font-medium tracking-[0.25em]">
                {formattedDate}
              </p>
            )}
            <div className="h-0.5 w-24 mx-auto rounded-full" style={{ backgroundColor: accentColor }} />
          </div>
        </motion.div>
      ) : (
        /* 5. MEDALLION LAYOUT (Classic Royal / Jawa / Floral Centered Medallion) */
        <motion.div {...animProps} className="z-10 my-auto py-4 space-y-4 max-w-full">
          <div className="space-y-2">
            <p
              style={{ color: theme.colors.textMuted }}
              className="text-[11px] sm:text-xs uppercase tracking-[0.22em] font-medium"
            >
              {labels.sectionTitle || dict.theWeddingOf}
            </p>
            <ThemeLandmark
              theme={theme}
              color={accentColor}
              className="mx-auto w-40 sm:w-52 h-20 sm:h-24 opacity-75"
            />
            <div
              style={{ color: accentColor }}
              className="w-40 sm:w-52 h-6 mx-auto"
              dangerouslySetInnerHTML={{ __html: theme.assets.dividerSvg }}
            />
          </div>

          {/* Mobile Portrait Frame */}
          <div
            style={{
              borderColor: accentColor,
              boxShadow: theme.shadow.card,
            }}
            className={`lg:hidden mx-auto p-1.5 border-2 overflow-hidden ${getPortraitFrameClasses(
              theme.assets.portraitFrameStyle
            )}`}
          >
            <SafeImage
              src={coverPhoto}
              alt="Mempelai"
              fallbackColors={[theme.colors.background, accentColor, theme.colors.text]}
              className="w-full h-full object-cover rounded-[inherit]"
            />
          </div>

          <div className="space-y-2 px-2 text-center">
            <h1
              style={{ fontFamily: theme.fonts.script, color: inkAccent }}
              className="text-4xl sm:text-6xl lg:text-7xl font-normal tracking-wide leading-tight break-words"
            >
              {config.mempelai.wanita.namaPanggilan}{' '}
              <span className="px-1 text-2xl sm:text-4xl font-serif">&amp;</span>{' '}
              {config.mempelai.pria.namaPanggilan}
            </h1>

            {formattedDate && (
              <p
                style={{ color: theme.colors.textMuted }}
                className="text-xs sm:text-sm font-medium tracking-[0.25em]"
              >
                {formattedDate}
              </p>
            )}
          </div>
        </motion.div>
      )}

      {/* Desktop "scroll down" Pill Bouncing Mouse Indicator */}
      <div className={`${embedded ? 'hidden' : 'hidden lg:flex'} flex-col items-center gap-2 pt-2 z-10`}>
        <button
          type="button"
          onClick={onOpen}
          className="flex flex-col items-center gap-2 group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-current rounded-full p-2"
          aria-label="Scroll down untuk melihat isi undangan"
        >
          <div className="w-6 h-10 rounded-full border-2 border-stone-500/60 flex items-start justify-center p-1 group-hover:border-stone-800 transition-colors">
            <div className="w-1.5 h-2.5 rounded-full bg-stone-600 animate-bounce" />
          </div>
          <span className="text-[11px] font-medium tracking-[0.2em] text-stone-600/80 lowercase group-hover:text-stone-900 transition-colors">
            scroll down
          </span>
        </button>
      </div>

      {/* Mobile / Embedded Bottom Guest Name Card & Open Button */}
      <motion.div
        {...animProps}
        style={{
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderRadius: theme.radius.card,
          boxShadow: theme.shadow.card,
        }}
        className={`${embedded ? '' : 'lg:hidden'} z-10 w-full max-w-xs sm:max-w-sm border p-4 sm:p-5 space-y-3`}
      >
        <p style={{ color: theme.colors.textMuted }} className="text-xs">
          {dict.kepadaYth}
        </p>
        <p className="text-base sm:text-lg font-medium break-words leading-snug">
          {guestName}
        </p>

        {!opened ? (
          <button
            type="button"
            onClick={onOpen}
            style={{
              backgroundColor: accentColor,
              color: theme.colors.accentContrast,
              borderRadius: theme.radius.button,
            }}
            className="w-full min-h-[44px] px-5 py-2.5 text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-2 transition-opacity hover:opacity-90 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-current"
          >
            <MailOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{dict.bukaUndangan}</span>
          </button>
        ) : (
          <p style={{ color: inkAccent }} className="text-xs font-medium pt-1">
            {dict.sudahDibuka} ↓
          </p>
        )}
      </motion.div>
    </section>
  );
};
