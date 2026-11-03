import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, Sparkles } from 'lucide-react';
import { Template } from '../../types';
import { Badge, Button } from '../ui';
import { DepthLayer3D, TiltCard } from '../three-d';
import { ThemeMiniRender } from './ThemeMiniRender';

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

  const handleUseTemplate = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    navigate(`/daftar?template=${encodeURIComponent(template.slug)}`);
  };

  return (
    <TiltCard maxTiltDeg={3} className="h-full">
      <article className="group h-full rounded-2xl bg-[#FFFFFF] border border-[#F5D9E5]/80 overflow-hidden transition-shadow duration-300 flex flex-col shadow-2xs hover:shadow-xs">
        {/* Compact Aspect Ratio Container with Hover Actions */}
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#FFF9E8]">
          <ThemeMiniRender template={template} />

          {/* Dominant color swatches at top-right lifted in Z-space */}
          <DepthLayer3D
            depthZ={14}
            className="absolute top-2.5 right-2.5 flex items-center gap-1 z-10 bg-white/90 backdrop-blur-xs px-2 py-0.5 rounded-full border border-[#F5D9E5] shadow-2xs"
          >
            <div className="flex items-center gap-1" aria-label="Palet warna dominan">
              {template.warnaDominan.map((hex) => (
                <span
                  key={hex}
                  style={{ backgroundColor: hex }}
                  className="w-2 h-2 rounded-full border border-black/20"
                />
              ))}
            </div>
          </DepthLayer3D>

          {/* Hover / Focus Overlay with Preview & Pakai Template */}
          <div className="absolute inset-0 bg-[#300715]/70 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-200 flex flex-col items-center justify-center p-3 gap-2 z-20">
            <DepthLayer3D depthZ={22} className="w-full max-w-[160px] space-y-2">
              <Button
                size="sm"
                variant="outline"
                className="w-full bg-white/95 text-[#300715] border-white hover:bg-white text-xs py-1.5"
                leftIcon={<Eye className="w-3.5 h-3.5 text-[#850F37]" />}
                onClick={() => navigate(`/template/${template.slug}`)}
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
        <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-2.5">
          <div>
            {/* Metadata row: Kategori · Paket · 3D */}
            <div className="flex items-center gap-1.5 flex-wrap mb-1.5">
              <span className="text-xs font-medium text-[#784453]">{template.kategori}</span>
              <span className="text-xs text-[#A87B8A]" aria-hidden="true">
                ·
              </span>
              <span className="text-xs font-semibold text-[#850F37]">
                {paketLabelMap[template.paketMinimal]}
              </span>
              {template.punya3D && (
                <>
                  <span className="text-xs text-[#A87B8A]" aria-hidden="true">
                    ·
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#850F37]">
                    <Sparkles className="w-3 h-3 text-[#850F37]" aria-hidden="true" />
                    3D
                  </span>
                </>
              )}
            </div>

            <Link
              to={`/template/${template.slug}`}
              className="font-['Playfair_Display'] text-lg sm:text-xl font-semibold text-[#300715] group-hover:text-[#850F37] transition-colors block truncate"
            >
              {template.nama}
            </Link>

            {template.deskripsi && (
              <p className="text-xs text-[#784453] mt-1 line-clamp-2 leading-relaxed hidden sm:block">
                {template.deskripsi}
              </p>
            )}
          </div>

          <div className="pt-3 border-t border-[#F5D9E5] flex items-center justify-between gap-2 text-xs">
            <span className="text-[#784453] tabular-nums truncate">
              {template.populer} pasangan
            </span>
            <Link
              to={`/template/${template.slug}`}
              className="font-semibold text-[#850F37] hover:underline whitespace-nowrap shrink-0"
            >
              {mode === 'landing' ? 'Coba langsung →' : 'Preview →'}
            </Link>
          </div>
        </div>
      </article>
    </TiltCard>
  );
};
