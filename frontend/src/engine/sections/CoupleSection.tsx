import React from 'react';
import { motion } from 'motion/react';
import { Heart, Sparkles, User, Award, ShieldCheck } from 'lucide-react';
import { getSectionMotionProps, SectionCommonProps } from './sectionMotion';
import { engineDictionaries } from '../i18n';
import { SafeImage } from '../../components/ui';
import { getAdatSubtype, getCoupleCulturalLabels } from '../layoutVariants';

export const CoupleSection: React.FC<SectionCommonProps> = ({
  config,
  theme,
  reducedMotion,
  embedded,
}) => {
  const { wanita, pria } = config.mempelai;
  if (!wanita?.namaLengkap && !pria?.namaLengkap) return null;

  const dict = engineDictionaries[config.bahasa || 'id'];
  const accentColor = config.tampilan.warnaAksen || theme.colors.accent;
  const headingFont = config.tampilan.fontJudul || theme.fonts.heading;
  const motionProps = getSectionMotionProps(theme.animationPreset, reducedMotion);

  const kat = theme.kategori;
  const adat = getAdatSubtype(theme);
  const labels = getCoupleCulturalLabels(theme);

  const isAdat = kat === 'Adat Nusantara';
  const isMinimal = kat === 'Minimalis';
  const isLuxury = kat === 'Luxury';
  const isVintage = kat === 'Vintage';
  const isAnimasi = kat === 'Animasi & Game';
  const isFloral = kat === 'Floral & Elegan';

  const renderCoupleSeparator = () => (
    <div
      className={`${embedded ? 'flex' : 'flex md:hidden'} items-center justify-center py-2 sm:py-3`}
      aria-hidden="true"
    >
      <div className="h-px w-12 sm:w-16 bg-current opacity-25" />
      <span
        style={{ fontFamily: theme.fonts.script, color: accentColor }}
        className="px-3.5 text-3xl sm:text-4xl leading-none select-none"
      >
        &amp;
      </span>
      <div className="h-px w-12 sm:w-16 bg-current opacity-25" />
    </div>
  );

  return (
    <section
      id="section-couple"
      style={{
        backgroundColor: theme.colors.background,
        color: theme.colors.text,
      }}
      className="py-16 sm:py-24 px-4 sm:px-8 text-center"
    >
      <motion.div {...motionProps} className="w-full max-w-5xl lg:max-w-6xl mx-auto space-y-10 sm:space-y-14">
        {/* Quote / Ayat if provided */}
        {config.teksKustom.kutipan && (
          <blockquote
            style={{
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              borderRadius: isMinimal ? '8px' : theme.radius.card,
              boxShadow: isMinimal ? 'none' : theme.shadow.card,
            }}
            className={`p-6 sm:p-10 border space-y-3 w-full max-w-3xl sm:max-w-4xl mx-auto rounded-2xl shadow-sm ${
              isMinimal ? 'border-l-4' : ''
            }`}
          >
            <p
              style={{ color: theme.colors.textMuted }}
              className="text-sm sm:text-base lg:text-lg italic leading-relaxed"
            >
              &ldquo;{config.teksKustom.kutipan}&rdquo;
            </p>
            {config.teksKustom.sumberKutipan && (
              <footer
                style={{ color: accentColor }}
                className="text-xs sm:text-sm font-semibold tracking-wide pt-1"
              >
                {config.teksKustom.sumberKutipan}
              </footer>
            )}
          </blockquote>
        )}

        {/* Heading & Opening Greeting */}
        <div className="space-y-4">
          <div
            style={{ color: accentColor }}
            className="w-40 sm:w-52 h-6 mx-auto"
            dangerouslySetInnerHTML={{ __html: theme.assets.dividerSvg }}
          />

          <div className="space-y-1.5">
            {labels.sectionTitle && (
              <span
                style={{ color: accentColor }}
                className="text-xs sm:text-sm font-semibold tracking-[0.25em] uppercase"
              >
                {labels.sectionTitle}
              </span>
            )}
            <h2
              style={{ fontFamily: headingFont }}
              className="text-3xl sm:text-5xl lg:text-6xl font-semibold tracking-tight"
            >
              {dict.mempelaiJudul}
            </h2>
          </div>

          {config.teksKustom.salamPembuka && (
            <p
              style={{ color: theme.colors.textMuted }}
              className="text-sm sm:text-base leading-relaxed max-w-2xl mx-auto"
            >
              {config.teksKustom.salamPembuka}
            </p>
          )}
        </div>

        {/* ============================================================== */}
        {/* 6 ARSITEKTUR LAYOUT MEMPELAI SESUAI KATEGORI & ADAT            */}
        {/* ============================================================== */}

        {isMinimal ? (
          /* 1. MINIMALIS: Asymmetrical Editorial 2-Column with Hairline Accents */
          <div className={`grid gap-8 text-left mx-auto pt-4 ${embedded ? 'grid-cols-1 max-w-sm sm:max-w-md' : 'grid-cols-1 md:grid-cols-2 max-w-2xl'}`}>
            {/* Mempelai Wanita */}
            <div className="border-t-2 pt-4 space-y-4" style={{ borderColor: accentColor }}>
              <span className="text-[11px] font-mono tracking-widest text-ink-muted">
                {labels.badgeWanita || '01 / BRIDE'}
              </span>
              <div className="w-full aspect-[4/5] rounded-lg overflow-hidden bg-stone-100 shadow-sm">
                <SafeImage
                  src={wanita.foto}
                  alt={wanita.namaLengkap}
                  fallbackColors={[theme.colors.background, accentColor, theme.colors.text]}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="space-y-1">
                <h3 style={{ fontFamily: headingFont }} className="text-xl font-semibold text-ink break-normal">
                  {wanita.namaLengkap}
                </h3>
                <p style={{ color: accentColor }} className="text-sm font-serif italic">
                  {wanita.namaPanggilan}
                </p>
                <p style={{ color: theme.colors.textMuted }} className="text-xs leading-relaxed pt-1">
                  {wanita.orangTua}
                </p>
                {wanita.instagram && (
                  <p className="text-xs font-mono text-ink-muted pt-2">{wanita.instagram}</p>
                )}
              </div>
            </div>

            {renderCoupleSeparator()}

            {/* Mempelai Pria */}
            <div className="border-t-2 pt-4 space-y-4" style={{ borderColor: accentColor }}>
              <span className="text-[11px] font-mono tracking-widest text-ink-muted">
                {labels.badgePria || '02 / GROOM'}
              </span>
              <div className="w-full aspect-[4/5] rounded-lg overflow-hidden bg-stone-100 shadow-sm">
                <SafeImage
                  src={pria.foto}
                  alt={pria.namaLengkap}
                  fallbackColors={[theme.colors.background, accentColor, theme.colors.text]}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="space-y-1">
                <h3 style={{ fontFamily: headingFont }} className="text-xl font-semibold text-ink break-normal">
                  {pria.namaLengkap}
                </h3>
                <p style={{ color: accentColor }} className="text-sm font-serif italic">
                  {pria.namaPanggilan}
                </p>
                <p style={{ color: theme.colors.textMuted }} className="text-xs leading-relaxed pt-1">
                  {pria.orangTua}
                </p>
                {pria.instagram && (
                  <p className="text-xs font-mono text-ink-muted pt-2">{pria.instagram}</p>
                )}
              </div>
            </div>
          </div>
        ) : isVintage ? (
          /* 2. VINTAGE: Polaroid Scrapbook Style with Tape & Rotation */
          <div className={`grid gap-8 mx-auto pt-4 ${embedded ? 'grid-cols-1 max-w-sm sm:max-w-md' : 'grid-cols-1 md:grid-cols-2 max-w-2xl'}`}>
            {/* Wanita Polaroid */}
            <div className="bg-white p-4 pb-6 rounded-sm shadow-md border border-stone-200 rotate-[-1.5deg] space-y-3 transition-transform hover:rotate-0">
              <div className="w-16 h-4 bg-amber-100/80 mx-auto -mt-6 rounded-xs shadow-xs border border-amber-200" />
              <div className="aspect-[4/5] w-full overflow-hidden bg-stone-100">
                <SafeImage
                  src={wanita.foto}
                  alt={wanita.namaLengkap}
                  fallbackColors={[theme.colors.background, accentColor, theme.colors.text]}
                  className="w-full h-full object-cover sepia-[0.15]"
                />
              </div>
              <div className="text-center pt-2 space-y-1">
                <span className="text-[10px] uppercase font-mono tracking-widest text-stone-500">
                  {labels.wanita}
                </span>
                <p style={{ fontFamily: theme.fonts.script, color: accentColor }} className="text-2xl">
                  {wanita.namaPanggilan}
                </p>
                <h3 style={{ fontFamily: headingFont }} className="text-base font-semibold text-stone-800 break-normal">
                  {wanita.namaLengkap}
                </h3>
                <p className="text-xs text-stone-500">{wanita.orangTua}</p>
                {wanita.instagram && <p className="text-xs text-stone-600 font-mono">{wanita.instagram}</p>}
              </div>
            </div>

            {renderCoupleSeparator()}

            {/* Pria Polaroid */}
            <div className="bg-white p-4 pb-6 rounded-sm shadow-md border border-stone-200 rotate-[1.5deg] space-y-3 transition-transform hover:rotate-0">
              <div className="w-16 h-4 bg-amber-100/80 mx-auto -mt-6 rounded-xs shadow-xs border border-amber-200" />
              <div className="aspect-[4/5] w-full overflow-hidden bg-stone-100">
                <SafeImage
                  src={pria.foto}
                  alt={pria.namaLengkap}
                  fallbackColors={[theme.colors.background, accentColor, theme.colors.text]}
                  className="w-full h-full object-cover sepia-[0.15]"
                />
              </div>
              <div className="text-center pt-2 space-y-1">
                <span className="text-[10px] uppercase font-mono tracking-widest text-stone-500">
                  {labels.pria}
                </span>
                <p style={{ fontFamily: theme.fonts.script, color: accentColor }} className="text-2xl">
                  {pria.namaPanggilan}
                </p>
                <h3 style={{ fontFamily: headingFont }} className="text-base font-semibold text-stone-800 break-normal">
                  {pria.namaLengkap}
                </h3>
                <p className="text-xs text-stone-500">{pria.orangTua}</p>
                {pria.instagram && <p className="text-xs text-stone-600 font-mono">{pria.instagram}</p>}
              </div>
            </div>
          </div>
        ) : isAnimasi ? (
          /* 3. ANIMASI & GAME: RPG Character Stat Cards */
          <div className={`grid gap-6 mx-auto pt-2 ${embedded ? 'grid-cols-1 max-w-sm sm:max-w-md' : 'grid-cols-1 md:grid-cols-2 max-w-2xl'}`}>
            {/* Player 1 Wanita */}
            <div
              style={{
                backgroundColor: theme.colors.surface,
                borderColor: accentColor,
                borderRadius: '24px',
                boxShadow: theme.shadow.floating,
              }}
              className="p-6 border-2 relative overflow-hidden space-y-4"
            >
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500 text-white text-[11px] font-bold tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{labels.badgeWanita || 'PLAYER 1 • BRIDE'}</span>
              </div>
              <div className="w-28 h-28 mx-auto rounded-2xl overflow-hidden border-3 border-rose-300 shadow-md">
                <SafeImage
                  src={wanita.foto}
                  alt={wanita.namaLengkap}
                  fallbackColors={[theme.colors.background, accentColor, theme.colors.text]}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="space-y-1">
                <p style={{ fontFamily: theme.fonts.script, color: accentColor }} className="text-3xl">
                  {wanita.namaPanggilan}
                </p>
                <h3 style={{ fontFamily: headingFont }} className="text-lg font-bold break-normal">
                  {wanita.namaLengkap}
                </h3>
                <p style={{ color: theme.colors.textMuted }} className="text-xs">
                  {wanita.orangTua}
                </p>
                {wanita.instagram && (
                  <span className="inline-block px-2.5 py-0.5 rounded-md bg-stone-100 text-xs font-mono font-medium text-stone-700 mt-2">
                    {wanita.instagram}
                  </span>
                )}
              </div>
            </div>

            {renderCoupleSeparator()}

            {/* Player 2 Pria */}
            <div
              style={{
                backgroundColor: theme.colors.surface,
                borderColor: accentColor,
                borderRadius: '24px',
                boxShadow: theme.shadow.floating,
              }}
              className="p-6 border-2 relative overflow-hidden space-y-4"
            >
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500 text-white text-[11px] font-bold tracking-wider">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{labels.badgePria || 'PLAYER 2 • GROOM'}</span>
              </div>
              <div className="w-28 h-28 mx-auto rounded-2xl overflow-hidden border-3 border-blue-300 shadow-md">
                <SafeImage
                  src={pria.foto}
                  alt={pria.namaLengkap}
                  fallbackColors={[theme.colors.background, accentColor, theme.colors.text]}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="space-y-1">
                <p style={{ fontFamily: theme.fonts.script, color: accentColor }} className="text-3xl">
                  {pria.namaPanggilan}
                </p>
                <h3 style={{ fontFamily: headingFont }} className="text-lg font-bold break-normal">
                  {pria.namaLengkap}
                </h3>
                <p style={{ color: theme.colors.textMuted }} className="text-xs">
                  {pria.orangTua}
                </p>
                {pria.instagram && (
                  <span className="inline-block px-2.5 py-0.5 rounded-md bg-stone-100 text-xs font-mono font-medium text-stone-700 mt-2">
                    {pria.instagram}
                  </span>
                )}
              </div>
            </div>
          </div>
        ) : isLuxury ? (
          /* 4. LUXURY: Opulent Double-Border Cards with Monogram Seal */
          <div className={`grid gap-8 lg:gap-12 w-full mx-auto pt-4 ${embedded ? 'grid-cols-1 max-w-sm sm:max-w-md' : 'grid-cols-1 md:grid-cols-2 max-w-4xl lg:max-w-5xl'}`}>
            {/* Wanita Luxury */}
            <div
              style={{
                backgroundColor: theme.colors.surface,
                borderColor: accentColor,
                borderRadius: '24px',
                boxShadow: theme.shadow.floating,
              }}
              className="p-6 sm:p-10 md:p-12 border-2 outline outline-1 sm:outline-2 outline-offset-4 sm:outline-offset-8 outline-amber-500/30 space-y-5 sm:space-y-6"
            >
              <div className="flex justify-center">
                <span className="px-4 py-1 rounded-full border border-amber-500/40 text-xs tracking-[0.25em] uppercase text-amber-500 font-medium">
                  {labels.wanita}
                </span>
              </div>
              <div className="w-40 h-40 sm:w-52 sm:h-52 mx-auto rounded-full p-2 border-2 border-amber-500/50 shadow-2xl">
                <SafeImage
                  src={wanita.foto}
                  alt={wanita.namaLengkap}
                  fallbackColors={[theme.colors.background, accentColor, theme.colors.text]}
                  className="w-full h-full object-cover rounded-full"
                />
              </div>
              <div className="space-y-2">
                <p style={{ fontFamily: theme.fonts.script, color: accentColor }} className="text-4xl sm:text-5xl">
                  {wanita.namaPanggilan}
                </p>
                <h3 style={{ fontFamily: headingFont }} className="text-xl sm:text-2xl font-bold tracking-wide break-normal">
                  {wanita.namaLengkap}
                </h3>
                <p style={{ color: theme.colors.textMuted }} className="text-sm sm:text-base leading-relaxed max-w-sm mx-auto">
                  {wanita.orangTua}
                </p>
                {wanita.instagram && (
                  <p style={{ color: accentColor }} className="text-xs sm:text-sm font-medium pt-2">
                    {wanita.instagram}
                  </p>
                )}
              </div>
            </div>

            {renderCoupleSeparator()}

            {/* Pria Luxury */}
            <div
              style={{
                backgroundColor: theme.colors.surface,
                borderColor: accentColor,
                borderRadius: '24px',
                boxShadow: theme.shadow.floating,
              }}
              className="p-6 sm:p-10 md:p-12 border-2 outline outline-1 sm:outline-2 outline-offset-4 sm:outline-offset-8 outline-amber-500/30 space-y-5 sm:space-y-6"
            >
              <div className="flex justify-center">
                <span className="px-4 py-1 rounded-full border border-amber-500/40 text-xs tracking-[0.25em] uppercase text-amber-500 font-medium">
                  {labels.pria}
                </span>
              </div>
              <div className="w-40 h-40 sm:w-52 sm:h-52 mx-auto rounded-full p-2 border-2 border-amber-500/50 shadow-2xl">
                <SafeImage
                  src={pria.foto}
                  alt={pria.namaLengkap}
                  fallbackColors={[theme.colors.background, accentColor, theme.colors.text]}
                  className="w-full h-full object-cover rounded-full"
                />
              </div>
              <div className="space-y-2">
                <p style={{ fontFamily: theme.fonts.script, color: accentColor }} className="text-4xl sm:text-5xl">
                  {pria.namaPanggilan}
                </p>
                <h3 style={{ fontFamily: headingFont }} className="text-xl sm:text-2xl font-bold tracking-wide break-normal">
                  {pria.namaLengkap}
                </h3>
                <p style={{ color: theme.colors.textMuted }} className="text-sm sm:text-base leading-relaxed max-w-sm mx-auto">
                  {pria.orangTua}
                </p>
                {pria.instagram && (
                  <p style={{ color: accentColor }} className="text-xs sm:text-sm font-medium pt-2">
                    {pria.instagram}
                  </p>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* 5. ADAT NUSANTARA & FLORAL: Cultural Framed Presentation with Traditional Honorifics */
          <div className={`grid gap-8 lg:gap-12 w-full mx-auto pt-4 ${embedded ? 'grid-cols-1 max-w-sm sm:max-w-md' : 'grid-cols-1 md:grid-cols-2 max-w-4xl lg:max-w-5xl'}`}>
            {/* Mempelai Wanita */}
            <div
              style={{
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
                borderRadius: theme.radius.card,
                boxShadow: theme.shadow.card,
              }}
              className="p-6 sm:p-8 md:p-10 border space-y-4 sm:space-y-5 relative rounded-3xl"
            >
              {labels.badgeWanita && (
                <div className="flex justify-center">
                  <span
                    style={{ backgroundColor: theme.colors.accentSoft, color: accentColor }}
                    className="inline-flex items-center justify-center px-4 py-1 rounded-full text-xs font-semibold tracking-wider uppercase border border-current/20 text-center max-w-full"
                  >
                    {labels.wanita} • {labels.badgeWanita}
                  </span>
                </div>
              )}

              {/* Cultural Portrait Frame Style */}
              <div
                style={{ borderColor: accentColor }}
                className={`w-40 h-52 sm:w-48 sm:h-64 mx-auto overflow-hidden border-2 p-1.5 shadow-lg ${
                  theme.assets.portraitFrameStyle === 'arch'
                    ? 'rounded-t-full rounded-b-2xl'
                    : theme.assets.portraitFrameStyle === 'octagon'
                    ? 'rounded-[32px]'
                    : theme.assets.portraitFrameStyle === 'oval'
                    ? 'rounded-full'
                    : 'rounded-2xl'
                }`}
              >
                <SafeImage
                  src={wanita.foto}
                  alt={wanita.namaLengkap}
                  fallbackColors={[theme.colors.background, accentColor, theme.colors.text]}
                  className="w-full h-full object-cover rounded-[inherit]"
                />
              </div>

              <div className="space-y-1.5 sm:space-y-2">
                <p style={{ fontFamily: theme.fonts.script, color: accentColor }} className="text-3xl sm:text-4xl">
                  {wanita.namaPanggilan}
                </p>
                <h3
                  style={{ fontFamily: headingFont }}
                  className="text-xl sm:text-2xl font-bold tracking-tight break-normal overflow-wrap-normal"
                >
                  {wanita.namaLengkap}
                </h3>
                <p style={{ color: theme.colors.textMuted }} className="text-xs sm:text-sm leading-relaxed max-w-xs sm:max-w-sm mx-auto">
                  {wanita.orangTua}
                </p>
                {wanita.instagram && (
                  <p style={{ color: accentColor }} className="text-xs sm:text-sm font-medium pt-1">
                    {wanita.instagram}
                  </p>
                )}
              </div>
            </div>

            {renderCoupleSeparator()}

            {/* Mempelai Pria */}
            <div
              style={{
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
                borderRadius: theme.radius.card,
                boxShadow: theme.shadow.card,
              }}
              className="p-6 sm:p-8 md:p-10 border space-y-4 sm:space-y-5 relative rounded-3xl"
            >
              {labels.badgePria && (
                <div className="flex justify-center">
                  <span
                    style={{ backgroundColor: theme.colors.accentSoft, color: accentColor }}
                    className="inline-flex items-center justify-center px-4 py-1 rounded-full text-xs font-semibold tracking-wider uppercase border border-current/20 text-center max-w-full"
                  >
                    {labels.pria} • {labels.badgePria}
                  </span>
                </div>
              )}

              {/* Cultural Portrait Frame Style */}
              <div
                style={{ borderColor: accentColor }}
                className={`w-40 h-52 sm:w-48 sm:h-64 mx-auto overflow-hidden border-2 p-1.5 shadow-lg ${
                  theme.assets.portraitFrameStyle === 'arch'
                    ? 'rounded-t-full rounded-b-2xl'
                    : theme.assets.portraitFrameStyle === 'octagon'
                    ? 'rounded-[32px]'
                    : theme.assets.portraitFrameStyle === 'oval'
                    ? 'rounded-full'
                    : 'rounded-2xl'
                }`}
              >
                <SafeImage
                  src={pria.foto}
                  alt={pria.namaLengkap}
                  fallbackColors={[theme.colors.background, accentColor, theme.colors.text]}
                  className="w-full h-full object-cover rounded-[inherit]"
                />
              </div>

              <div className="space-y-1.5 sm:space-y-2">
                <p style={{ fontFamily: theme.fonts.script, color: accentColor }} className="text-3xl sm:text-4xl">
                  {pria.namaPanggilan}
                </p>
                <h3
                  style={{ fontFamily: headingFont }}
                  className="text-xl sm:text-2xl font-bold tracking-tight break-normal overflow-wrap-normal"
                >
                  {pria.namaLengkap}
                </h3>
                <p style={{ color: theme.colors.textMuted }} className="text-xs sm:text-sm leading-relaxed max-w-xs sm:max-w-sm mx-auto">
                  {pria.orangTua}
                </p>
                {pria.instagram && (
                  <p style={{ color: accentColor }} className="text-xs sm:text-sm font-medium pt-1">
                    {pria.instagram}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </section>
  );
};

export default CoupleSection;
