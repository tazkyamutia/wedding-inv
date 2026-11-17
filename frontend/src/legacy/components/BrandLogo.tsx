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
 * Logo Sakralin: lencana line-art elegan bernuansa coklat-perunggu berisi monogram S
 * di dalam cincin lamaran berpermata, dengan tangan pengantin yang bergandengan.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  className = '',
  size = 'md',
  variant = 'light',
  withTagline = true,
  brandText = APP_CONFIG.BRAND_NAME,
  subtitleText = 'WEDDING ATELIER',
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
  // id gradien unik per instance agar logo di navbar & footer tidak saling timpa
  const uid = React.useId().replace(/:/g, '');
  const dark = isOnWine || isDark;
  const bg = isOnWine ? '#24150D' : isDark ? '#1A0F09' : '#F8EFE5';

  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      <div className={`relative ${iconDimensions} shrink-0 group`}>
        <svg
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full drop-shadow-sm transition-transform duration-300 group-hover:scale-105"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`bronze-${uid}`} x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={dark ? "#B98A64" : "#6B4027"} />
              <stop offset="55%" stopColor={dark ? "#D1A47E" : "#A9744E"} />
              <stop offset="100%" stopColor={dark ? "#EBD3BA" : "#D1A47E"} />
            </linearGradient>
            <linearGradient id={`wine-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#5A3826" />
              <stop offset="100%" stopColor="#3B2418" />
            </linearGradient>
            <clipPath id={`clip-${uid}`}>
              <rect x="4" y="4" width="92" height="92" rx="28" />
            </clipPath>
          </defs>

          {/* Lencana kotak membulat dengan bingkai ganda tipis */}
          <rect x="4" y="4" width="92" height="92" rx="28" fill={bg} stroke={`url(#bronze-${uid})`} strokeWidth="1.6" />
          <rect x="8" y="8" width="84" height="84" rx="24.5" stroke="#C9A07C" strokeWidth="0.5" opacity="0.7" />

          {/* Cincin lamaran bergaris ganda + permata line-art */}
          <circle cx="50" cy="43" r="20" stroke={`url(#bronze-${uid})`} strokeWidth="1.5" />
          <circle cx="50" cy="43" r="17.6" stroke="#C9A07C" strokeWidth="0.4" opacity="0.8" />
          <g transform="translate(50 20.5)" stroke={dark ? "#D1A47E" : "#7A4A2E"} strokeWidth="0.8" strokeLinejoin="round">
            <path d="M-6 -2 L-3.5 -5.5 L3.5 -5.5 L6 -2 L0 5 Z" fill={bg} />
            <path d="M-6 -2 H6 M-3.5 -5.5 L-1.8 -2 L0 5 M3.5 -5.5 L1.8 -2 L0 5 M-1.8 -2 L0 -5.5 L1.8 -2" />
          </g>

          {/* Kilau bintang */}
          <path d="M77 22 Q77.5 25.5 81 26 Q77.5 26.5 77 30 Q76.5 26.5 73 26 Q76.5 25.5 77 22 Z" fill="#A9744E" />
          <circle cx="83" cy="33" r="0.9" fill="#C9A07C" />

          {/* Monogram S serif (Cormorant Garamond) */}
          <text
            x="50"
            y="54"
            textAnchor="middle"
            fontFamily="'Cormorant Garamond', Georgia, serif"
            fontWeight="500"
            fontSize="31"
            fill={dark ? "#F6EBDF" : `url(#wine-${uid})`}
          >
            S
          </text>

          {/* Tangan pengantin bergandengan (line-art): gaun berenda di kiri, jas di kanan, cincin kawin di jari */}
          <g clipPath={`url(#clip-${uid})`}>
            <g
              transform="translate(0 -6)"
              stroke={`url(#bronze-${uid})`}
              strokeWidth="1.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M70 78 L93 93.5 L86 101 L69 86.5" fill={dark ? "#0F0805" : "#5A3826"} stroke={dark ? "#B98A64" : "#5A3826"} />
              <path d="M71.6 77 L67.6 88" stroke="#FCF6EE" strokeWidth="2.2" />
              <path d="M70 78 C62 75.5 52 76 45 79 C41.5 80.8 42 85.5 46 86.3 C53 87.3 62 87.5 69 86.5" fill={bg} />
              <path d="M66 78.2 C62.5 74.6 57.5 74.2 54 75.8" fill={bg} />
              <path d="M30 78.5 L8 93.5 L14 101 L31.5 86.8" fill={dark ? "#F6EBDF" : "#FFFDF9"} />
              <path d="M30 78.5 C37 74.5 48 74 55.5 77 C60 79 60 85 55.5 86.5 C48 88 39 88 31.5 86.8" fill={bg} />
              <path
                d="M45 75.6 C46.6 78.6 46.6 83 45.5 87.3 M50.5 75.5 C52 78.6 52 83 51 87.6 M55.5 77 C57 79.6 57 83 56 86.4"
                strokeWidth="0.8"
              />
              <path d="M27.3 76.6 q2.4 .6 1.9 3 q2.4 .6 1.6 3.1 q2.4 .6 1.3 3.2 q2.2 .7 1 3" strokeWidth="0.8" fill={dark ? "#F6EBDF" : "#FFFDF9"} />
              <path d="M47.6 79.8 L51.6 79.7" stroke="#C99A3E" strokeWidth="1.4" />
              <circle cx="49.6" cy="78.9" r="0.8" fill="#E8C877" stroke="none" />
            </g>
          </g>
        </svg>
      </div>

      <div className="flex flex-col justify-center">
        <div className="flex items-center gap-1.5 leading-none">
          <span
            className={`font-display text-lg sm:text-[1.2rem] font-medium tracking-tight ${
              isOnWine ? 'text-[#FCF6EE]' : isDark ? 'text-white' : 'text-[#3B2418]'
            }`}
          >
            {brandText}
          </span>
          <span className="w-1.5 h-1.5 rounded-full bg-[#A9744E] inline-block shadow-2xs mb-0.5" />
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
