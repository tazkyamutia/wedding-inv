import React from 'react';
import { Template } from '../../types';
import { getThemeBySlug } from '../../themes';
import { getSampleCouple } from '../../data/sampleCouples';

export interface ThemeMiniRenderProps {
  template: Template;
  className?: string;
}

/**
 * Mini-render 9:16 dari tema undangan.
 *
 * Pratinjau memakai token tema (warna, tipografi, ornamen SVG) dan nama mempelai
 * contoh khas daerah, bukan foto stok acak: foto adalah milik pengantin, bukan milik
 * tema, sehingga stok acak membuat semua kartu terasa sama dan tidak mewakili adatnya.
 *
 * ponytail: medalion monogram menggantikan slot foto. Kembalikan <SafeImage> di slot
 * medalion begitu ada aset foto art-direction resmi per tema.
 */
export const ThemeMiniRender: React.FC<ThemeMiniRenderProps> = ({
  template,
  className = '',
}) => {
  const theme = getThemeBySlug(template.themeSlug || 'minimal-ivory');
  const accent = template.warnaDominan[1] || theme.colors.accent;
  const bg = template.warnaDominan[0] || theme.colors.background;
  const couple = getSampleCouple(template.themeSlug);
  const initials = `${couple.wanita.trim()[0]}${couple.pria.trim()[0]}`.toUpperCase();

  return (
    <div
      style={{
        backgroundColor: bg,
        color: theme.colors.text,
        fontFamily: theme.fonts.body,
        backgroundImage: theme.assets.backgroundPatternCss,
      }}
      className={`relative aspect-[9/16] w-full overflow-hidden select-none flex flex-col justify-between p-4 text-center ${className}`}
      aria-label={`Pratinjau tema ${template.nama}`}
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
          {couple.salam}
        </span>
        <div
          style={{ color: accent }}
          className="w-20 h-3 mx-auto opacity-85"
          dangerouslySetInnerHTML={{ __html: theme.assets.dividerSvg }}
        />
      </div>

      {/* Medalion Monogram & Tipografi Mempelai */}
      <div className="relative z-10 my-auto space-y-2.5">
        <div
          style={{
            borderColor: accent,
            backgroundColor: theme.colors.surface,
            boxShadow: theme.shadow.card,
          }}
          className="relative w-24 h-30 sm:w-26 sm:h-32 mx-auto rounded-t-full rounded-b-2xl border p-1 overflow-hidden transition-transform duration-500 group-hover:scale-[1.03]"
        >
          <div
            style={{ color: accent }}
            className="pointer-events-none absolute inset-x-1 bottom-1 h-4 opacity-40"
            dangerouslySetInnerHTML={{ __html: theme.assets.dividerSvg }}
          />
          <div className="relative h-full flex items-center justify-center">
            <span
              style={{ fontFamily: theme.fonts.heading, color: accent }}
              className="text-2xl tracking-[0.12em]"
            >
              {initials}
            </span>
          </div>
        </div>

        <div className="space-y-0.5 px-1">
          <p
            style={{ fontFamily: theme.fonts.heading, color: theme.colors.text }}
            className="text-base sm:text-lg font-semibold leading-tight tracking-tight text-balance"
          >
            {couple.wanita}{' '}
            <span style={{ fontFamily: theme.fonts.script, color: accent }}>&amp;</span>{' '}
            {couple.pria}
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
          style={{ backgroundColor: accent, color: theme.colors.accentContrast }}
          className="mx-auto inline-flex items-center justify-center px-3 py-1 rounded-full text-[9px] font-semibold tracking-wide"
        >
          Buka Undangan
        </div>
      </div>
    </div>
  );
};
