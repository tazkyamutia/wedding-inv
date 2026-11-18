import React, { useEffect, useRef, useState } from 'react';
import { primaryButtonStyle } from '../../themes/button';
import { Compass, MailOpen } from 'lucide-react';
import { CoverProps } from './registry';
import { engineDictionaries } from '../i18n';
import { formatTanggalLengkap } from '../../lib/date';
import { useAnimationPause } from '../../hooks/useAnimationPause';
import { SafeImage } from '../../components/ui';
import { ThemeBorder, ThemeLandmark } from '../ThemeOrnaments';
import { useInkAccent } from '../contrastInk';

interface DeviceOrientationEventiOS extends DeviceOrientationEvent {
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

/**
 * Varian Sampul 1: "parallax3d" (CSS 3D ringan, 5 layer ilustrasi SVG + tipografi)
 * Layer bergerak halus mengikuti kursor di desktop dan DeviceOrientation di HP.
 */
export const Parallax3DCover: React.FC<CoverProps> = ({
  config,
  theme,
  guestName,
  onOpen,
  opened,
  reducedMotion,
}) => {
  const containerRef = useRef<HTMLElement | null>(null);
  const isPaused = useAnimationPause(containerRef);

  const targetRef = useRef({ x: 0, y: 0 });
  const currentRef = useRef({ x: 0, y: 0 });
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const [needsIosPermission, setNeedsIosPermission] = useState(false);
  const [sensorActive, setSensorActive] = useState(false);

  const dict = engineDictionaries[config.bahasa || 'id'];
  const accentColor = config.tampilan.warnaAksen || theme.colors.accent;
  // Aksen tema dipilih demi karakter budaya, bukan keterbacaan; varian ini untuk TEKS.
  const inkAccent = useInkAccent(accentColor, theme.colors.background);
  const headingFont = config.tampilan.fontJudul || theme.fonts.heading;
  // Token finish "hairline": siluet jadi garis rambut, bingkai & huruf lebih ringan.
  const hair = theme.finish === 'hairline';
  const coverPhoto =
    config.fotoSampul || config.galeri[0]?.url || config.mempelai.wanita.foto || config.mempelai.pria.foto;

  // Detect if iOS DeviceOrientation permission API exists
  useEffect(() => {
    if (typeof window === 'undefined' || reducedMotion) return;
    const DevOrient = window.DeviceOrientationEvent as unknown as DeviceOrientationEventiOS;
    if (DevOrient && typeof DevOrient.requestPermission === 'function') {
      setNeedsIosPermission(true);
    }
  }, [reducedMotion]);

  // Listen to DeviceOrientation when available
  useEffect(() => {
    if (typeof window === 'undefined' || reducedMotion || isPaused) return;

    const handleOrientation = (event: DeviceOrientationEvent) => {
      const gamma = event.gamma ?? 0; // [-90, 90] left-right tilt
      const beta = event.beta ?? 0; // [-180, 180] front-back tilt
      const nx = Math.max(-1, Math.min(1, gamma / 30));
      const ny = Math.max(-1, Math.min(1, (beta - 45) / 30));
      targetRef.current = { x: nx, y: ny };
    };

    window.addEventListener('deviceorientation', handleOrientation, true);
    return () => window.removeEventListener('deviceorientation', handleOrientation, true);
  }, [reducedMotion, isPaused, sensorActive]);

  // Smooth RAF interpolation loop (paused when hidden or out of viewport)
  useEffect(() => {
    if (reducedMotion || isPaused) return;
    let rafId = 0;

    const tick = () => {
      const cur = currentRef.current;
      const tgt = targetRef.current;
      const dx = tgt.x - cur.x;
      const dy = tgt.y - cur.y;

      if (Math.abs(dx) > 0.001 || Math.abs(dy) > 0.001) {
        cur.x += dx * 0.08;
        cur.y += dy * 0.08;
        setOffset({ x: cur.x, y: cur.y });
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [reducedMotion, isPaused]);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (reducedMotion || isPaused) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    targetRef.current = {
      x: Math.max(-1, Math.min(1, nx)),
      y: Math.max(-1, Math.min(1, ny)),
    };
  };

  const handlePointerLeave = () => {
    targetRef.current = { x: 0, y: 0 };
  };

  const requestIosSensor = async () => {
    try {
      const DevOrient = window.DeviceOrientationEvent as unknown as DeviceOrientationEventiOS;
      if (DevOrient && typeof DevOrient.requestPermission === 'function') {
        const res = await DevOrient.requestPermission();
        if (res === 'granted') {
          setSensorActive(true);
        }
      }
    } catch {
      // Safe fallback if permission is denied or throws
    } finally {
      setNeedsIosPermission(false);
    }
  };

  const layerTransform = (depthFactor: number, zPx: number) => {
    if (reducedMotion) return undefined;
    const tx = (offset.x * depthFactor).toFixed(2);
    const ty = (offset.y * depthFactor).toFixed(2);
    return `translate3d(${tx}px, ${ty}px, ${zPx}px)`;
  };

  return (
    <section
      id="section-cover"
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        backgroundColor: theme.colors.background,
        color: theme.colors.text,
        perspective: '1000px',
      }}
      className="relative min-h-[100dvh] w-full flex flex-col items-center justify-between px-4 sm:px-6 py-5 sm:py-8 md:py-10 text-center overflow-y-auto no-scrollbar scrollbar-none select-none"
    >
      <ThemeBorder theme={theme} color={accentColor} className="opacity-70" />

      {/* 3D Stage Container */}
      <div
        style={{ transformStyle: 'preserve-3d' }}
        className="absolute inset-0 pointer-events-none flex items-center justify-center"
      >
        {/* LAYER 1 (Sky & Celestial Disc, deepest Z) */}
        <div
          style={{
            transform: layerTransform(-12, -80),
            color: inkAccent,
          }}
          className="absolute inset-0 flex items-center justify-center opacity-30 transition-transform duration-75"
        >
          <svg viewBox="0 0 800 1000" fill="none" className="w-full h-full object-cover">
            <circle cx="400" cy="240" r="140" fill="currentColor" fillOpacity="0.22" />
            <circle
              cx="400"
              cy="240"
              r="185"
              stroke="currentColor"
              strokeWidth="1"
              strokeDasharray="4 6"
              strokeOpacity="0.45"
            />
          </svg>
        </div>

        {/* LAYER 2 (Distant Mountains / Architectural Silhouette) */}
        <div
          style={{
            transform: layerTransform(-22, -45),
            color: hair ? inkAccent : theme.colors.textMuted,
          }}
          className={`absolute inset-x-0 bottom-0 h-2/3 transition-transform duration-75 ${hair ? 'opacity-30' : 'opacity-20'}`}
        >
          <svg
            viewBox="0 0 800 500"
            fill={hair ? 'none' : 'currentColor'}
            stroke={hair ? 'currentColor' : undefined}
            strokeWidth={hair ? 1 : undefined}
            preserveAspectRatio="none"
            className="w-full h-full"
          >
            <path vectorEffect="non-scaling-stroke" d="M0 500V320L140 210L290 310L440 160L610 290L720 220L800 280V500H0Z" />
          </svg>
        </div>

        {/* LAYER 3 (Midground Trees & Arch Canopy) */}
        <div
          style={{
            transform: layerTransform(14, -15),
            color: inkAccent,
          }}
          className="absolute inset-0 opacity-35 transition-transform duration-75"
        >
          <svg viewBox="0 0 800 1000" fill="none" className="w-full h-full">
            <path
              d="M90 960V340C90 168.792 228.792 30 400 30C571.208 30 710 168.792 710 340V960"
              stroke="currentColor"
              strokeWidth="2"
            />
            <path
              d="M125 960V350C125 198.122 248.122 75 400 75C551.878 75 675 198.122 675 350V960"
              stroke="currentColor"
              strokeWidth="1"
              strokeDasharray="6 6"
            />
          </svg>
        </div>

        {/* LAYER 4 (Foreground Botanical Branches & Flowers) */}
        <div
          style={{
            transform: layerTransform(32, 35),
            color: inkAccent,
          }}
          className="absolute inset-0 opacity-65 transition-transform duration-75"
        >
          <svg viewBox="0 0 800 1000" fill="none" className="w-full h-full">
            <path
              d="M0 120C90 140 160 95 220 30"
              stroke="currentColor"
              strokeWidth={hair ? 1 : 2.5}
              strokeLinecap="round"
            />
            <circle cx="145" cy="95" r="10" fill="currentColor" fillOpacity="0.4" />
            <circle cx="95" cy="118" r="7" fill="currentColor" fillOpacity="0.5" />
            <path
              d="M800 120C710 140 640 95 580 30"
              stroke="currentColor"
              strokeWidth={hair ? 1 : 2.5}
              strokeLinecap="round"
            />
            <circle cx="655" cy="95" r="10" fill="currentColor" fillOpacity="0.4" />
            <circle cx="705" cy="118" r="7" fill="currentColor" fillOpacity="0.5" />
          </svg>
        </div>
      </div>

      {/* Top Header + iOS Sensor Button if applicable */}
      <div
        style={{ transform: layerTransform(10, 20) }}
        className="relative z-10 space-y-2 pt-2"
      >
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
        {needsIosPermission && (
          <button
            type="button"
            onClick={requestIosSensor}
            style={{
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              color: theme.colors.text,
              borderRadius: theme.radius.badge,
            }}
            className="mt-1 min-h-[36px] px-3.5 py-1.5 border text-[11px] inline-flex items-center gap-1.5 shadow-xs cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-current"
          >
            <Compass className="w-3 h-3" style={{ color: inkAccent }} />
            <span>Aktifkan Sensor Gerak 3D</span>
          </button>
        )}
      </div>

      {/* LAYER 5: Couple Portrait & Names (Floating Foreground) */}
      <div
        style={{ transform: layerTransform(24, 45) }}
        className="relative z-10 my-4 sm:my-6 space-y-4 max-w-full transition-transform duration-75"
      >
        <div
          style={{
            borderColor: accentColor,
            boxShadow: theme.shadow.floating,
          }}
          className={`w-36 h-48 sm:w-48 sm:h-60 mx-auto rounded-t-full overflow-hidden bg-black/10 ${hair ? 'rounded-b-none border p-2' : 'rounded-b-3xl border-2 p-1.5'}`}
        >
          <SafeImage
            src={coverPhoto}
            alt={`${config.mempelai.wanita.namaPanggilan} & ${config.mempelai.pria.namaPanggilan}`}
            fallbackColors={[theme.colors.background, accentColor, theme.colors.text]}
            className={`w-full h-full object-cover rounded-t-full ${hair ? 'rounded-b-none' : 'rounded-b-2xl'}`}
          />
        </div>

        <div className="space-y-1.5 px-2">
          <h1
            style={{ fontFamily: headingFont }}
            className={`text-3xl sm:text-5xl leading-tight break-words ${hair ? 'font-normal tracking-normal' : 'font-medium tracking-tight'}`}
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

      {/* Guest Card & Open CTA */}
      <div
        style={{
          transform: layerTransform(16, 30),
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderRadius: theme.radius.card,
          boxShadow: theme.shadow.card,
        }}
        className="relative z-10 w-full max-w-xs sm:max-w-sm border p-4 sm:p-5 space-y-3"
      >
        <p style={{ color: theme.colors.textMuted }} className="text-xs">
          {dict.kepadaYth}
        </p>
        <p style={{ fontFamily: hair ? headingFont : undefined }} className={`break-words leading-snug ${hair ? 'text-lg sm:text-xl font-normal' : 'text-base sm:text-lg font-medium'}`}>
          {guestName}
        </p>

        {!opened ? (
          <button
            type="button"
            onClick={onOpen}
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
    </section>
  );
};
