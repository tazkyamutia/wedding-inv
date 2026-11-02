import React, { Component, ErrorInfo, ReactNode, Suspense, useEffect, useRef, useState } from 'react';
import { useCapability3D } from '../../hooks/useCapability3D';
import { useReducedMotion } from '../../hooks/useReducedMotion';

// Dimuat secara lazy + dynamic import HANYA setelah halaman interaktif dan webgl === true
const LazyHeroScene3DCanvas = React.lazy(() => import('./HeroScene3DCanvas'));

export interface HeroScene3DProps {
  /** Statis (frameloop="demand") bila true */
  staticMode?: boolean;
  className?: string;
}

interface ErrorBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
  onErrorCallback?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class HeroSceneErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = { hasError: false };

  public static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  public componentDidCatch(_error: Error, _errorInfo: ErrorInfo) {
    this.props.onErrorCallback?.();
  }

  public render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

/**
 * Poster SVG statis romantis (sepasang cincin emas & kelopak bunga)
 * yang tampil sejak render pertama untuk menjaga LCP tetap instan (< 3 detik),
 * serta menjadi fallback permanen bila WebGL dimatikan atau gagal.
 */
export const HeroStaticPosterSVG: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div
    aria-hidden="true"
    className={`pointer-events-none flex items-center justify-center w-full h-full ${className}`}
  >
    <svg
      viewBox="0 0 520 340"
      className="w-full h-full max-w-[480px] max-h-[320px] overflow-visible"
      fill="none"
    >
      <defs>
        <radialGradient id="heroAuraGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFE8D6" stopOpacity="0.65" />
          <stop offset="60%" stopColor="#F4E2DC" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#FAF6F0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="goldRingPoster" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F5DE93" />
          <stop offset="50%" stopColor="#C69C49" />
          <stop offset="100%" stopColor="#8E6922" />
        </linearGradient>
        <linearGradient id="roseRingPoster" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F0C4BC" />
          <stop offset="50%" stopColor="#B8665A" />
          <stop offset="100%" stopColor="#7E3F35" />
        </linearGradient>
      </defs>

      {/* Aura Hangat di Belakang Cincin */}
      <circle cx="260" cy="170" r="145" fill="url(#heroAuraGrad)" />

      {/* 10 Kelopak Bunga SVG Statis */}
      <path d="M95 85 C108 72, 122 86, 106 102 C92 98, 86 94, 95 85 Z" fill="#E8B4AE" fillOpacity="0.72" />
      <path d="M415 78 C430 68, 440 84, 424 98 C410 92, 405 86, 415 78 Z" fill="#F3D5CE" fillOpacity="0.8" />
      <path d="M78 238 C94 226, 108 242, 90 256 C76 250, 68 246, 78 238 Z" fill="#D98E84" fillOpacity="0.68" />
      <path d="M428 244 C442 232, 456 248, 438 262 C424 256, 418 250, 428 244 Z" fill="#EBC2BC" fillOpacity="0.75" />
      <path d="M168 48 C178 38, 190 50, 176 62 C166 58, 160 54, 168 48 Z" fill="#F5DFD9" fillOpacity="0.85" />
      <path d="M350 52 C362 42, 374 54, 360 66 C348 60, 342 56, 350 52 Z" fill="#E2A49C" fillOpacity="0.72" />
      <path d="M58 158 C70 148, 82 160, 68 172 C56 168, 50 164, 58 158 Z" fill="#EDD0CA" fillOpacity="0.76" />
      <path d="M452 162 C464 152, 476 164, 462 176 C450 172, 444 168, 452 162 Z" fill="#D89187" fillOpacity="0.7" />
      <path d="M175 288 C186 278, 198 290, 184 302 C174 298, 168 294, 175 288 Z" fill="#F0CFC9" fillOpacity="0.78" />
      <path d="M342 284 C354 274, 366 286, 352 298 C340 294, 334 290, 342 284 Z" fill="#E5B0A8" fillOpacity="0.74" />

      {/* Sepasang Cincin Nikah Tautan Abadi */}
      <g transform="translate(260, 170)">
        {/* Bayangan lembut di bawah cincin */}
        <ellipse cx="0" cy="78" rx="82" ry="14" fill="#2A211D" fillOpacity="0.08" />

        {/* Cincin Kiri (Emas Hangat) */}
        <g transform="translate(-26, 4) rotate(-18)">
          <ellipse
            cx="0"
            cy="0"
            rx="54"
            ry="44"
            stroke="url(#goldRingPoster)"
            strokeWidth="12"
          />
          <ellipse
            cx="0"
            cy="0"
            rx="54"
            ry="44"
            stroke="#FFFDF9"
            strokeWidth="2"
            strokeOpacity="0.55"
          />
        </g>

        {/* Cincin Kanan (Rose Gold + Permata) */}
        <g transform="translate(26, -4) rotate(16)">
          <ellipse
            cx="0"
            cy="0"
            rx="48"
            ry="40"
            stroke="url(#roseRingPoster)"
            strokeWidth="10.5"
          />
          {/* Permata Solitaire */}
          <polygon
            points="0,-54 9,-44 0,-36 -9,-44"
            fill="#FFFDF9"
            stroke="#C69C49"
            strokeWidth="1.5"
          />
        </g>
      </g>
    </svg>
  </div>
);

/**
 * <HeroScene3D> — Satu-satunya komponen WebGL (React Three Fiber) untuk Hero platform:
 * - Poster SVG statis tampil sejak render pertama.
 * - Lazy-loaded hanya bila useCapability3D().webgl === true dan SETELAH halaman interaktif
 *   (requestIdleCallback atau setelah window load).
 * - Menghentikan render (frameloop="demand") saat canvas di luar layar (IntersectionObserver),
 *   tab tersembunyi (document.hidden), atau reducedMotion aktif.
 * - Dibungkus Error Boundary yang jatuh ke poster statis bila WebGL gagal.
 */
export const HeroScene3D: React.FC<HeroScene3DProps> = ({
  staticMode = false,
  className = '',
}) => {
  const { webgl } = useCapability3D(true);
  const reducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [isPageInteractive, setIsPageInteractive] = useState(false);
  const [canvasReady, setCanvasReady] = useState(false);
  const [isVisibleInViewport, setIsVisibleInViewport] = useState(true);
  const [isTabHidden, setIsTabHidden] = useState(false);
  const [webglError, setWebglError] = useState(false);

  // Reset state bila webgl dimatikan lewat toggle
  useEffect(() => {
    if (!webgl) {
      setCanvasReady(false);
    }
  }, [webgl]);

  // Tunggu sampai halaman interaktif (requestIdleCallback atau setelah event load)
  useEffect(() => {
    if (!webgl) return;

    let cancelled = false;
    let idleId: number | null = null;
    let timeoutId: number | null = null;

    const scheduleInteractive = () => {
      if (cancelled) return;
      const win = window as Window & {
        requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
        cancelIdleCallback?: (id: number) => void;
      };
      if (typeof win.requestIdleCallback === 'function') {
        idleId = win.requestIdleCallback(
          () => {
            if (!cancelled) setIsPageInteractive(true);
          },
          { timeout: 1200 }
        );
      } else {
        timeoutId = window.setTimeout(() => {
          if (!cancelled) setIsPageInteractive(true);
        }, 280);
      }
    };

    if (document.readyState === 'complete') {
      scheduleInteractive();
    } else {
      window.addEventListener('load', scheduleInteractive, { once: true });
    }

    return () => {
      cancelled = true;
      window.removeEventListener('load', scheduleInteractive);
      const win = window as Window & { cancelIdleCallback?: (id: number) => void };
      if (idleId !== null && typeof win.cancelIdleCallback === 'function') {
        win.cancelIdleCallback(idleId);
      }
      if (timeoutId !== null) {
        window.clearTimeout(timeoutId);
      }
    };
  }, [webgl]);

  // Pantau IntersectionObserver agar render berhenti saat canvas tidak terlihat
  useEffect(() => {
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsVisibleInViewport(entry.isIntersecting);
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Pantau document.hidden agar render berhenti saat tab tidak aktif
  useEffect(() => {
    const handleVisibilityChange = () => {
      setIsTabHidden(document.hidden);
    };
    handleVisibilityChange();
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  const shouldRenderWebGL = webgl && isPageInteractive && !webglError;
  const isPaused = staticMode || reducedMotion || !isVisibleInViewport || isTabHidden;

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full min-h-[260px] flex items-center justify-center overflow-hidden select-none ${className}`}
    >
      {/* Poster SVG Statis: Tampil sejak render pertama dan memudar halus saat Canvas siap */}
      <div
        className={`absolute inset-0 flex items-center justify-center transition-opacity duration-700 ${
          shouldRenderWebGL && canvasReady ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        <HeroStaticPosterSVG />
      </div>

      {/* Canvas WebGL Lazy-Loaded (Maksimum 1 di seluruh aplikasi) */}
      {shouldRenderWebGL && (
        <HeroSceneErrorBoundary
          fallback={<HeroStaticPosterSVG />}
          onErrorCallback={() => setWebglError(true)}
        >
          <Suspense fallback={null}>
            <div
              className={`absolute inset-0 transition-opacity duration-700 ${
                canvasReady ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <LazyHeroScene3DCanvas
                isPaused={isPaused}
                onReady={() => setCanvasReady(true)}
              />
            </div>
          </Suspense>
        </HeroSceneErrorBoundary>
      )}
    </div>
  );
};

export default HeroScene3D;
