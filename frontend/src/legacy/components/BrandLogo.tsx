import React from 'react';
import { APP_CONFIG } from '../data/constants';

interface BrandLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'light' | 'dark' | 'on-wine';
  withTagline?: boolean;
  brandText?: string;
  subtitleText?: string;
}

/**
 * Logo Sakralin: medali bulat bergaris tipis dengan monogram "S" serif miring,
 * dipadu wordmark serif (Cormorant Garamond) dan tagline huruf kapital renggang.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  className = '',
  size = 'md',
  variant = 'light',
  withTagline = true,
  brandText = APP_CONFIG.BRAND_NAME,
  subtitleText = 'Wedding Atelier',
}) => {
  const dims = {
    sm: { emblem: 'w-8 h-8', mono: 'text-[19px]', word: 'text-[1.2rem]', tag: 'text-[7px] tracking-[0.34em]' },
    md: { emblem: 'w-10 h-10', mono: 'text-[24px]', word: 'text-[1.5rem]', tag: 'text-[8px] tracking-[0.38em]' },
    lg: { emblem: 'w-12 h-12', mono: 'text-[29px]', word: 'text-[1.8rem]', tag: 'text-[9px] tracking-[0.4em]' },
    xl: { emblem: 'w-16 h-16', mono: 'text-[38px]', word: 'text-[2.3rem]', tag: 'text-[10.5px] tracking-[0.42em]' },
  }[size];

  const isDark = variant === 'dark';
  const isOnWine = variant === 'on-wine';
  const light = isDark || isOnWine;

  const ink = light ? '#FCF6EE' : '#3B2418';
  const gold = light ? '#F7C9A3' : '#C98A5B';
  const medallionFill = isOnWine ? '#24150D' : isDark ? '#1A0F09' : '#FCF6EE';

  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      {/* Medali monogram */}
      <div className={`relative ${dims.emblem} shrink-0 group`} aria-hidden="true">
        <svg viewBox="0 0 100 100" fill="none" className="absolute inset-0 w-full h-full overflow-visible">
          <circle cx="50" cy="50" r="47" fill={medallionFill} stroke={gold} strokeWidth="1.6" />
          <circle cx="50" cy="50" r="41" stroke={gold} strokeWidth="0.8" opacity="0.55" />
          {/* bintang kecil di puncak lingkaran */}
          <circle cx="50" cy="3" r="5" fill={medallionFill} />
          <path d="M50 -1.5 L51.3 1.7 L54.5 3 L51.3 4.3 L50 7.5 L48.7 4.3 L45.5 3 L48.7 1.7 Z" fill={gold} />
        </svg>
        <span
          className={`absolute inset-0 grid place-items-center font-serif-elegant italic font-semibold leading-none ${dims.mono} transition-transform duration-300 group-hover:scale-105`}
          style={{ color: ink, paddingRight: '0.06em', paddingTop: '0.02em' }}
        >
          S
        </span>
      </div>

      {/* Wordmark */}
      <div className="flex flex-col justify-center">
        <span
          className={`font-serif-elegant font-semibold leading-[0.95] tracking-[0.015em] ${dims.word}`}
          style={{ color: ink }}
        >
          {brandText}
        </span>

        {withTagline && (
          <span className="flex items-center gap-1.5 mt-1">
            <span className="h-px w-3" style={{ backgroundColor: gold }} />
            <span
              className={`font-sans font-medium uppercase leading-none whitespace-nowrap ${dims.tag}`}
              style={{ color: light ? '#F7C9A3' : '#8A6A55' }}
            >
              {subtitleText}
            </span>
          </span>
        )}
      </div>
    </div>
  );
};
