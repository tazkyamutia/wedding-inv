import React from 'react';
import { APP_CONFIG } from '../data/constants';

interface BrandLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'light' | 'dark' | 'on-wine';
  withTagline?: boolean;
  brandText?: string;
  subtitleText?: string;
  /** Hanya lencana (untuk sidebar yang dilipat). */
  iconOnly?: boolean;
}

/**
 * Logo Sakralin: lencana sederhana berisi monogram S serif di dalam cincin tipis
 * dengan satu permata kecil. Sengaja minim hiasan agar terasa seperti logo butik.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  className = '',
  size = 'md',
  variant = 'light',
  withTagline = true,
  brandText = APP_CONFIG.BRAND_NAME,
  subtitleText = 'WEDDING ATELIER',
  iconOnly = false,
}) => {
  const iconDimensions = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-11 h-11',
    xl: 'w-14 h-14',
  }[size];

  const serifSizes = {
    sm: 'text-[7.5px] tracking-[0.22em]',
    md: 'text-[9px] tracking-[0.25em]',
    lg: 'text-[10.5px] tracking-[0.28em]',
    xl: 'text-xs tracking-[0.3em]',
  }[size];

  const isDark = variant === 'dark';
  const isOnWine = variant === 'on-wine';
  const dark = isOnWine || isDark;
  const bg = isOnWine ? '#24150D' : isDark ? '#1A0F09' : '#F8EFE5';
  const accent = dark ? '#C9A07C' : '#A9744E';

  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      <div className={`relative ${iconDimensions} shrink-0 group`}>
        <svg
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
          aria-hidden="true"
        >
          {/* Lencana kotak membulat */}
          <rect
            x="4"
            y="4"
            width="92"
            height="92"
            rx="26"
            fill={bg}
            stroke={dark ? "#5A3826" : "#E2D2C1"}
            strokeWidth="2"
          />
          {/* Cincin tipis dengan satu permata kecil */}
          <circle cx="50" cy="52" r="29" stroke={accent} strokeWidth="2.4" />
          <path d="M50 18.5 L54 23 L50 27.5 L46 23 Z" fill={accent} />
          {/* Monogram S serif */}
          <text
            x="50"
            y="68"
            textAnchor="middle"
            fontFamily="'Cormorant Garamond', Georgia, serif"
            fontWeight="600"
            fontSize="44"
            fill={dark ? "#F6EBDF" : "#3B2418"}
          >
            S
          </text>
        </svg>
      </div>

      <div className={`flex flex-col justify-center ${iconOnly ? 'hidden' : ''}`}>
        <div className="flex items-center gap-1.5 leading-none">
          <span
            className={`font-display text-lg sm:text-[1.2rem] font-medium tracking-tight ${
              isOnWine ? 'text-[#FCF6EE]' : isDark ? 'text-white' : 'text-[#3B2418]'
            }`}
          >
            {brandText}
          </span>
        </div>

        {withTagline && (
          <span
            className={`font-sans ${serifSizes} font-medium uppercase mt-0.5 ${
              isOnWine ? 'text-[#F7C9A3]' : isDark ? 'text-[#F7C9A3]' : 'text-[#3B2418]/80'
            }`}
          >
            {subtitleText}
          </span>
        )}
      </div>
    </div>
  );
};
