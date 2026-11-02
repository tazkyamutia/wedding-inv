import React from 'react';
import { Link } from 'react-router-dom';
import { Check, X, Sparkles, ArrowRight } from 'lucide-react';
import { PricingPackage } from '../data/packages';
import { TiltCard3D } from '../../components/three-d';

interface PricingCardProps {
  pkg: PricingPackage;
}

export const PricingCard: React.FC<PricingCardProps> = ({ pkg }) => {
  return (
    <TiltCard3D maxTiltDeg={5} className="h-full">
      <div
        className={`relative rounded-2xl p-6 sm:p-7 flex flex-col justify-between transition-all duration-300 h-full ${
          pkg.isPopular
            ? 'bg-[#FFFFFF] border-2 border-[#850F37] shadow-md z-10'
            : 'bg-[#FFFFFF] border border-[#F5D9E5] shadow-2xs hover:shadow-sm'
        }`}
      >
        {/* Popular Badge */}
        {pkg.badge && (
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap">
            <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-medium bg-[#850F37] text-[#FFF9E8] shadow-xs border border-[#FDBEC0]/40">
              <Sparkles className="w-3.5 h-3.5" />
              {pkg.badge}
            </span>
          </div>
        )}

        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-['Playfair_Display'] text-xl font-semibold text-[#300715]">
              {pkg.name}
            </h3>
            {pkg.isPopular && (
              <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-[#FFF9E8] text-[#850F37] border border-[#F5D9E5]">
                Paling Diminati
              </span>
            )}
          </div>

          <p className="text-xs text-[#784453] min-h-[32px] mb-5 leading-relaxed">
            {pkg.tagline}
          </p>

          {/* Pricing display */}
          <div className="pb-5 mb-5 border-b border-[#F5D9E5]">
            <div className="flex items-baseline gap-2">
              <span className="font-['Playfair_Display'] text-3xl sm:text-4xl font-semibold text-[#850F37]">
                Rp {pkg.price.toLocaleString('id-ID')}
              </span>
              <span className="text-xs text-[#784453] font-medium">/ {pkg.period}</span>
            </div>

            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs text-stone-400 line-through">
                Rp {pkg.originalPrice.toLocaleString('id-ID')}
              </span>
              <span className="text-[11px] font-medium text-[#850F37] bg-[#F5D9E5]/60 px-2 py-0.5 rounded-md">
                Hemat {Math.round((1 - pkg.price / pkg.originalPrice) * 100)}%
              </span>
            </div>
          </div>

          {/* Features Checklist */}
          <div className="space-y-3 mb-6">
            <p className="text-xs font-medium text-[#300715]">
              Fitur yang Didapat:
            </p>
            <ul className="space-y-2">
              {pkg.features.map((feature, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-xs">
                  {feature.included ? (
                    <div className="w-4 h-4 rounded-full bg-[#FFF9E8] border border-[#F5D9E5] text-[#850F37] flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3 h-3 stroke-[2.5]" />
                    </div>
                  ) : (
                    <div className="w-4 h-4 rounded-full bg-stone-100 text-stone-300 flex items-center justify-center shrink-0 mt-0.5">
                      <X className="w-3 h-3 stroke-[2]" />
                    </div>
                  )}
                  <span className={feature.included ? 'text-[#300715]' : 'text-stone-400 line-through'}>
                    {feature.text}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* CTA Button */}
        <Link
          to={`/template?paket=${pkg.id}`}
          className={`w-full py-2.5 px-4 rounded-xl text-center text-sm font-medium transition-colors flex items-center justify-center gap-2 min-h-[44px] ${
            pkg.isPopular
              ? 'bg-[#850F37] hover:bg-[#700C2E] text-[#FFF9E8] shadow-xs'
              : 'bg-[#FFF9E8] hover:bg-[#F5D9E5]/50 text-[#850F37] border border-[#F5D9E5]'
          }`}
        >
          <span>{pkg.ctaText}</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </TiltCard3D>
  );
};
