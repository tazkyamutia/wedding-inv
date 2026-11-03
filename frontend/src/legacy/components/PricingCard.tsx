import React from 'react';
import { Link } from 'react-router-dom';
import { Check, X, ArrowRight } from 'lucide-react';
import { PricingPackage } from '../data/packages';
import { TiltCard3D } from '../../components/three-d';

interface PricingCardProps {
  pkg: PricingPackage;
}

export const PricingCard: React.FC<PricingCardProps> = ({ pkg }) => {
  return (
    <TiltCard3D maxTiltDeg={2.5} className="h-full">
      <div
        className={`relative rounded-3xl p-6 sm:p-7 flex flex-col justify-between transition-all duration-300 h-full ${
          pkg.isPopular
            ? 'bg-[#FFFFFF] border border-[#850F37]/60 shadow-sm ring-1 ring-[#850F37]/15'
            : 'bg-[#FFFFFF] border border-[#F5D9E5]/80 shadow-2xs hover:shadow-xs'
        }`}
      >
        {/* Popular Badge */}
        {pkg.badge && (
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap">
            <span className="inline-block px-3 py-0.5 rounded-full text-[11px] font-medium tracking-wider uppercase bg-[#850F37] text-[#FFF9E8] shadow-2xs">
              {pkg.badge}
            </span>
          </div>
        )}

        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-['Cormorant_Garamond'] text-lg sm:text-xl font-semibold text-[#300715] tracking-tight">
              {pkg.name}
            </h3>
            {pkg.isPopular && (
              <span className="text-[10px] font-medium px-2.5 py-0.5 rounded-full bg-[#FFF9E8] text-[#850F37] border border-[#F5D9E5]">
                Paling Diminati
              </span>
            )}
          </div>

          <p className="text-xs text-[#784453] min-h-[32px] mb-4 leading-relaxed">
            {pkg.tagline}
          </p>

          {/* Pricing display */}
          <div className="pb-4 mb-4 border-b border-[#F5D9E5]/70">
            <div className="flex items-baseline gap-2">
              <span className="font-['Cormorant_Garamond'] text-2xl sm:text-[1.85rem] font-semibold text-[#850F37] tracking-tight">
                Rp {pkg.price.toLocaleString('id-ID')}
              </span>
              <span className="text-xs text-[#784453] font-medium">/ {pkg.period}</span>
            </div>

            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs text-[#784453]/60 line-through">
                Rp {pkg.originalPrice.toLocaleString('id-ID')}
              </span>
              <span className="text-[11px] text-[#784453]/80">
                • Sekali bayar tanpa langganan
              </span>
            </div>
          </div>

          {/* Features Checklist */}
          <div className="space-y-2.5 mb-5">
            <p className="text-xs font-semibold text-[#300715] tracking-wide">
              Fitur Lengkap:
            </p>
            <ul className="space-y-2.5">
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
                  <span className={feature.included ? 'text-[#300715]' : 'text-[#784453]/50 line-through'}>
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
              ? 'bg-[#850F37] hover:bg-[#700C2E] text-[#FFF9E8] shadow-2xs'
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
