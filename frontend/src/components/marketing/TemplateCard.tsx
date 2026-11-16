import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, Sparkles } from 'lucide-react';
import { Template } from '../../types';
import { Badge, Button } from '../ui';
import { DepthLayer3D, TiltCard } from '../three-d';
import { ThemeMiniRender } from './ThemeMiniRender';
import { dataLayer } from '../../lib/dataLayer';

// Buat base URL absolut agar window.open bisa buka tab baru dengan HashRouter
const makeAbsoluteUrl = (path: string) => {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${window.location.origin}/#${cleanPath}`;
};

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
    window.open(
      makeAbsoluteUrl(`/app/undangan/inv-laras-bima/editor?template=${encodeURIComponent(template.slug)}`),
      '_blank',
      'noopener,noreferrer'
    );
  };

  return (
    <TiltCard maxTiltDeg={2.5} className="h-full">
      <article className="group h-full rounded-2xl bg-white border border-[#EBE0D3]/70 overflow-hidden transition-all duration-500 flex flex-col hover:shadow-[0_24px_50px_-30px_rgba(59, 36, 24,0.35)] hover:border-[#D9773A]/30">
        {/* Aspect Ratio Container for Authentic Invitation Preview */}
        <div
          onClick={() => navigate(`/template/${template.slug}`)}
          className="relative aspect-[3/4] w-full overflow-hidden bg-[#FCF6EE] cursor-pointer"
        >
          <ThemeMiniRender template={template} />

          {/* Dominant color swatches at top-right lifted in Z-space */}
          <DepthLayer3D
            depthZ={14}
            className="absolute top-2 right-2 sm:top-2.5 sm:right-2.5 flex items-center gap-1 z-10 bg-white/95 backdrop-blur-xs px-2 py-0.5 rounded-full border border-[#EBE0D3] shadow-2xs"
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
          <div className="absolute inset-0 bg-[#2B1A11]/70 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-200 flex flex-col items-center justify-center p-3 gap-2 z-20">
            <DepthLayer3D depthZ={22} className="w-full max-w-[150px] space-y-2">
              <Button
                size="sm"
                variant="outline"
                className="w-full bg-white/95 text-[#2B1A11] border-white hover:bg-white text-xs py-1.5"
                leftIcon={<Eye className="w-3.5 h-3.5 text-[#3B2418]" />}
                onClick={(e) => {
                  e.stopPropagation();
                  window.open(
                    makeAbsoluteUrl(`/template/${template.slug}`),
                    '_blank',
                    'noopener,noreferrer'
                  );
                }}
              >
                {mode === 'landing' ? 'Coba langsung' : 'Preview'}
              </Button>
              <Button
                size="sm"
                variant="primary"
                className="w-full !bg-[#3B2418] hover:!bg-[#2E1C12] !text-[#FCF6EE] shadow-xs text-xs py-1.5"
                onClick={handleUseTemplate}
              >
                Pakai Template
              </Button>
            </DepthLayer3D>
          </div>
        </div>

        {/* Card Body */}
        <div className="px-3 py-3 sm:px-4 sm:py-4 flex-1 flex flex-col justify-between gap-3">
          <div>
            {/* Metadata row: Kategori · Paket · 3D */}
            <div className="flex items-center gap-1.5 flex-wrap mb-1 text-[11px] sm:text-[10px] sm:text-[11px] uppercase tracking-[0.12em]">
              <span className="font-medium text-[#7A6455]">{template.kategori}</span>
              <span className="text-[#A8968A]" aria-hidden="true">
                ·
              </span>
              <span className="font-medium text-[#3B2418]">
                {paketLabelMap[template.paketMinimal]}
              </span>
              {template.punya3D && (
                <>
                  <span className="text-[#A8968A]" aria-hidden="true">
                    ·
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium text-[#3B2418]">
                    <Sparkles className="w-3 h-3 text-[#3B2418]" aria-hidden="true" />
                    3D
                  </span>
                </>
              )}
            </div>

            <Link
              to={`/template/${template.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-serif-elegant text-[1.1rem] sm:text-[1.15rem] leading-snug font-medium text-[#2B1A11] group-hover:text-[#3B2418] transition-colors block truncate py-2.5 -my-2.5 sm:py-0 sm:my-0"
            >
              {template.nama}
            </Link>

          </div>

          <div className="pt-2.5 border-t border-[#EBE0D3]/70 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[11px] sm:text-xs">
            <span className="text-[#7A6455] tabular-nums truncate">
              {template.populer.toLocaleString('id-ID')} pasangan
            </span>
            <Link
              to={`/template/${template.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="tap-target font-medium text-[#3B2418] hover:underline whitespace-nowrap shrink-0 inline-flex items-center gap-0.5"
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
