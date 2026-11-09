import React, { Suspense, useEffect, useId, useRef, useState } from 'react';
import { MailOpen } from 'lucide-react';
import { CoverProps } from './registry';
import { engineDictionaries } from '../i18n';
import { formatTanggalLengkap } from '../../lib/date';
import { claimWebGLCanvasSlot, releaseWebGLCanvasSlot } from '../../lib/capability';
import { useAnimationPause } from '../../hooks/useAnimationPause';
import { ThemeBorder, ThemeLandmark } from '../ThemeOrnaments';
import { useInkAccent } from '../contrastInk';

// Lazy-load the Three.js / R3F bundle in a separate chunk
const LazyEnvelope3DCanvas = React.lazy(() => import('./Envelope3DCanvas'));

/**
 * Poster SVG statis amplop lilin yang dirender sejak frame pertama
 * agar LCP tidak menunggu unduhan bundle Three.js.
 */
const StaticEnvelopePoster: React.FC<{
  envelopeColor: string;
  accentColor: string;
  onClick: () => void;
}> = ({ envelopeColor, accentColor, onClick }) => (
  <div
    onClick={onClick}
    className="w-full h-48 sm:h-64 flex items-center justify-center cursor-pointer"
    role="img"
    aria-label="Ilustrasi amplop undangan"
  >
    <svg viewBox="0 0 320 220" fill="none" className="w-56 sm:w-72 h-auto drop-shadow-md">
      <rect
        x="20"
        y="30"
        width="280"
        height="160"
        rx="14"
        fill={envelopeColor}
        stroke={accentColor}
        strokeWidth="1.5"
      />
      <path
        d="M24 184L160 100L296 184"
        stroke={accentColor}
        strokeWidth="1.2"
        strokeOpacity="0.45"
      />
      <path
        d="M22 34L160 126L298 34"
        fill={envelopeColor}
        stroke={accentColor}
        strokeWidth="1.5"
      />
      <circle cx="160" cy="122" r="20" fill={accentColor} />
      <circle
        cx="160"
        cy="122"
        r="15"
        stroke="#FFFFFF"
        strokeWidth="1"
        strokeDasharray="2 2"
      />
    </svg>
  </div>
);

/**
 * Varian Sampul 3: "envelope3d" (React Three Fiber, dimuat lazy setelah interaktif)
 * Menampilkan poster statis di awal, menjaga batas 1 canvas WebGL per halaman,
 * dan otomatis membuka amplop 3D sebelum menggulir ke isi undangan.
 */
export const Envelope3DCover: React.FC<CoverProps> = ({
  config,
  theme,
  guestName,
  onOpen,
  opened,
  reducedMotion,
  disableWebGL = false,
}) => {
  const instanceId = useId();
  const containerRef = useRef<HTMLElement | null>(null);
  const isPaused = useAnimationPause(containerRef);

  const [readyFor3D, setReadyFor3D] = useState(false);
  const [hasCanvasSlot, setHasCanvasSlot] = useState(false);
  const [envelopeOpening, setEnvelopeOpening] = useState(opened);

  const dict = engineDictionaries[config.bahasa || 'id'];
  const accentColor = config.tampilan.warnaAksen || theme.colors.accent;
  // Aksen tema dipilih demi karakter budaya, bukan keterbacaan; varian ini untuk TEKS.
  const inkAccent = useInkAccent(accentColor, theme.colors.background);
  const headingFont = config.tampilan.fontJudul || theme.fonts.heading;

  // Defer loading 3D canvas until after initial paint / idle so LCP is immediate.
  // Skip completely when disableWebGL is true (e.g. inside Editor live preview).
  useEffect(() => {
    if (reducedMotion || disableWebGL) {
      setReadyFor3D(false);
      setHasCanvasSlot(false);
      return;
    }
    const slotGranted = claimWebGLCanvasSlot(instanceId);
    setHasCanvasSlot(slotGranted);

    const timer = window.setTimeout(() => {
      setReadyFor3D(true);
    }, 280);

    return () => {
      window.clearTimeout(timer);
      releaseWebGLCanvasSlot(instanceId);
    };
  }, [instanceId, reducedMotion, disableWebGL]);

  const handleOpenClick = () => {
    if (reducedMotion || !hasCanvasSlot) {
      setEnvelopeOpening(true);
      onOpen();
      return;
    }
    setEnvelopeOpening(true);
    window.setTimeout(() => {
      onOpen();
    }, 950);
  };

  const isEnvelopeOpen = opened || envelopeOpening;

  return (
    <section
      id="section-cover"
      ref={containerRef}
      style={{
        backgroundColor: theme.colors.background,
        backgroundImage: theme.assets.backgroundPatternCss,
        color: theme.colors.text,
      }}
      className="relative min-h-[100dvh] w-full flex flex-col items-center justify-between px-4 sm:px-6 py-5 sm:py-8 md:py-10 text-center overflow-y-auto no-scrollbar scrollbar-none"
    >
      <ThemeBorder theme={theme} color={accentColor} className="opacity-70" />

      {/* Top Header & Couple Names */}
      <div className="z-10 space-y-2 pt-2 max-w-full">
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
        <h1
          style={{ fontFamily: headingFont }}
          className="text-3xl sm:text-5xl font-semibold tracking-tight leading-tight pt-1 break-words"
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

      {/* Center 3D Envelope Viewport (with instant Static Poster fallback for LCP) */}
      <div className="z-10 w-full max-w-md my-2">
        {readyFor3D && hasCanvasSlot && !reducedMotion ? (
          <Suspense
            fallback={
              <StaticEnvelopePoster
                envelopeColor={theme.colors.surfaceElevated}
                accentColor={accentColor}
                onClick={handleOpenClick}
              />
            }
          >
            <LazyEnvelope3DCanvas
              isOpen={isEnvelopeOpen}
              paused={isPaused}
              envelopeColor={theme.colors.surfaceElevated}
              cardColor={theme.colors.background}
              accentColor={accentColor}
              onCardClick={handleOpenClick}
            />
          </Suspense>
        ) : (
          <StaticEnvelopePoster
            envelopeColor={theme.colors.surfaceElevated}
            accentColor={accentColor}
            onClick={handleOpenClick}
          />
        )}
      </div>

      {/* Bottom Guest Card & CTA */}
      <div
        style={{
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderRadius: theme.radius.card,
          boxShadow: theme.shadow.card,
        }}
        className="z-10 w-full max-w-xs sm:max-w-sm border p-4 sm:p-5 space-y-3"
      >
        <p style={{ color: theme.colors.textMuted }} className="text-xs">
          {dict.kepadaYth}
        </p>
        <p className="text-base sm:text-lg font-semibold break-words leading-snug">
          {guestName}
        </p>

        {!isEnvelopeOpen ? (
          <button
            type="button"
            onClick={handleOpenClick}
            style={{
              backgroundColor: accentColor,
              color: theme.colors.accentContrast,
              borderRadius: theme.radius.button,
            }}
            className="w-full min-h-[44px] px-5 py-2.5 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-opacity hover:opacity-90 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-current"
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
    </section>
  );
};
