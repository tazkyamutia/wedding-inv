import React from 'react';
import { motion } from 'motion/react';
import { useCapability3D } from '../../hooks/useCapability3D';

export type FloatingObjectVariant = 'bunga' | 'daun' | 'cincin' | 'amplop';

export interface FloatingObjectProps {
  variant: FloatingObjectVariant;
  size?: 'sm' | 'md' | 'lg';
  depthZ?: number;
  delay?: number;
  duration?: number;
  className?: string;
}

const sizeClasses: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'w-12 h-12',
  md: 'w-16 h-16',
  lg: 'w-22 h-22',
};

function renderCustomRomanticSvg(variant: FloatingObjectVariant) {
  switch (variant) {
    case 'bunga':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <g fill="#B8665A" fillOpacity="0.22" stroke="#B8665A" strokeWidth="1.8">
            <ellipse cx="32" cy="16" rx="8" ry="12" />
            <ellipse cx="32" cy="48" rx="8" ry="12" />
            <ellipse cx="16" cy="32" rx="12" ry="8" />
            <ellipse cx="48" cy="32" rx="12" ry="8" />
            <ellipse cx="21" cy="21" rx="8" ry="11" transform="rotate(-45 21 21)" />
            <ellipse cx="43" cy="43" rx="8" ry="11" transform="rotate(-45 43 43)" />
            <ellipse cx="43" cy="21" rx="8" ry="11" transform="rotate(45 43 21)" />
            <ellipse cx="21" cy="43" rx="8" ry="11" transform="rotate(45 21 43)" />
          </g>
          <circle cx="32" cy="32" r="7" fill="#C69C49" />
          <circle cx="32" cy="32" r="3.5" fill="#FAF7F2" />
        </svg>
      );

    case 'daun':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <path
            d="M14 50 C16 28, 30 14, 50 12 C48 32, 34 46, 14 50 Z"
            fill="#6E7F71"
            fillOpacity="0.24"
            stroke="#6E7F71"
            strokeWidth="2"
          />
          <path
            d="M14 50 C24 38, 36 26, 50 12"
            fill="none"
            stroke="#6E7F71"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M26 38 L22 28 M34 30 L30 21 M32 32 L41 35"
            fill="none"
            stroke="#6E7F71"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'cincin':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          {/* Cincin 1 */}
          <circle
            cx="25"
            cy="35"
            r="13"
            fill="none"
            stroke="#C69C49"
            strokeWidth="3.2"
          />
          {/* Berlian Kecil di Atas Cincin 1 */}
          <polygon
            points="25,15 30,20 25,23 20,20"
            fill="#FAF7F2"
            stroke="#C69C49"
            strokeWidth="1.5"
          />
          {/* Cincin 2 Tautan */}
          <circle
            cx="39"
            cy="35"
            r="13"
            fill="none"
            stroke="#B8665A"
            strokeWidth="3.2"
          />
        </svg>
      );

    case 'amplop':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <rect
            x="10"
            y="18"
            width="44"
            height="30"
            rx="5"
            fill="#FAF6F0"
            stroke="#B8665A"
            strokeWidth="1.8"
          />
          <path
            d="M11 20 L32 36 L53 20"
            fill="#F2E6DC"
            stroke="#B8665A"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Segel Lilin (Wax Seal) */}
          <circle cx="32" cy="35" r="5.5" fill="#B8665A" />
          <circle cx="32" cy="35" r="3.8" fill="none" stroke="#FAF6F0" strokeWidth="0.9" />
        </svg>
      );
  }
}

/**
 * <FloatingObject>: Elemen dekoratif SVG buatan sendiri (bunga, daun, cincin, amplop)
 * yang melayang dengan bobbing halus dan sedikit rotasi 3D.
 * Menghormati useCapability3D().css3d (jatuh ke ikon 2D statis bila 3D/reduced-motion mati).
 */
export const FloatingObject: React.FC<FloatingObjectProps> = ({
  variant,
  size = 'md',
  depthZ = 24,
  delay = 0,
  duration = 5.5,
  className = '',
}) => {
  const { css3d } = useCapability3D(true);
  const [isTabHidden, setIsTabHidden] = React.useState<boolean>(() =>
    typeof document !== 'undefined' ? document.hidden : false
  );

  React.useEffect(() => {
    if (typeof document === 'undefined') return;
    const onVisChange = () => setIsTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisChange);
    return () => document.removeEventListener('visibilitychange', onVisChange);
  }, []);

  if (!css3d || isTabHidden) {
    return (
      <div
        aria-hidden="true"
        className={`inline-flex items-center justify-center rounded-2xl bg-surface/90 border border-border-warm p-2.5 shadow-[var(--shadow-soft)] ${sizeClasses[size]} ${className}`}
      >
        {renderCustomRomanticSvg(variant)}
      </div>
    );
  }

  return (
    <motion.div
      aria-hidden="true"
      initial={{ y: 0, rotateX: 8, rotateY: -10, rotateZ: -2 }}
      animate={{
        y: [0, -10, 0],
        rotateX: [8, -8, 8],
        rotateY: [-10, 12, -10],
        rotateZ: [-2, 3, -2],
      }}
      transition={{
        duration,
        delay,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
      style={{
        transformStyle: 'preserve-3d',
        translateZ: `${depthZ}px`,
      }}
      className={`inline-flex items-center justify-center rounded-2xl bg-surface/95 border border-border-warm p-2.5 shadow-[var(--shadow-lifted)] ${sizeClasses[size]} ${className}`}
    >
      {renderCustomRomanticSvg(variant)}
    </motion.div>
  );
};
