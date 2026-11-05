import React from 'react';
import { motion } from 'motion/react';
import { MailOpen } from 'lucide-react';
import { CoverProps } from './registry';
import { engineDictionaries } from '../i18n';
import { formatTanggalLengkap } from '../../lib/date';
import { SafeImage } from '../../components/ui';

function getPortraitFrameClasses(style: string, embedded: boolean = false): string {
  if (embedded) {
    switch (style) {
      case 'oval':
        return 'rounded-full w-28 h-36';
      case 'octagon':
        return 'rounded-[20px] w-28 h-36';
      case 'rectangle':
        return 'rounded-xl w-28 h-36';
      case 'arch':
      default:
        return 'rounded-t-full rounded-b-xl w-28 h-36';
    }
  }
  switch (style) {
    case 'oval':
      return 'rounded-full w-36 h-48 sm:w-48 sm:h-60';
    case 'octagon':
      return 'rounded-[24px] w-36 h-48 sm:w-48 sm:h-60';
    case 'rectangle':
      return 'rounded-2xl w-36 h-48 sm:w-48 sm:h-60';
    case 'arch':
    default:
      return 'rounded-t-full rounded-b-2xl w-36 h-48 sm:w-48 sm:h-60';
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
  const headingFont = config.tampilan.fontJudul || theme.fonts.heading;
  const coverPhoto =
    config.galeri[0]?.url || config.mempelai.wanita.foto || config.mempelai.pria.foto;

  const animProps = reducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 14 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
      };

  return (
    <section
      id="section-cover"
      style={{
        backgroundColor: theme.colors.background,
        backgroundImage: theme.assets.backgroundPatternCss,
        color: theme.colors.text,
      }}
      className={`relative ${
        embedded ? 'min-h-full py-3 px-3' : 'min-h-[100dvh] py-5 sm:py-8 md:py-10 px-4 sm:px-6'
      } w-full flex flex-col items-center justify-between text-center overflow-y-auto no-scrollbar scrollbar-none`}
    >
      {/* Decorative Theme SVG Corners */}
      <div
        style={{ color: accentColor }}
        className={`pointer-events-none absolute top-2 left-2 ${embedded ? 'w-8 h-8' : 'w-12 h-12 sm:w-16 sm:h-16'} opacity-70`}
        dangerouslySetInnerHTML={{ __html: theme.assets.cornerSvg }}
      />
      <div
        style={{ color: accentColor }}
        className={`pointer-events-none absolute top-2 right-2 ${embedded ? 'w-8 h-8' : 'w-12 h-12 sm:w-16 sm:h-16'} opacity-70 scale-x-[-1]`}
        dangerouslySetInnerHTML={{ __html: theme.assets.cornerSvg }}
      />

      {/* Top Kicker & Divider */}
      <motion.div {...animProps} className={`z-10 ${embedded ? 'space-y-1 pt-1' : 'space-y-2 pt-2'}`}>
        <p
          style={{ color: theme.colors.textMuted }}
          className={`${embedded ? 'text-[10px]' : 'text-[11px] sm:text-xs'} uppercase tracking-[0.22em] font-medium`}
        >
          {dict.theWeddingOf}
        </p>
        <div
          style={{ color: accentColor }}
          className={`${embedded ? 'w-28 h-4' : 'w-40 sm:w-52 h-6'} mx-auto`}
          dangerouslySetInnerHTML={{ __html: theme.assets.dividerSvg }}
        />
      </motion.div>

      {/* Center Portrait & Couple Names */}
      <motion.div {...animProps} className={`z-10 ${embedded ? 'my-2 space-y-2' : 'my-4 sm:my-6 space-y-4'} max-w-full`}>
        <div
          style={{
            borderColor: accentColor,
            boxShadow: theme.shadow.card,
          }}
          className={`mx-auto p-1.5 border-2 overflow-hidden ${getPortraitFrameClasses(
            theme.assets.portraitFrameStyle,
            embedded
          )}`}
        >
          <SafeImage
            src={coverPhoto}
            alt={`${config.mempelai.wanita.namaPanggilan} & ${config.mempelai.pria.namaPanggilan}`}
            fallbackColors={[theme.colors.background, accentColor, theme.colors.text]}
            className="w-full h-full object-cover rounded-[inherit]"
          />
        </div>

        <div className="space-y-1 px-2">
          <h1
            style={{ fontFamily: headingFont }}
            className={`${embedded ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-5xl'} font-semibold tracking-tight leading-tight break-words`}
          >
            {config.mempelai.wanita.namaPanggilan}{' '}
            <span
              style={{ fontFamily: theme.fonts.script, color: accentColor }}
              className="font-normal px-1"
            >
              {dict.dan}
            </span>{' '}
            {config.mempelai.pria.namaPanggilan}
          </h1>

          {config.acara[0] && (
            <p
              style={{ color: theme.colors.textMuted }}
              className={`${embedded ? 'text-[11px]' : 'text-xs sm:text-sm'} font-medium`}
            >
              {formatTanggalLengkap(config.acara[0].tanggal, config.bahasa)}
            </p>
          )}
        </div>
      </motion.div>

      {/* Bottom Guest Name Card & Open Button */}
      <motion.div
        {...animProps}
        style={{
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderRadius: theme.radius.card,
          boxShadow: theme.shadow.card,
        }}
        className={`z-10 w-full ${embedded ? 'max-w-[260px] p-2.5 space-y-1.5' : 'max-w-xs sm:max-w-sm p-4 sm:p-5 space-y-3'} border`}
      >
        <p style={{ color: theme.colors.textMuted }} className="text-[10px] sm:text-xs">
          {dict.kepadaYth}
        </p>
        <p className={`${embedded ? 'text-xs sm:text-sm' : 'text-base sm:text-lg'} font-semibold break-words leading-snug`}>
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
            className={`w-full ${embedded ? 'min-h-[38px] py-2 text-xs' : 'min-h-[44px] py-2.5 text-xs sm:text-sm'} font-semibold inline-flex items-center justify-center gap-2 transition-opacity hover:opacity-90 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-current`}
          >
            <MailOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{dict.bukaUndangan}</span>
          </button>
        ) : (
          <p style={{ color: accentColor }} className="text-xs font-medium pt-0.5">
            {dict.sudahDibuka} ↓
          </p>
        )}
      </motion.div>
    </section>
  );
};
