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
  <div className="p-5 sm:p-6 rounded-[1.5rem] bg-white border border-[#F5D9E5]/80 transition-shadow duration-500 hover:shadow-[0_24px_50px_-30px_rgba(133,15,55,0.3)]">
    <div className="flex items-center justify-between gap-3">
      <p className="text-[10.5px] uppercase tracking-[0.14em] text-[#784453]">{title}</p>
      {icon && <span className="text-[#850F37]/60 [&_svg]:w-4 [&_svg]:h-4 [&_svg]:text-current">{icon}</span>}
    </div>
    <p className="mt-3 font-serif-elegant text-[2.25rem] leading-none font-medium text-[#300715] tabular-nums">{value}</p>
    {(subtitle || trend) && (
      <p className="mt-3 text-[11.5px] text-[#784453]">
        {trend ?? subtitle}
      </p>
    )}
  </div>
);
