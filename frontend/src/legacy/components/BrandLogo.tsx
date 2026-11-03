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

  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      {/* Bespoke Emblem: Wine & Rose Blossom Knot Monogram */}
      <div className={`relative ${iconDimensions} shrink-0 group`}>
        <svg
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full drop-shadow-sm transition-transform duration-300 group-hover:scale-105"
        >
          <defs>
            <linearGradient id="wineGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#A51846" />
              <stop offset="100%" stopColor="#850F37" />
            </linearGradient>
            <linearGradient id="roseGradient" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#E7627D" />
              <stop offset="100%" stopColor="#FDBEC0" />
            </linearGradient>
            <linearGradient id="ivoryGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFF9E8" />
              <stop offset="100%" stopColor="#F5D9E5" />
            </linearGradient>
            <filter id="glowSubtle" x="-10%" y="-10%" width="120%" height="120%">
              <feDropShadow dx="0" dy="1" stdDeviation="1.5" floodColor="#850F37" floodOpacity="0.3" />
            </filter>
          </defs>

          {/* Outer Rounded-Hexagon Crest / Petal Medallion */}
          <rect
            x="4"
            y="4"
            width="92"
            height="92"
            rx="28"
            fill={isOnWine ? '#5E0824' : isDark ? '#2B0512' : '#FFF9E8'}
            stroke={isOnWine ? '#FDBEC0' : isDark ? '#850F37' : '#F5D9E5'}
            strokeWidth="2.5"
          />

          {/* Wine Atelier Ribbon Loop (forming the majestic 'U' silhouette) */}
          <path
            d="M26 30 C 26 66, 42 78, 50 78 C 58 78, 74 66, 74 30"
            stroke={isOnWine ? '#FFF9E8' : isDark ? '#FFF9E8' : 'url(#wineGradient)'}
            strokeWidth="8"
            strokeLinecap="round"
            filter="url(#glowSubtle)"
          />

          {/* Coral Rose Cross Blossom Ribbon */}
          <path
            d="M34 24 C 34 50, 66 50, 66 24"
            stroke="url(#roseGradient)"
            strokeWidth="5.5"
            strokeLinecap="round"
          />

          {/* Central Petal Heart Embrace Silhouette */}
          <path
            d="M50 42 C 45 35, 38 38, 38 46 C 38 56, 50 64, 50 64 C 50 64, 62 56, 62 46 C 62 38, 55 35, 50 42 Z"
            fill={isOnWine ? '#FDBEC0' : '#850F37'}
            opacity="0.95"
          />

          {/* Radiant Solitaire Starlet ✦ (Symbolizing the Wedding Gem) */}
          <path
            d="M50 14 L52.5 20 L58.5 22.5 L52.5 25 L50 31 L47.5 25 L41.5 22.5 L47.5 20 Z"
            fill={isOnWine ? '#FFF9E8' : isDark ? '#FDBEC0' : '#850F37'}
          />

          {/* Micro Pearl Accent */}
          <circle cx="50" cy="51" r="2.5" fill="#FFF9E8" />
        </svg>
      </div>

      {/* Brand Typography Lockup (Crisp, High-Fashion Editorial) */}
      <div className="flex flex-col justify-center">
        <div className="flex items-center gap-1.5 leading-none">
          <span
            className={`font-['Cormorant_Garamond'] text-xl sm:text-[1.375rem] font-bold tracking-tight ${
              isOnWine ? 'text-[#FFF9E8]' : isDark ? 'text-white' : 'text-[#850F37]'
            }`}
          >
            {brandText}
          </span>
          <span className="w-1.5 h-1.5 rounded-full bg-[#E7627D] inline-block shadow-2xs mb-0.5" />
        </div>

        {withTagline && (
          <span
            className={`font-sans ${serifSizes} font-semibold uppercase mt-0.5 ${
              isOnWine ? 'text-[#FDBEC0]' : isDark ? 'text-[#FDBEC0]' : 'text-[#850F37]/80'
            }`}
          >
            {subtitleText}
          </span>
        )}
      </div>
    </div>
  );
};
