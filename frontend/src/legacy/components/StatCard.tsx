import React from 'react';

interface StatCardProps {
  title: string;
  value: number | string;
  subtitle?: string;
  icon: React.ReactNode;
  trend?: string;
  trendType?: 'positive' | 'neutral' | 'negative';
  colorTheme?: 'blush' | 'sage' | 'charcoal' | 'gold';
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  trend,
  trendType = 'neutral',
  colorTheme = 'blush',
}) => {
  const themeStyles = {
    blush: {
      iconBg: 'bg-[#E8C4C4]/35 text-[#8C3A48]',
      border: 'border-[#E8DFD8]',
    },
    sage: {
      iconBg: 'bg-[#9CAF88]/30 text-[#435C33]',
      border: 'border-[#E8DFD8]',
    },
    charcoal: {
      iconBg: 'bg-stone-100 text-stone-700',
      border: 'border-[#E8DFD8]',
    },
    gold: {
      iconBg: 'bg-amber-100 text-amber-800',
      border: 'border-amber-200',
    },
  }[colorTheme];

  return (
    <div className={`p-5 rounded-2xl bg-[#FFFFFF] border ${themeStyles.border} shadow-xs hover:shadow-md transition-shadow`}>
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#737370]">
            {title}
          </p>
          <h3 className="font-['Cormorant_Garamond'] text-2xl sm:text-3xl font-bold text-[#850F37] tabular-nums tracking-tight mt-1">
            {value}
          </h3>
        </div>

        <div className={`p-3 rounded-2xl ${themeStyles.iconBg} shrink-0`}>
          {icon}
        </div>
      </div>

      {(subtitle || trend) && (
        <div className="flex items-center justify-between text-xs pt-2 border-t border-[#E8DFD8]/60">
          {subtitle && <span className="text-[#737370]">{subtitle}</span>}
          {trend && (
            <span
              className={`font-semibold ${
                trendType === 'positive'
                  ? 'text-emerald-600'
                  : trendType === 'negative'
                  ? 'text-rose-600'
                  : 'text-stone-500'
              }`}
            >
              {trend}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
