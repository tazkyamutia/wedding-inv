import React, { useEffect, useRef, useState } from 'react';
import { useScroll, useMotionValueEvent } from 'motion/react';
import { Compass } from 'lucide-react';
import { useCapability3D } from '../../hooks/useCapability3D';

export interface Phone3DRotation {
  x?: number;
  y?: number;
  z?: number;
}

export interface Phone3DProps {
  children?: React.ReactNode;
  rotation?: Phone3DRotation;
  autoRotate?: boolean;
  followPointer?: boolean;
  scrollLinked?: boolean;
  className?: string;
}

/**
 * <Phone3D>: Bingkai HP 3D bertebal (sisi ekstrusi kiri/kanan/atas/bawah, tombol samping fisik,
 * notch kamera depan, punggung HP, dan bayangan lantai) dari div ber-transform CSS 3D.
 * Mendukung rotation statis, autoRotate (ayun pelan), followPointer (kursor desktop + DeviceOrientation HP dengan izin iOS),
 * dan scrollLinked (useScroll dari motion). Otomatis jatuh ke bingkai 2D saat css3d=false.
 */
export const Phone3D: React.FC<Phone3DProps> = ({
  children,
  rotation = { x: 4, y: -10, z: 0 },
  autoRotate = false,
  followPointer = false,
  scrollLinked = false,
  className = '',
}) => {
  const { css3d } = useCapability3D(true);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const baseRotX = rotation.x ?? 4;
  const baseRotY = rotation.y ?? -10;
  const baseRotZ = rotation.z ?? 0;

  const [pointerOffset, setPointerOffset] = useState({ x: 0, y: 0 });
  const [scrollOffset, setScrollOffset] = useState({ x: 0, y: 0 });
  const [autoOffset, setAutoOffset] = useState({ x: 0, y: 0 });
  const [needsIosSensorPermission, setNeedsIosSensorPermission] = useState(false);
  const [sensorActive, setSensorActive] = useState(false);

  // 1. Scroll-linked rotation via motion's useScroll
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    if (!css3d || !scrollLinked) return;
    const centered = (latest - 0.5) * 2; // -1 to 1
    setScrollOffset({
      x: Number((centered * -12).toFixed(2)),
      y: Number((centered * 22).toFixed(2)),
    });
  });

  // 2. Auto-rotate gentle pendulum swing (paused when tab is hidden)
  useEffect(() => {
    if (!css3d || !autoRotate) {
      setAutoOffset({ x: 0, y: 0 });
      return;
    }
    let rafId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      if (!document.hidden) {
        const elapsed = (now - start) / 1000;
        setAutoOffset({
          x: Number((Math.sin(elapsed * 1.1) * 4.5).toFixed(2)),
          y: Number((Math.cos(elapsed * 0.85) * 9.5).toFixed(2)),
        });
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [css3d, autoRotate]);

  // 3. DeviceOrientation on Mobile (with iOS permission check)
  useEffect(() => {
    if (!css3d || !followPointer || typeof window === 'undefined') return;

    const DevOrient = window.DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };

    if (DevOrient && typeof DevOrient.requestPermission === 'function' && !sensorActive) {
      setNeedsIosSensorPermission(true);
      return;
    }

    const handleOrientation = (evt: DeviceOrientationEvent) => {
      if (evt.gamma === null || evt.beta === null) return;
      const clampedGamma = Math.max(-30, Math.min(30, evt.gamma));
      const clampedBeta = Math.max(-30, Math.min(30, evt.beta - 45));
      setPointerOffset({
        x: Number((clampedBeta * -0.35).toFixed(2)),
        y: Number((clampedGamma * 0.45).toFixed(2)),
      });
    };

    window.addEventListener('deviceorientation', handleOrientation, true);
    return () => window.removeEventListener('deviceorientation', handleOrientation, true);
  }, [css3d, followPointer, sensorActive]);

  const requestIosSensor = async () => {
    try {
      const DevOrient = window.DeviceOrientationEvent as unknown as {
        requestPermission?: () => Promise<'granted' | 'denied'>;
      };
      if (DevOrient && typeof DevOrient.requestPermission === 'function') {
        const res = await DevOrient.requestPermission();
        if (res === 'granted') {
          setSensorActive(true);
        }
      }
    } catch {
      // Safe fallback if denied
    } finally {
      setNeedsIosSensorPermission(false);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!css3d || !followPointer || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    setPointerOffset({
      x: Number((-ny * 16).toFixed(2)),
      y: Number((nx * 20).toFixed(2)),
    });
  };

  const handlePointerLeave = () => {
    if (!css3d || !followPointer) return;
    setPointerOffset({ x: 0, y: 0 });
  };

  const finalRotX = css3d
    ? baseRotX + pointerOffset.x + scrollOffset.x + autoOffset.x
    : 0;
  const finalRotY = css3d
    ? baseRotY + pointerOffset.y + scrollOffset.y + autoOffset.y
    : 0;
  const finalRotZ = css3d ? baseRotZ : 0;

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={css3d ? { perspective: '1300px' } : undefined}
      className={`relative flex flex-col items-center justify-center py-4 select-none ${className}`}
    >
      {/* iOS Gyroscope Permission Button (safe if denied) */}
      {css3d && followPointer && needsIosSensorPermission && (
        <button
          type="button"
          onClick={requestIosSensor}
          className="mb-3 px-3 py-1.5 rounded-full bg-surface border border-border-warm text-[11px] font-medium text-ink inline-flex items-center gap-1.5 shadow-xs hover:border-rose-clay cursor-pointer z-30"
        >
          <Compass className="w-3.5 h-3.5 text-rose-clay" />
          <span>Aktifkan Sensor Gerak HP</span>
        </button>
      )}

      {/* 3D Phone Volume Body */}
      <div
        style={
          css3d
            ? {
                transformStyle: 'preserve-3d',
                transform: `rotateX(${finalRotX}deg) rotateY(${finalRotY}deg) rotateZ(${finalRotZ}deg)`,
                transition: autoRotate
                  ? 'none'
                  : 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
              }
            : undefined
        }
        className="relative w-[310px] sm:w-[340px] h-[560px] sm:h-[600px]"
      >
        {/* Floor Cast Shadow (only in 3D mode) */}
        {css3d && (
          <div
            aria-hidden="true"
            style={{
              transform: 'translateY(305px) translateZ(-45px) rotateX(80deg) scale(0.88)',
            }}
            className="pointer-events-none absolute inset-x-4 h-14 rounded-full bg-ink/25 blur-xl"
          />
        )}

        {/* Extruded Back Plate (translateZ -9px) */}
        {css3d && (
          <div
            aria-hidden="true"
            style={{
              transform: 'translateZ(-9px)',
            }}
            className="pointer-events-none absolute inset-0 rounded-[42px] bg-[#231C19] border-2 border-[#4A3B34] shadow-xl"
          />
        )}

        {/* Extruded Middle Depth Layers to form solid 18px thick curved chassis */}
        {css3d &&
          [-6, -3, 3, 6].map((z) => (
            <div
              key={z}
              aria-hidden="true"
              style={{ transform: `translateZ(${z}px)` }}
              className="pointer-events-none absolute inset-0 rounded-[42px] border-[3px] border-[#382C26] bg-[#2A211D]"
            />
          ))}

        {/* Physical Side Buttons (Left Volume Up/Down + Right Power Button) */}
        {css3d && (
          <>
            <div
              aria-hidden="true"
              style={{ transform: 'translateX(-4px) translateY(110px) translateZ(0px)' }}
              className="pointer-events-none absolute left-0 w-1.5 h-10 rounded-l-md bg-[#4A3B34] border-l border-white/20"
            />
            <div
              aria-hidden="true"
              style={{ transform: 'translateX(-4px) translateY(160px) translateZ(0px)' }}
              className="pointer-events-none absolute left-0 w-1.5 h-10 rounded-l-md bg-[#4A3B34] border-l border-white/20"
            />
            <div
              aria-hidden="true"
              style={{ transform: 'translateX(4px) translateY(135px) translateZ(0px)' }}
              className="pointer-events-none absolute right-0 w-1.5 h-14 rounded-r-md bg-[#4A3B34] border-r border-white/20"
            />
          </>
        )}

        {/* Front Face Frame + Screen (translateZ +9px) */}
        <div
          style={
            css3d
              ? {
                  transform: 'translateZ(9px)',
                  boxShadow:
                    '0 26px 54px -14px rgba(42, 33, 29, 0.3), inset 0 1px 2px rgba(255, 255, 255, 0.35)',
                }
              : undefined
          }
          className="relative w-full h-full rounded-[42px] bg-ink p-3 border-4 border-border-warm shadow-[var(--shadow-modal)] flex flex-col"
        >
          {/* Top Notch & Speaker Pill */}
          <div
            aria-hidden="true"
            className="absolute top-5 left-1/2 -translate-x-1/2 w-24 h-4 rounded-full bg-ink z-30 flex items-center justify-center gap-2"
          >
            <span className="w-8 h-1 rounded-full bg-white/15" />
            <span className="w-2 h-2 rounded-full bg-white/20" />
          </div>

          {/* Inner Screen Container */}
          <div className="w-full h-full rounded-[31px] overflow-hidden bg-ivory relative select-auto">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};
