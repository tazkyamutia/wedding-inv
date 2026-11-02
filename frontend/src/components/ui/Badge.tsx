import React from 'react';

export type BadgeTone = 'neutral' | 'rose' | 'sage' | 'gold' | 'danger';

export interface BadgeProps {
  children: React.ReactNode;
  tone?: BadgeTone;
  variant?: BadgeTone;
  className?: string;
}

const toneClasses: Record<BadgeTone, string> = {
  neutral: 'text-ink-muted',
  rose: 'text-rose-clay font-medium',
  sage: 'text-sage font-medium',
  gold: 'text-[#9A7638] font-medium',
  danger: 'text-red-700 font-medium',
};

/**
 * Clean unboxed typographic metadata label following Zero-Pill discipline.
 */
export const Badge: React.FC<BadgeProps> = ({
  children,
  tone,
  variant,
  className = '',
}) => {
  const effectiveTone = tone || variant || 'neutral';
  return (
    <span
      className={[
        'inline-flex items-center text-xs tracking-wide whitespace-nowrap shrink-0',
        toneClasses[effectiveTone],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </span>
  );
};
