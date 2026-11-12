import React from 'react';

interface AmoresaLockupProps {
  scriptText?: string;
  serifText?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  textColor?: string;
  serifColor?: string;
  className?: string;
  align?: 'left' | 'center' | 'right';
}

export const AmoresaLockup: React.FC<AmoresaLockupProps> = ({
  scriptText = 'Amoresa',
  serifText = 'THE SEASONS',
  size = 'md',
  textColor = 'text-[#3B2418]',
  serifColor,
  className = '',
  align = 'center',
}) => {
  const alignClass = {
    left: 'items-start text-left',
    center: 'items-center text-center',
    right: 'items-end text-right',
  }[align];

  const sizeConfig = {
    sm: {
      script: 'text-2xl sm:text-3xl',
      serif: 'text-[9px] tracking-[0.25em] mt-0.5',
    },
    md: {
      script: 'text-3.5xl sm:text-4xl',
      serif: 'text-[11px] sm:text-xs tracking-[0.28em] mt-1',
    },
    lg: {
      script: 'text-5xl sm:text-6xl',
      serif: 'text-xs sm:text-sm tracking-[0.3em] mt-1.5',
    },
    xl: {
      script: 'text-6xl sm:text-7xl',
      serif: 'text-sm sm:text-base tracking-[0.32em] mt-2',
    },
    '2xl': {
      script: 'text-7xl sm:text-8xl',
      serif: 'text-base sm:text-lg tracking-[0.35em] mt-2.5',
    },
  }[size];

  return (
    <div className={`inline-flex flex-col select-none relative ${alignClass} ${className}`}>
      {/* Primary Flourish Script ("Amoresa" Style) */}
      <span
        className={`font-amoresa ${sizeConfig.script} ${textColor} leading-tight font-normal tracking-wide drop-shadow-2xs transform -rotate-1`}
      >
        {scriptText}
      </span>

      {/* Interlocking Capital Serif ("THE SEASONS" Style) */}
      <span
        className={`font-seasons ${sizeConfig.serif} ${serifColor || textColor} font-medium drop-shadow-xs relative z-10`}
      >
        {serifText}
      </span>
    </div>
  );
};
