import React from 'react';
import { Link } from 'react-router-dom';
import { Check, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { PricingPackage } from '../data/packages';
import { SMOOTH_EASE } from './Reveal';

export interface PlanCardViewProps {
  name: string;
  tagline: string;
  price: string;
  period: string;
  originalPrice?: string;
  saving?: string;
  features: Array<{ text: string; highlight?: boolean }>;
  ctaText: string;
  /** Tujuan tautan tombol; jika tidak ada, `onCta` yang dipanggil. */
  ctaTo?: string;
  onCta?: () => void;
  featured?: boolean;
  badge?: string;
  isSelected?: boolean;
  onSelect?: () => void;
  index?: number;
}

/**
 * Kartu paket bergaya elegan: tenang, tanpa animasi berlebihan.
 * Paket unggulan memakai latar wine; paket lain putih dengan garis tipis.
 */
export const PlanCardView: React.FC<PlanCardViewProps> = ({
  name,
  tagline,
  price,
  period,
  originalPrice,
  saving,
  features,
  ctaText,
  ctaTo,
  onCta,
  featured = false,
  badge,
  isSelected = false,
  onSelect,
  index = 0,
}) => {
  const btnClass = `group/btn w-full min-h-[44px] px-5 py-2.5 rounded-full text-[13px] font-medium flex items-center justify-center gap-2 transition-colors duration-300 ${
    featured
      ? 'bg-[#FCF6EE] text-[#3B2418] hover:bg-white'
      : 'border border-[#3B2418]/30 text-[#3B2418] hover:bg-[#3B2418] hover:text-[#FCF6EE] hover:border-[#3B2418]'
  }`;
  const btnInner = (
    <>
      <span>{ctaText}</span>
      <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover/btn:translate-x-1" />
    </>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-20px' }}
      transition={{ duration: 0.6, delay: index * 0.1, ease: SMOOTH_EASE }}
      onClick={onSelect}
      className={`relative h-full rounded-[1.75rem] p-7 sm:p-8 flex flex-col cursor-pointer transition-[box-shadow,border-color,transform] duration-500 hover:-translate-y-1 ${
        featured
          ? 'bg-[#3B2418] text-[#FCF6EE] shadow-[0_30px_60px_-30px_rgba(59, 36, 24,0.6)]'
          : `bg-white text-[#2B1A11] border ${
              isSelected ? 'border-[#3B2418]/50' : 'border-[#EBE0D3]/80'
            } hover:shadow-[0_24px_50px_-30px_rgba(59, 36, 24,0.3)]`
      } ${isSelected && featured ? 'ring-2 ring-offset-4 ring-offset-[#FFFDF9] ring-[#3B2418]/40' : ''}`}
    >
      {badge && (
        <span
          className={`absolute top-6 right-6 text-[11px] sm:text-[10px] uppercase tracking-[0.14em] ${
            featured ? 'text-[#F7C9A3]' : 'text-[#3B2418]/70'
          }`}
        >
          {badge}
        </span>
      )}

      <h3 className="font-serif-elegant text-[1.3rem] leading-tight font-medium">{name}</h3>
      <p className={`mt-1 text-xs ${featured ? 'text-[#F7C9A3]' : 'text-[#7A6455]'}`}>{tagline}</p>

      <div className={`mt-6 pb-6 border-b ${featured ? 'border-white/15' : 'border-[#EBE0D3]/80'}`}>
        <div className="flex items-baseline gap-1.5">
          <span className="font-serif-elegant text-[1.4rem] leading-none font-medium tabular-nums">{price}</span>
          <span className={`text-[11px] ${featured ? 'text-[#F7C9A3]' : 'text-[#7A6455]'}`}>/ {period}</span>
        </div>
        {(originalPrice || saving) && (
          <div className={`mt-2 flex items-center gap-2 text-[11px] ${featured ? 'text-[#F7C9A3]/80' : 'text-[#7A6455]/70'}`}>
            {originalPrice && <span className="line-through tabular-nums">{originalPrice}</span>}
            {saving && <span>· {saving}</span>}
          </div>
        )}
      </div>

      <ul className="mt-6 space-y-3 flex-1">
        {features.map((f) => (
          <li key={f.text} className="flex items-start gap-2.5 text-[12.5px] leading-snug">
            <Check
              className={`w-3.5 h-3.5 mt-0.5 shrink-0 stroke-[1.75] ${
                featured ? 'text-[#F7C9A3]' : 'text-[#3B2418]'
              }`}
            />
            <span className={featured ? 'text-[#FCF6EE]/90' : 'text-[#4A3427]'}>{f.text}</span>
          </li>
        ))}
      </ul>

      <div className="mt-8">
        {ctaTo ? (
          <Link to={ctaTo} onClick={(e) => e.stopPropagation()} className={btnClass}>
            {btnInner}
          </Link>
        ) : (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onCta?.();
            }}
            className={`${btnClass} cursor-pointer`}
          >
            {btnInner}
          </button>
        )}
      </div>
    </motion.div>
  );
};

interface PricingCardProps {
  pkg: PricingPackage;
  index?: number;
  isSelected?: boolean;
  onSelect?: (pkgId: string) => void;
}

/** Kartu paket untuk landing page (data paket dari server, lihat lib/planCards.ts). */
export const PricingCard: React.FC<PricingCardProps> = ({ pkg, index = 0, isSelected = false, onSelect }) => {
  const discountPercent = Math.round(((pkg.originalPrice - pkg.price) / pkg.originalPrice) * 100);
  return (
    <PlanCardView
      index={index}
      name={pkg.name}
      tagline={pkg.tagline}
      price={`Rp ${pkg.price.toLocaleString('id-ID')}`}
      period={pkg.period}
      originalPrice={`Rp ${pkg.originalPrice.toLocaleString('id-ID')}`}
      saving={`Hemat ${discountPercent}%`}
      features={pkg.features.filter((f) => f.included)}
      ctaText={pkg.ctaText}
      ctaTo={`/template?paket=${pkg.id}`}
      featured={pkg.isPopular || pkg.id === 'premium'}
      badge={pkg.isPopular ? pkg.badge : undefined}
      isSelected={isSelected}
      onSelect={() => onSelect?.(pkg.id)}
    />
  );
};
