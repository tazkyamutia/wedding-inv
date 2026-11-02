import React from 'react';
import { Template } from '../../types';
import { getThemeBySlug } from '../../themes';
import { SafeImage } from '../ui';

export interface ThemeMiniRenderProps {
  template: Template;
  className?: string;
}

/**
 * Mini-render 9:16 autentik dari tema undangan:
 * Menggunakan token warna asli tema (background, surface, accent, text),
 * tipografi pasangan ("Laras & Bima"), ornamen divider SVG tema, dan foto sampul.
 */
export const ThemeMiniRender: React.FC<ThemeMiniRenderProps> = ({
  template,
  className = '',
}) => {
  const theme = getThemeBySlug(template.themeSlug || 'minimal-ivory');
  const accent = template.warnaDominan[1] || theme.colors.accent;
  const bg = template.warnaDominan[0] || theme.colors.background;

  return (
    <div
      style={{
        backgroundColor: bg,
        color: theme.colors.text,
        fontFamily: theme.fonts.body,
        backgroundImage: theme.assets.backgroundPatternCss,
      }}
      className={`relative aspect-[9/16] w-full overflow-hidden select-none flex flex-col justify-between p-4 text-center ${className}`}
    >
      {/* Ornamen Sudut Atas Tema */}
      <div
        style={{ color: accent }}
        className="pointer-events-none absolute top-2 left-2 w-12 h-12 opacity-55"
        dangerouslySetInnerHTML={{ __html: theme.assets.cornerSvg }}
      />
      <div
        style={{ color: accent, transform: 'scaleX(-1)' }}
        className="pointer-events-none absolute top-2 right-2 w-12 h-12 opacity-55"
        dangerouslySetInnerHTML={{ __html: theme.assets.cornerSvg }}
      />

      {/* Header Mini-Render */}
      <div className="relative z-10 pt-2 space-y-1">
        <span
          style={{ color: theme.colors.textMuted }}
          className="block text-[9px] uppercase tracking-[0.22em] font-semibold"
        >
          The Wedding Of
        </span>
        <div
          style={{ color: accent }}
          className="w-20 h-3 mx-auto opacity-85"
          dangerouslySetInnerHTML={{ __html: theme.assets.dividerSvg }}
        />
      </div>

      {/* Bingkai Foto & Tipografi Mempelai */}
      <div className="relative z-10 my-auto space-y-2.5">
        <div
          style={{
            borderColor: accent,
            backgroundColor: theme.colors.surface,
          }}
          className="w-24 h-30 sm:w-26 sm:h-32 mx-auto rounded-t-full rounded-b-2xl border-2 p-1 shadow-md overflow-hidden"
        >
          <SafeImage
            src={template.thumbnail}
            alt={`Mini-render tema ${template.nama}`}
            fallbackColors={template.warnaDominan}
            className="w-full h-full object-cover rounded-t-full rounded-b-xl transition-transform duration-500 group-hover:scale-105"
          />
        </div>

        <div className="space-y-0.5 px-1">
          <p
            style={{ fontFamily: theme.fonts.heading, color: theme.colors.text }}
            className="text-lg sm:text-xl font-semibold leading-tight tracking-tight"
          >
            Laras{' '}
            <span style={{ fontFamily: theme.fonts.script, color: accent }}>&amp;</span>{' '}
            Bima
          </p>
          <p
            style={{ color: theme.colors.textMuted }}
            className="text-[10px] tracking-wide"
          >
            Sabtu, 12 Desember 2026
          </p>
        </div>
      </div>

      {/* Kartu Kepada Yth. Mini di Bawah */}
      <div
        style={{
          backgroundColor: theme.colors.surfaceElevated,
          borderColor: theme.colors.border,
        }}
        className="relative z-10 rounded-xl border px-2.5 py-2 space-y-1 backdrop-blur-xs"
      >
        <p style={{ color: theme.colors.textMuted }} className="text-[8px] uppercase tracking-wider">
          Kepada Yth. Tamu Undangan
        </p>
        <div
          style={{ backgroundColor: accent, color: '#FFFFFF' }}
          className="mx-auto inline-flex items-center justify-center px-3 py-1 rounded-full text-[9px] font-semibold tracking-wide"
        >
          Buka Undangan
        </div>
      </div>
    </div>
  );
};
