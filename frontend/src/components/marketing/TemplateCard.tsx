import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, Sparkles } from 'lucide-react';
import { Template } from '../../types';
import { Badge, Button } from '../ui';
import { DepthLayer3D, TiltCard } from '../three-d';
import { ThemeMiniRender } from './ThemeMiniRender';
import { dataLayer } from '../../lib/dataLayer';

export interface TemplateCardProps {
  template: Template;
  mode?: 'landing' | 'catalog';
}

const paketLabelMap: Record<Template['paketMinimal'], string> = {
  basic: 'Basic',
  premium: 'Premium',
  eksklusif: 'Eksklusif',
};

export const TemplateCard: React.FC<TemplateCardProps> = ({
  template,
  mode = 'catalog',
}) => {
  const navigate = useNavigate();

  const handleUseTemplate = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const session = dataLayer.getSessionSync();
    if (!session) {
      await dataLayer.loginDemoAccount('pasangan');
    }
    navigate(`/app/undangan/inv-laras-bima/editor?template=${encodeURIComponent(template.slug)}`);
  };

  return (
    <TiltCard maxTiltDeg={2.5} className="h-full">
      <article className="group h-full rounded-2xl bg-[#FFFFFF] border border-[#F5D9E5]/80 overflow-hidden transition-all duration-300 flex flex-col shadow-2xs hover:shadow-sm hover:border-[#850F37]/30">
        {/* Aspect Ratio Container for Authentic Invitation Preview */}
        <div
          onClick={() => navigate(`/template/${template.slug}`)}
          className="relative aspect-[3/4] w-full overflow-hidden bg-[#FFF9E8] cursor-pointer"
        >
          <ThemeMiniRender template={template} />

          {/* Dominant color swatches at top-right lifted in Z-space */}
          <DepthLayer3D
            depthZ={14}
            className="absolute top-2 right-2 sm:top-2.5 sm:right-2.5 flex items-center gap-1 z-10 bg-white/95 backdrop-blur-xs px-2 py-0.5 rounded-full border border-[#F5D9E5] shadow-2xs"
          >
            <div className="flex items-center gap-1" aria-label="Palet warna dominan">
              {template.warnaDominan.map((hex) => (
                <span
                  key={hex}
                  style={{ backgroundColor: hex }}
                  className="w-2 h-2 rounded-full border border-black/15 shrink-0"
                />
              ))}
            </div>
          </DepthLayer3D>

          {/* Hover / Focus Overlay with Preview & Pakai Template */}
          <div className="absolute inset-0 bg-[#300715]/70 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-200 flex flex-col items-center justify-center p-3 gap-2 z-20">
            <DepthLayer3D depthZ={22} className="w-full max-w-[150px] space-y-2">
              <Button
                size="sm"
                variant="outline"
                className="w-full bg-white/95 text-[#300715] border-white hover:bg-white text-xs py-1.5"
                leftIcon={<Eye className="w-3.5 h-3.5 text-[#850F37]" />}
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/template/${template.slug}`);
                }}
              >
                {mode === 'landing' ? 'Coba langsung' : 'Preview'}
              </Button>
              <Button
                size="sm"
                variant="primary"
                className="w-full !bg-[#850F37] hover:!bg-[#700C2E] !text-[#FFF9E8] shadow-xs text-xs py-1.5"
                onClick={handleUseTemplate}
              >
                Pakai Template
              </Button>
            </DepthLayer3D>
          </div>
        </div>

        {/* Card Body */}
        <div className="p-2.5 sm:p-3.5 flex-1 flex flex-col justify-between gap-2">
          <div>
            {/* Metadata row: Kategori · Paket · 3D */}
            <div className="flex items-center gap-1.5 flex-wrap mb-1 text-[11px] sm:text-xs">
              <span className="font-medium text-[#784453]">{template.kategori}</span>
              <span className="text-[#A87B8A]" aria-hidden="true">
                ·
              </span>
              <span className="font-semibold text-[#850F37]">
                {paketLabelMap[template.paketMinimal]}
              </span>
              {template.punya3D && (
                <>
                  <span className="text-[#A87B8A]" aria-hidden="true">
                    ·
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#850F37]">
                    <Sparkles className="w-3 h-3 text-[#850F37]" aria-hidden="true" />
                    3D
                  </span>
                </>
              )}
            </div>

            <Link
              to={`/template/${template.slug}`}
              className="font-display text-base sm:text-lg font-semibold text-[#300715] tracking-tight group-hover:text-[#850F37] transition-colors block truncate"
            >
              {template.nama}
            </Link>

            {template.deskripsi && (
              <p className="text-xs text-[#784453] mt-0.5 line-clamp-2 leading-relaxed hidden sm:block">
                {template.deskripsi}
              </p>
            )}
          </div>

          <div className="pt-2 sm:pt-2.5 border-t border-[#F5D9E5] flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[11px] sm:text-xs">
            <span className="text-[#784453] tabular-nums truncate">
              {template.populer.toLocaleString('id-ID')} pasangan
            </span>
            <Link
              to={`/template/${template.slug}`}
              className="font-semibold text-[#850F37] hover:underline whitespace-nowrap shrink-0 inline-flex items-center gap-0.5"
            >
              <span>{mode === 'landing' ? 'Coba' : 'Preview'}</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </article>
    </TiltCard>
  );
};
