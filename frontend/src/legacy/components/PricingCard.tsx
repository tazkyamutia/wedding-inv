import React from 'react';
import { Link } from 'react-router-dom';
import { Check, ArrowRight, Sparkles, Crown, Heart } from 'lucide-react';
import { motion } from 'motion/react';
import { PricingPackage } from '../data/packages';
import { TiltCard3D } from '../../components/three-d';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface PricingCardProps {
  pkg: PricingPackage;
  index?: number;
  isSelected?: boolean;
  onSelect?: (pkgId: string) => void;
}

export const PricingCard: React.FC<PricingCardProps> = ({ 
  pkg, 
  index = 0,
  isSelected = false,
  onSelect,
}) => {
  const reducedMotion = useReducedMotion();
  const isPremium = pkg.isPopular || pkg.id === 'premium';
  const isEksklusif = pkg.id === 'eksklusif';
  const discountPercent = Math.round(((pkg.originalPrice - pkg.price) / pkg.originalPrice) * 100);

  const motionProps = reducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 24 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, margin: '-20px' },
        transition: {
          duration: 0.5,
          delay: index * 0.12,
          ease: [0.16, 1, 0.3, 1] as const,
        },
      };

  return (
    <motion.div
      {...motionProps}
      className={`h-full transition-transform duration-300 ease-out ${
        isSelected
          ? '-translate-y-2.5 z-20'
          : 'translate-y-0 z-0 hover:-translate-y-2.5 hover:z-20'
      }`}
      onClick={() => onSelect?.(pkg.id)}
    >
      <TiltCard3D maxTiltDeg={2} className="h-full">
        <div className="relative h-full group pt-3 sm:pt-3.5 flex flex-col">
          {/* ========================================================
              UNIQUE ANIMATION 1: BASIC (Organic Petal Ambient Glow)
             ======================================================== */}
          {!isPremium && !isEksklusif && (
            <motion.div
              animate={reducedMotion ? {} : { scale: [1, 1.15, 1], opacity: [0.25, 0.45, 0.25] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute top-0 -right-6 w-24 h-24 rounded-full bg-[radial-gradient(circle,#FDBEC0_0%,transparent_70%)] pointer-events-none -z-10 group-hover:scale-130 transition-transform duration-700"
              aria-hidden="true"
            />
          )}

          {/* ========================================================
              UNIQUE ANIMATION 2: PREMIUM (Aurora Breathing Halo Glow)
             ======================================================== */}
          {isPremium && (
            <motion.div
              animate={
                reducedMotion
                  ? {}
                  : {
                      opacity: isSelected ? 0.95 : [0.65, 0.95, 0.65],
                      scale: [0.995, 1.025, 0.995],
                    }
              }
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute top-2 -inset-x-1 bottom-0 rounded-2xl bg-gradient-to-r from-[#850F37]/25 via-[#E7627D]/40 to-[#850F37]/25 blur-md pointer-events-none -z-10 group-hover:opacity-100 group-hover:blur-lg transition-all duration-500"
              aria-hidden="true"
            />
          )}

          {/* ========================================================
              TOP BADGE: FLOATING WITHOUT OVERFLOW CLIPPING
             ======================================================== */}
          {pkg.badge && (
            <div className="absolute top-0 left-1/2 -translate-x-1/2 whitespace-nowrap z-30 pointer-events-none">
              {isPremium ? (
                <span className={`relative inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[10.5px] font-bold tracking-wider uppercase transition-all duration-300 ${
                  isSelected
                    ? 'bg-[#850F37] text-[#FFF9E8] shadow-lg shadow-[#850F37]/50 ring-2 ring-[#850F37]'
                    : 'bg-[#850F37] text-[#FFF9E8] shadow-md shadow-[#850F37]/40 ring-2 ring-white group-hover:ring-[#850F37]/30'
                }`}>
                  <motion.div
                    animate={reducedMotion ? {} : { rotate: [0, 360] }}
                    transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
                    className="shrink-0"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#FDBEC0]" />
                  </motion.div>
                  <span>{pkg.badge}</span>
                </span>
              ) : (
                <span className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[10.5px] font-bold tracking-wider uppercase transition-all duration-300 ${
                  isSelected
                    ? 'bg-gradient-to-r from-[#FFF9E8] via-[#FFF3D6] to-[#FFF9E8] text-[#8C6D23] border border-[#C9A66B] shadow-md ring-2 ring-[#C9A66B]/50'
                    : 'bg-gradient-to-r from-[#FFF9E8] via-[#FFF3D6] to-[#FFF9E8] text-[#8C6D23] border border-[#E8D5A3] shadow-sm ring-2 ring-white group-hover:ring-[#C9A66B]/30'
                }`}>
                  <motion.div
                    animate={reducedMotion ? {} : { y: [0, -2, 0], rotate: [0, -3, 3, 0] }}
                    transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                    className="shrink-0"
                  >
                    <Crown className="w-3.5 h-3.5 text-[#C9A66B]" />
                  </motion.div>
                  <span>{pkg.badge}</span>
                </span>
              )}
            </div>
          )}

          {/* ========================================================
              CARD CONTENT SHELL (Interactive States & Luxury Tints)
             ======================================================== */}
          <div
            className={`relative rounded-2xl p-5 sm:p-5.5 flex flex-col justify-between transition-all duration-300 h-full flex-1 cursor-pointer ${
              isSelected
                ? isPremium
                  ? 'bg-gradient-to-b from-[#FFF7F9] via-[#FFFFFF] to-[#FFF9FB] border-2 border-[#850F37] shadow-xl shadow-[#850F37]/25 ring-2 ring-[#850F37]/25'
                  : isEksklusif
                  ? 'bg-gradient-to-b from-[#FFFDF9] via-[#FFFFFF] to-[#FFFDF9] border-2 border-[#C9A66B] shadow-xl shadow-[#C9A66B]/25 ring-2 ring-[#C9A66B]/25'
                  : 'bg-[#FFFFFF] border-2 border-[#850F37] shadow-xl shadow-[#850F37]/15 ring-2 ring-[#850F37]/20'
                : isPremium
                ? 'bg-gradient-to-b from-[#FFF7F9] via-[#FFFFFF] to-[#FFF9FB] border-2 border-[#850F37]/85 shadow-sm shadow-[#850F37]/10 ring-1 ring-[#850F37]/15 group-hover:shadow-xl group-hover:shadow-[#850F37]/20 group-hover:border-[#850F37]'
                : isEksklusif
                ? 'bg-gradient-to-b from-[#FFFDF9] via-[#FFFFFF] to-[#FFFDF9] border border-[#E5CF9F]/90 shadow-2xs group-hover:shadow-xl group-hover:shadow-[#C9A66B]/20 group-hover:border-[#C9A66B]'
                : 'bg-[#FFFFFF] border border-[#F5D9E5]/80 shadow-2xs group-hover:shadow-lg group-hover:shadow-black/8 group-hover:border-[#850F37]/40'
            }`}
          >
            {/* Liquid Gold Foil Reflection Sheen - Self-contained overflow */}
            {isEksklusif && (
              <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none z-10">
                <motion.div
                  animate={reducedMotion ? {} : { x: ['-120%', '280%'] }}
                  transition={{ duration: 4.5, repeat: Infinity, repeatDelay: 3.5, ease: 'easeInOut' }}
                  className="w-1/2 h-full -skew-x-20 bg-gradient-to-r from-transparent via-[#E8D5A3]/30 to-transparent pointer-events-none"
                  aria-hidden="true"
                />
              </div>
            )}

            <div>
              {/* Header: Package Name with Optional Heart Icon for Basic */}
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-1.5">
                  <h3 className="font-display text-xl sm:text-[1.35rem] font-bold text-[#300715] tracking-tight">
                      {pkg.name}
                    </h3>
                    {!isPremium && !isEksklusif && (
                      <motion.span
                        animate={reducedMotion ? {} : { scale: [1, 1.15, 1] }}
                        transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                        className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-[#FFF9E8] border border-[#F5D9E5] text-[#850F37]"
                        title="Momen Intim"
                      >
                        <Heart className="w-2.5 h-2.5 fill-[#FDBEC0] text-[#850F37]" />
                      </motion.span>
                    )}
                  </div>
                </div>

              {/* Tagline */}
              <p className="text-[11.5px] text-[#784453] mb-3 leading-relaxed">
                {pkg.tagline}
              </p>

              {/* Pricing Display */}
              <div className="pb-3 mb-3.5 border-b border-[#F5D9E5]/70">
                <div className="flex items-baseline gap-1.5">
                  <span className={`font-display text-2xl sm:text-[1.85rem] font-bold text-[#850F37] tracking-tight tabular-nums transition-transform duration-300 origin-left inline-block ${isPremium ? 'group-hover:scale-103' : ''}`}>
                    Rp {pkg.price.toLocaleString('id-ID')}
                  </span>
                  <span className="text-[11px] text-[#784453] font-normal">/ {pkg.period}</span>
                </div>

                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[11px] text-[#784453]/60 line-through tabular-nums">
                    Rp {pkg.originalPrice.toLocaleString('id-ID')}
                  </span>
                  <span
                    className={`text-[9.5px] font-semibold px-1.5 py-0.5 rounded transition-transform group-hover:scale-105 duration-200 ${
                      isPremium
                        ? 'bg-[#F5D9E5] text-[#850F37]'
                        : isEksklusif
                        ? 'bg-[#FFF9E8] text-[#8C6D23] border border-[#E8D5A3]/60'
                        : 'bg-[#FFF9E8] text-[#784453] border border-[#F5D9E5]'
                    }`}
                  >
                    Hemat {discountPercent}%
                  </span>
                </div>
              </div>

              {/* Features Checklist with Highlight Accents */}
              <ul className="space-y-2 mb-4">
                {pkg.features.map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs group/item transition-colors">
                    <div
                      className={`w-3.5 h-3.5 rounded-full flex items-center justify-center shrink-0 mt-0.5 transition-transform duration-200 group-hover/item:scale-115 ${
                        feature.highlight
                          ? isEksklusif
                            ? 'bg-[#8C6D23] text-[#FFF9E8]'
                            : 'bg-[#850F37] text-[#FFF9E8]'
                          : isEksklusif
                          ? 'bg-[#FFF9E8] border border-[#E8D5A3] text-[#8C6D23]'
                          : 'bg-[#FFF9E8] border border-[#F5D9E5] text-[#850F37]'
                      }`}
                    >
                      <Check className="w-2.5 h-2.5 stroke-[2.5]" />
                    </div>
                    <div className="flex-1 flex items-center justify-between gap-1 leading-snug">
                      <span className={`text-[11.5px] transition-colors ${
                        feature.highlight
                          ? 'font-semibold text-[#300715]'
                          : 'text-[#4A1525] group-hover/item:text-[#850F37]'
                      }`}>
                        {feature.text}
                      </span>
                      {feature.tag && (
                        <span className={`text-[8.5px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider shrink-0 ${
                          isPremium
                            ? 'bg-[#F5D9E5] text-[#850F37]'
                            : 'bg-[#FFF3D6] text-[#8C6D23] border border-[#E8D5A3]'
                        }`}>
                          {feature.tag}
                        </span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* CTA Button with Interactive Light Shimmer Sweep & Spring Action */}
            <Link
              to={`/template?paket=${pkg.id}`}
              onClick={(e) => e.stopPropagation()}
              className={`relative overflow-hidden group/btn w-full py-2.5 px-3.5 rounded-xl text-center text-xs font-semibold transition-all duration-300 flex items-center justify-center gap-1.5 min-h-[40px] cursor-pointer hover:scale-[1.02] active:scale-[0.98] ${
                isPremium
                  ? 'bg-[#850F37] hover:bg-[#700C2E] text-[#FFF9E8] shadow-sm shadow-[#850F37]/35 hover:shadow-lg hover:shadow-[#850F37]/40 ring-1 ring-[#850F37]/20'
                  : isEksklusif
                  ? 'bg-gradient-to-r from-[#300715] via-[#4A0A1F] to-[#300715] hover:from-[#5E0824] hover:to-[#850F37] text-[#FFF9E8] shadow-2xs hover:shadow-sm'
                  : 'bg-[#FFF9E8] hover:bg-[#850F37] text-[#850F37] hover:text-[#FFF9E8] border border-[#F5D9E5] hover:border-[#850F37] shadow-2xs'
              }`}
            >
              <span className="relative z-10">{pkg.ctaText}</span>
              <ArrowRight className="w-3.5 h-3.5 relative z-10 group-hover/btn:translate-x-1.5 transition-transform duration-300" />
              {/* Shimmer sweep effect */}
              <div
                className="absolute inset-0 -translate-x-full group-hover/btn:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/25 to-transparent pointer-events-none"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>
      </TiltCard3D>
    </motion.div>
  );
};
