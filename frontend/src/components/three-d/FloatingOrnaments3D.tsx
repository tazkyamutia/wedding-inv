import React from 'react';
import { useCapability3D } from '../../hooks/useCapability3D';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export interface FloatingOrnaments3DProps {
  variant?: 'hero' | 'banner' | 'header';
  className?: string;
}

/**
 * Ornamen 3D mengambang (kelopak botani, segel lilin hangat, cincin kembar, kartu kertas berlapis)
 * menggunakan CSS 3D (perspective + translateZ) dengan fallback 2D statis otomatis.
 */
export const FloatingOrnaments3D: React.FC<FloatingOrnaments3DProps> = ({
  variant = 'header',
  className = '',
}) => {
  const { canUse3D } = useCapability3D(true);
  const reducedMotion = useReducedMotion();
  const active3D = canUse3D && !reducedMotion;

  return (
    <div
      aria-hidden="true"
      style={active3D ? { perspective: '900px', transformStyle: 'preserve-3d' } : undefined}
      className={`pointer-events-none select-none overflow-hidden ${className}`}
    >
      {/* Lapisan Belakang: Lingkaran Cahaya Hangat (translateZ -30px) */}
      <div
        style={active3D ? { transform: 'translateZ(-30px)' } : undefined}
        className="absolute -top-12 -left-12 w-56 h-56 rounded-full bg-rose-clay/8 blur-2xl"
      />
      <div
        style={active3D ? { transform: 'translateZ(-20px)' } : undefined}
        className="absolute -bottom-14 -right-10 w-64 h-64 rounded-full bg-sage/10 blur-2xl"
      />

      {/* Objek Melayang 1: Segel Lilin & Cincin Kembar SVG (translateZ +24px) */}
      <div
        style={
          active3D
            ? { transform: 'translateZ(24px) rotateX(12deg) rotateY(-14deg)' }
            : undefined
        }
        className={`absolute ${
          variant === 'banner' ? 'top-6 left-8' : 'top-4 right-10'
        } hidden sm:flex items-center justify-center w-14 h-14 rounded-2xl bg-surface/90 border border-border-warm shadow-[var(--shadow-lifted)]`}
      >
        <svg viewBox="0 0 48 48" className="w-8 h-8 text-rose-clay">
          <circle
            cx="19"
            cy="25"
            r="9"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
          />
          <circle
            cx="29"
            cy="25"
            r="9"
            fill="none"
            stroke="#C69C49"
            strokeWidth="2.2"
          />
          <path
            d="M19 13 L21 16 L17 16 Z"
            fill="#C69C49"
          />
        </svg>
      </div>

      {/* Objek Melayang 2: Ranting Daun Sage & Kelopak Mawar (translateZ +36px) */}
      <div
        style={
          active3D
            ? { transform: 'translateZ(36px) rotateX(-10deg) rotateY(15deg)' }
            : undefined
        }
        className={`absolute ${
          variant === 'banner' ? 'bottom-6 right-10' : 'bottom-4 left-8'
        } hidden md:flex items-center justify-center w-12 h-12 rounded-full bg-ivory/95 border border-border-warm shadow-[var(--shadow-soft)]`}
      >
        <svg viewBox="0 0 40 40" className="w-6 h-6 text-sage">
          <path
            d="M10 30 C14 18, 22 12, 30 10 C28 18, 22 26, 10 30 Z"
            fill="currentColor"
            fillOpacity="0.22"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path
            d="M10 30 C16 24, 22 18, 30 10"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
};
