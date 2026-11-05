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
      className={`relative h-full w-full overflow-hidden select-none flex flex-col justify-between p-3 sm:p-4 text-center ${className}`}
    >
      {/* Ornamen Sudut Atas Tema */}
      <div
        style={{ color: accent }}
        className="pointer-events-none absolute top-1.5 left-1.5 sm:top-2 sm:left-2 w-8 h-8 sm:w-12 sm:h-12 opacity-50"
        dangerouslySetInnerHTML={{ __html: theme.assets.cornerSvg }}
      />
      <div
        style={{ color: accent, transform: 'scaleX(-1)' }}
        className="pointer-events-none absolute top-1.5 right-1.5 sm:top-2 sm:right-2 w-8 h-8 sm:w-12 sm:h-12 opacity-50"
        dangerouslySetInnerHTML={{ __html: theme.assets.cornerSvg }}
      />

      {/* Header Mini-Render */}
      <div className="relative z-10 pt-0.5 sm:pt-1 space-y-0.5">
        <span
          style={{ color: theme.colors.textMuted }}
          className="block text-[8px] sm:text-[9px] uppercase tracking-[0.2em] font-semibold"
        >
          The Wedding Of
        </span>
        <div
          style={{ color: accent }}
          className="w-14 sm:w-20 h-2.5 sm:h-3 mx-auto opacity-80"
          dangerouslySetInnerHTML={{ __html: theme.assets.dividerSvg }}
        />
      </div>

      {/* Bingkai Foto & Tipografi Mempelai */}
      <div className="relative z-10 my-auto py-1 space-y-1.5 sm:space-y-2">
        <div
          style={{
            borderColor: accent,
            backgroundColor: theme.colors.surface,
          }}
          className="w-20 h-26 sm:w-24 sm:h-30 mx-auto rounded-t-full rounded-b-2xl border-2 p-1 shadow-sm overflow-hidden"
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
            className="text-base sm:text-lg font-semibold leading-tight tracking-tight"
          >
            Laras{' '}
            <span style={{ fontFamily: theme.fonts.script, color: accent }}>&amp;</span>{' '}
            Bima
          </p>
          <p
            style={{ color: theme.colors.textMuted }}
            className="text-[9px] sm:text-[10px] tracking-wide"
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
        className="relative z-10 rounded-lg sm:rounded-xl border px-2 py-1.5 space-y-0.5 backdrop-blur-xs"
      >
        <p style={{ color: theme.colors.textMuted }} className="text-[7.5px] sm:text-[8px] uppercase tracking-wider">
          Kepada Yth. Tamu Undangan
        </p>
        <div
          style={{ backgroundColor: accent, color: '#FFFFFF' }}
          className="mx-auto inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-[8.5px] sm:text-[9px] font-semibold tracking-wide"
        >
          Buka Undangan
        </div>
      </div>
    </div>
  );
};
