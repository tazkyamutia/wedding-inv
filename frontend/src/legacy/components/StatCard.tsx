import React from 'react';

interface StatCardProps {
  title: string;
  value: number | string;
  subtitle?: string;
  icon?: React.ReactNode;
  trend?: string;
  trendType?: 'positive' | 'neutral' | 'negative';
  colorTheme?: 'blush' | 'sage' | 'charcoal' | 'gold';
}

/** Kartu angka bergaya elegan: label kecil kapital, angka serif, keterangan tipis. */
export const StatCard: React.FC<StatCardProps> = ({ title, value, subtitle, icon, trend }) => (
  <div className="p-5 sm:p-6 rounded-[1.5rem] bg-white border border-[#EBE0D3]/80 transition-shadow duration-500 hover:shadow-[0_24px_50px_-30px_rgba(59, 36, 24,0.3)]">
    <div className="flex items-center justify-between gap-3">
      <p className="text-[11px] sm:text-[10.5px] uppercase tracking-[0.14em] text-[#7A6455]">{title}</p>
      {icon && <span className="text-[#3B2418]/60 [&_svg]:w-4 [&_svg]:h-4 [&_svg]:text-current">{icon}</span>}
    </div>
    <p className="mt-3 font-serif-elegant text-[1.4rem] leading-none font-medium text-[#2B1A11] tabular-nums">{value}</p>
    {(subtitle || trend) && (
      <p className="mt-3 text-[11.5px] text-[#7A6455]">
        {trend ?? subtitle}
      </p>
    )}
  </div>
);
