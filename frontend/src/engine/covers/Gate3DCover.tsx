import React, { useEffect, useState } from 'react';
import { primaryButtonStyle } from '../../themes/button';
import { MailOpen } from 'lucide-react';
import { CoverProps } from './registry';
import { engineDictionaries } from '../i18n';
import { formatTanggalLengkap } from '../../lib/date';
import { SafeImage } from '../../components/ui';
import { ThemeBorder, ThemeLandmark } from '../ThemeOrnaments';
import { useInkAccent } from '../contrastInk';

/**
 * Varian Sampul 2: "gate3d" (CSS 3D tanpa library 3D eksternal)
 * Dua tahap, seperti membuka gerbang sungguhan:
 *  1. Tamu mengetuk gerbang (tombol terlihat di tengah daun pintu) → kedua daun pintu
 *     berputar terbuka pada rotateY, kamera maju sedikit, sampul muncul dari baliknya.
 *     Setelah animasi selesai daun pintu dilepas dari DOM agar tidak menutupi sampul.
 *  2. Tombol "Buka Undangan" pada kartu tamu membuka isi undangan.
 */
const GATE_SWING_MS = 950;

export const Gate3DCover: React.FC<CoverProps> = ({
  config,
  theme,
  guestName,
  onOpen,
  opened,
  reducedMotion,
}) => {
  const [gateSwinging, setGateSwinging] = useState(opened);
  // Daun pintu dilepas setelah terbuka penuh supaya tidak tersisa menutupi sampul.
  const [gateRemoved, setGateRemoved] = useState(opened);

  const dict = engineDictionaries[config.bahasa || 'id'];
  const accentColor = config.tampilan.warnaAksen || theme.colors.accent;
  // Aksen tema dipilih demi karakter budaya, bukan keterbacaan; varian ini untuk TEKS.
  const inkAccent = useInkAccent(accentColor, theme.colors.background);
  const headingFont = config.tampilan.fontJudul || theme.fonts.heading;
  const coverPhoto =
    config.fotoSampul || config.galeri[0]?.url || config.mempelai.wanita.foto || config.mempelai.pria.foto;

  const isGateOpen = opened || gateSwinging;

  useEffect(() => {
    if (!isGateOpen || gateRemoved) return;
    const t = window.setTimeout(() => setGateRemoved(true), reducedMotion ? 260 : GATE_SWING_MS + 50);
    return () => window.clearTimeout(t);
  }, [isGateOpen, gateRemoved, reducedMotion]);

  const handleOpenGate = () => {
    setGateSwinging(true);
  };

  return (
    <section
      id="section-cover"
      style={{
        backgroundColor: theme.colors.background,
        backgroundImage: theme.assets.backgroundPatternCss,
        color: theme.colors.text,
        perspective: '1200px',
      }}
      className="relative min-h-[100dvh] w-full flex flex-col items-center justify-between px-4 sm:px-6 py-5 sm:py-8 md:py-10 text-center overflow-y-auto no-scrollbar scrollbar-none"
    >
      <ThemeBorder theme={theme} color={accentColor} className="opacity-70" />

      {/* Inner Sanctuary (Camera advances slightly when gate swings open) */}
      <div
        style={{
          transform:
            isGateOpen && !reducedMotion
              ? 'scale(1.04) translateZ(28px)'
              : 'scale(1) translateZ(0px)',
          transition: reducedMotion
            ? 'none'
            : 'transform 900ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        className="relative z-10 flex-1 w-full max-w-md mx-auto flex flex-col items-center justify-between py-2"
      >
        <div className="space-y-2">
          <p
            style={{ color: theme.colors.textMuted }}
            className="text-[11px] sm:text-xs uppercase tracking-[0.22em] font-medium"
          >
            {dict.theWeddingOf}
          </p>
          {/* Siluet rumah adat sebagai mahkota di atas ornamen pemisah */}
          <ThemeLandmark
            theme={theme}
            color={accentColor}
            className="mx-auto w-40 sm:w-52 h-20 sm:h-24 opacity-70"
          />
          <div
            style={{ color: accentColor }}
            className="w-40 sm:w-52 h-6 mx-auto"
            dangerouslySetInnerHTML={{ __html: theme.assets.dividerSvg }}
          />
        </div>

        {/* Couple Portrait & Names Revealed Behind Gate */}
        <div className="my-3 sm:my-4 space-y-3 sm:space-y-4 max-w-full">
          <div
            style={{
              borderColor: accentColor,
              boxShadow: theme.shadow.card,
            }}
            className="w-36 h-48 sm:w-48 sm:h-60 mx-auto rounded-t-full rounded-b-2xl border-2 p-1.5 overflow-hidden"
          >
            <SafeImage
              src={coverPhoto}
              alt={`${config.mempelai.wanita.namaPanggilan} & ${config.mempelai.pria.namaPanggilan}`}
              fallbackColors={[theme.colors.background, accentColor, theme.colors.text]}
              className="w-full h-full object-cover rounded-t-full rounded-b-xl"
            />
          </div>

          <div className="space-y-1.5 px-2">
            <h1
              style={{ fontFamily: headingFont }}
              className="text-3xl sm:text-5xl font-medium tracking-tight leading-tight break-words"
            >
              {config.mempelai.wanita.namaPanggilan}{' '}
              <span
                style={{ fontFamily: theme.fonts.script, color: inkAccent }}
                className="font-normal px-1"
              >
                {dict.dan}
              </span>{' '}
              {config.mempelai.pria.namaPanggilan}
            </h1>

            {config.acara[0] && (
              <p
                style={{ color: theme.colors.textMuted }}
                className="text-xs sm:text-sm font-medium"
              >
                {formatTanggalLengkap(config.acara[0].tanggal, config.bahasa)}
              </p>
            )}
          </div>
        </div>

        {/* Bottom Guest Card */}
        <div
          style={{
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
            borderRadius: theme.radius.card,
            boxShadow: theme.shadow.card,
          }}
          className="w-full max-w-xs sm:max-w-sm border p-4 sm:p-5 space-y-3"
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
              tabIndex={isGateOpen ? 0 : -1}
              style={primaryButtonStyle(theme, accentColor)}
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
        </div>
      </div>

      {/* Two 3D Gate Doors Overlay (Left & Right Wings) */}
      {!gateRemoved && (
      <div
        style={{ perspective: '1200px', transformStyle: 'preserve-3d' }}
        className={`absolute inset-0 z-20 flex overflow-hidden ${isGateOpen ? 'pointer-events-none' : ''}`}
      >
        {/* Left Gate Door */}
        <div
          style={{
            backgroundColor: theme.colors.surfaceElevated,
            borderColor: accentColor,
            transformOrigin: 'left center',
            transform: isGateOpen ? 'rotateY(-105deg)' : 'rotateY(0deg)',
            opacity: isGateOpen ? 0 : 0.97,
            transition: reducedMotion
              ? 'opacity 250ms ease'
              : `transform ${GATE_SWING_MS}ms cubic-bezier(0.22, 1, 0.36, 1), opacity ${GATE_SWING_MS}ms ease-in`,
          }}
          aria-hidden="true"
          className="w-1/2 h-full border-r-2 flex flex-col items-end justify-center pr-3 sm:pr-6 shadow-2xl"
        >
          <svg
            viewBox="0 0 140 360"
            fill="none"
            style={{ color: inkAccent }}
            className="w-24 sm:w-32 h-72 opacity-80"
          >
            <path
              d="M138 20C75 20 24 80 24 160V340H138"
              stroke="currentColor"
              strokeWidth="2"
            />
            <path
              d="M138 44C88 44 44 95 44 164V320H138"
              stroke="currentColor"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
            <circle cx="116" cy="180" r="10" stroke="currentColor" strokeWidth="2" />
          </svg>
        </div>

        {/* Right Gate Door */}
        <div
          style={{
            backgroundColor: theme.colors.surfaceElevated,
            borderColor: accentColor,
            transformOrigin: 'right center',
            transform: isGateOpen ? 'rotateY(105deg)' : 'rotateY(0deg)',
            opacity: isGateOpen ? 0 : 0.97,
            transition: reducedMotion
              ? 'opacity 250ms ease'
              : `transform ${GATE_SWING_MS}ms cubic-bezier(0.22, 1, 0.36, 1), opacity ${GATE_SWING_MS}ms ease-in`,
          }}
          aria-hidden="true"
          className="w-1/2 h-full border-l-2 flex flex-col items-start justify-center pl-3 sm:pl-6 shadow-2xl"
        >
          <svg
            viewBox="0 0 140 360"
            fill="none"
            style={{ color: inkAccent }}
            className="w-24 sm:w-32 h-72 opacity-80 scale-x-[-1]"
          >
            <path
              d="M138 20C75 20 24 80 24 160V340H138"
              stroke="currentColor"
              strokeWidth="2"
            />
            <path
              d="M138 44C88 44 44 95 44 164V320H138"
              stroke="currentColor"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
            <circle cx="116" cy="180" r="10" stroke="currentColor" strokeWidth="2" />
          </svg>
        </div>

        {/* Tombol ketuk gerbang — terlihat di atas daun pintu selama gerbang tertutup */}
        <div
          style={{
            opacity: isGateOpen ? 0 : 1,
            transition: reducedMotion ? 'none' : 'opacity 300ms ease',
          }}
          className="absolute inset-x-0 bottom-[12%] flex flex-col items-center gap-3 px-6"
        >
          <p
            style={{ fontFamily: headingFont, color: theme.colors.text }}
            className="text-2xl sm:text-3xl font-medium tracking-tight text-center break-words"
          >
            {config.mempelai.wanita.namaPanggilan}{' '}
            <span style={{ fontFamily: theme.fonts.script, color: inkAccent }}>{dict.dan}</span>{' '}
            {config.mempelai.pria.namaPanggilan}
          </p>
          <button
            type="button"
            onClick={handleOpenGate}
            disabled={isGateOpen}
            style={primaryButtonStyle(theme, accentColor)}
            className="min-h-[48px] px-7 py-3 text-sm font-medium inline-flex items-center justify-center gap-2 shadow-lg transition-opacity hover:opacity-90 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-current"
          >
            <MailOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{dict.ketukBukaGerbang}</span>
          </button>
        </div>
      </div>
      )}
    </section>
  );
};
