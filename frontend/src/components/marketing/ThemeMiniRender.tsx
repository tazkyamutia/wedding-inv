import React from 'react';
import { Template } from '../../types';
import { getThemeBySlug } from '../../themes';
import { ThemeDefinition } from '../../themes/types';
import { getSampleCouple, SampleCouple } from '../../data/sampleCouples';
import { flatten, readableOn } from '../../themes/contrast';

export interface ThemeMiniRenderProps {
  template: Template;
  className?: string;
}

interface PartProps {
  theme: ThemeDefinition;
  /** Warna teks sekunder yang sudah lolos kontras terhadap latar kartu. */
  muted: string;
  /** Warna aksen untuk bidang/garis — dipakai apa adanya. */
  accent: string;
  /** Varian aksen yang lolos kontras saat dipakai sebagai TEKS di atas latar. */
  inkAccent: string;
  couple: SampleCouple;
  initials: string;
}

const TANGGAL = 'Sabtu, 12 Desember 2026';

const Ornament: React.FC<{
  svg: string;
  color: string;
  className?: string;
  flipX?: boolean;
  flipY?: boolean;
}> = ({ svg, color, className = '', flipX, flipY }) => (
  <div
    aria-hidden="true"
    style={{
      color,
      transform: `scale(${flipX ? -1 : 1}, ${flipY ? -1 : 1})`,
    }}
    className={`pointer-events-none ${className}`}
    dangerouslySetInnerHTML={{ __html: svg }}
  />
);

const Names: React.FC<PartProps & { size?: string; align?: string; stacked?: boolean }> = ({
  theme,
  inkAccent,
  couple,
  size = 'text-base sm:text-lg',
  align = 'text-center',
  stacked = false,
}) => {
  const weight = theme.finish === 'hairline' ? 'font-normal tracking-[0.01em]' : 'font-medium tracking-tight';
  return stacked ? (
    <p
      style={{ fontFamily: theme.fonts.heading, color: theme.colors.text }}
      className={`${size} ${align} ${weight} leading-[1.15] text-balance`}
    >
      {couple.wanita}
      <span
        style={{ fontFamily: theme.fonts.script, color: inkAccent }}
        className="block py-0.5 text-[0.85em] font-normal"
      >
        &amp;
      </span>
      {couple.pria}
    </p>
  ) : (
    <p
      style={{ fontFamily: theme.fonts.heading, color: theme.colors.text }}
      className={`${size} ${align} ${weight} leading-tight text-balance`}
    >
      {couple.wanita}{' '}
      <span style={{ fontFamily: theme.fonts.script, color: inkAccent }}>&amp;</span>{' '}
      {couple.pria}
    </p>
  );
};

const Salam: React.FC<PartProps & { className?: string }> = ({ theme, muted, couple, className = '' }) => (
  <span
    style={{ color: muted }}
    className={`block uppercase font-medium ${theme.finish === 'hairline' ? 'text-[8px] tracking-[0.34em]' : 'text-[9px] tracking-[0.22em]'} ${className}`}
  >
    {couple.salam}
  </span>
);

const Tanggal: React.FC<PartProps & { className?: string }> = ({ muted, className = '' }) => (
  <p style={{ color: muted }} className={`text-[10px] tracking-wide ${className}`}>
    {TANGGAL}
  </p>
);

const Cta: React.FC<PartProps & { className?: string }> = ({ theme, accent, className = '' }) =>
  theme.finish === 'hairline' ? (
    <div
      style={{ borderColor: accent, color: theme.colors.text, backgroundColor: theme.colors.accentSoft }}
      className={`inline-flex items-center justify-center border px-4 py-1.5 text-[7.5px] uppercase tracking-[0.32em] font-medium ${className}`}
    >
      Buka Undangan
    </div>
  ) : (
  <div
    style={{ backgroundColor: accent, color: readableOn(theme.colors.accentContrast, accent) }}
    className={`inline-flex items-center justify-center px-3 py-1 rounded-full text-[9px] font-medium tracking-wide ${className}`}
  >
    Buka Undangan
  </div>
);

/**
 * Bingkai ornamen penuh sampul; dilewati bila tema belum punya asetnya.
 * Digambar di z-20, DI ATAS bidang warna layout, supaya pita aksen pada
 * arketipe horizon/banner tidak memotong sisi bingkai.
 */
const Border: React.FC<{ theme: ThemeDefinition; accent: string }> = ({ theme, accent }) =>
  theme.assets.borderSvg ? (
    <div
      aria-hidden="true"
      style={{ color: accent }}
      className="pointer-events-none absolute inset-0 z-20 opacity-70 [&>svg]:w-full [&>svg]:h-full"
      dangerouslySetInnerHTML={{ __html: theme.assets.borderSvg }}
    />
  ) : null;

/** Siluet rumah adat daerah — penanda identitas paling cepat terbaca di grid. */
const Landmark: React.FC<{ theme: ThemeDefinition; color: string; className?: string }> = ({
  theme,
  color,
  className = '',
}) =>
  theme.assets.landmarkSvg ? (
    <div
      aria-hidden="true"
      style={{ color }}
      className={`pointer-events-none [&>svg]:w-full [&>svg]:h-full ${className}`}
      dangerouslySetInnerHTML={{ __html: theme.assets.landmarkSvg }}
    />
  ) : null;

const Medallion: React.FC<PartProps> = ({ theme, accent, inkAccent, initials }) => (
  <div
    style={{
      borderColor: accent,
      backgroundColor: theme.colors.surface,
      boxShadow: theme.shadow.card,
    }}
    className="relative w-24 h-30 mx-auto rounded-t-full rounded-b-2xl border p-1 overflow-hidden transition-transform duration-500 group-hover:scale-[1.03]"
  >
    <Ornament
      svg={theme.assets.dividerSvg}
      color={accent}
      className="absolute inset-x-1 bottom-1 h-4 opacity-40"
    />
    <span
      style={{ fontFamily: theme.fonts.heading, color: inkAccent }}
      className="absolute inset-0 flex items-center justify-center text-2xl tracking-[0.12em]"
    >
      {initials}
    </span>
  </div>
);

/* ---- Lima arketipe komposisi ---- */

const MedallionLayout: React.FC<PartProps> = (p) => (
  <div className="relative z-10 h-full flex flex-col justify-between p-4 text-center">
    <Ornament svg={p.theme.assets.cornerSvg} color={p.accent} className="absolute top-2 left-2 w-12 h-12 opacity-55" />
    <Ornament svg={p.theme.assets.cornerSvg} color={p.accent} flipX className="absolute top-2 right-2 w-12 h-12 opacity-55" />
    <div className="pt-2 space-y-1">
      <Salam {...p} />
      <Ornament svg={p.theme.assets.dividerSvg} color={p.accent} className="w-20 h-3 mx-auto opacity-85" />
    </div>
    <div className="relative my-auto space-y-2.5">
      <Landmark
        theme={p.theme}
        color={p.accent}
        className="absolute inset-x-4 -top-3 h-20 opacity-25"
      />
      <Medallion {...p} />
      <div className="space-y-0.5 px-1">
        <Names {...p} />
        <Tanggal {...p} />
      </div>
    </div>
    <div
      style={
        p.theme.finish === 'hairline'
          ? { borderColor: p.accent }
          : { backgroundColor: p.theme.colors.surfaceElevated, borderColor: p.theme.colors.border }
      }
      className={p.theme.finish === 'hairline' ? 'border-t pt-2.5 mx-4 space-y-1.5' : 'rounded-xl border px-2.5 py-2 space-y-1'}
    >
      <p style={{ color: p.muted }} className="text-[8px] uppercase tracking-wider">
        Kepada Yth. Tamu Undangan
      </p>
      <Cta {...p} />
    </div>
  </div>
);

const BannerLayout: React.FC<PartProps> = (p) => (
  <div className="relative z-10 h-full flex flex-col p-4 text-center">
    <div className="pt-3 space-y-1.5">
      <Names {...p} size="text-xl sm:text-2xl" stacked />
    </div>
    {p.theme.finish === 'hairline' ? (
      <div
        style={{ borderColor: p.accent, color: p.inkAccent }}
        className="relative my-4 mx-3 py-2 flex flex-col items-center gap-1.5 border-y"
      >
        <Ornament svg={p.theme.assets.dividerSvg} color={p.accent} className="w-24 h-3 opacity-90" />
        <span className="text-[8px] uppercase tracking-[0.36em] font-medium">{p.couple.salam}</span>
      </div>
    ) : (
      <div
        style={{ backgroundColor: p.accent, color: readableOn(p.theme.colors.accentContrast, p.accent) }}
        className="relative my-4 -mx-1 py-2.5 flex flex-col items-center gap-1 rounded-lg"
      >
        <Ornament
          svg={p.theme.assets.dividerSvg}
          color={readableOn(p.theme.colors.accentContrast, p.accent)}
          className="w-24 h-3 opacity-90"
        />
        <span className="text-[9px] uppercase tracking-[0.3em] font-medium">{p.couple.salam}</span>
      </div>
    )}
    <div className="mt-auto space-y-1.5 pb-1">
      <Landmark theme={p.theme} color={p.inkAccent} className="mx-auto w-32 h-20 opacity-85" />
      <Tanggal {...p} />
      <Cta {...p} />
    </div>
  </div>
);

const PillarLayout: React.FC<PartProps> = (p) => (
  <div className="relative z-10 h-full flex flex-col justify-between p-4 pl-5 text-left">
    <div
      aria-hidden="true"
      style={{ backgroundColor: p.accent }}
      className="absolute left-0 top-6 bottom-6 w-[3px] rounded-full opacity-70"
    />
    <Landmark
      theme={p.theme}
      color={p.accent}
      className="absolute -right-2 bottom-12 w-32 h-20 opacity-30"
    />
    <div className="pt-2">
      <Salam {...p} className="text-left" />
    </div>
    <div className="my-auto space-y-3">
      <Names {...p} size="text-xl sm:text-2xl" align="text-left" stacked />
      <Ornament svg={p.theme.assets.dividerSvg} color={p.accent} className="w-16 h-3 opacity-70" />
      <Tanggal {...p} className="text-left" />
    </div>
    <div className="flex items-center justify-between gap-2">
      <span
        style={{ fontFamily: p.theme.fonts.heading, color: p.inkAccent }}
        className="text-lg tracking-[0.14em]"
      >
        {p.initials}
      </span>
      <Cta {...p} />
    </div>
  </div>
);

const FrameLayout: React.FC<PartProps> = (p) => (
  <div className="relative z-10 h-full p-3">
    <div
      style={p.theme.finish === 'hairline' ? undefined : { borderColor: p.accent, backgroundColor: p.theme.colors.surface }}
      className={`relative h-full rounded-[inherit] flex flex-col items-center gap-2 px-4 pt-4 text-center ${p.theme.finish === 'hairline' ? '' : 'border'}`}
    >
      <Ornament svg={p.theme.assets.cornerSvg} color={p.accent} className="absolute top-1 left-1 w-10 h-10 opacity-60" />
      <Ornament svg={p.theme.assets.cornerSvg} color={p.accent} flipX className="absolute top-1 right-1 w-10 h-10 opacity-60" />
      <Ornament svg={p.theme.assets.cornerSvg} color={p.accent} flipY className="absolute bottom-1 left-1 w-10 h-10 opacity-60" />
      <Ornament svg={p.theme.assets.cornerSvg} color={p.accent} flipX flipY className="absolute bottom-1 right-1 w-10 h-10 opacity-60" />
      <div className="flex-1 flex flex-col items-center justify-center gap-1.5">
        <Landmark theme={p.theme} color={p.inkAccent} className="w-24 h-14 opacity-85" />
        <Salam {...p} />
        <Names {...p} size="text-lg sm:text-xl" stacked />
        <Ornament svg={p.theme.assets.dividerSvg} color={p.accent} className="w-20 h-3 opacity-80" />
        <Tanggal {...p} />
      </div>
      {/* CTA duduk di kaki bingkai agar sejajar dengan arketipe lain di grid. */}
      <Cta {...p} className="mb-5" />
    </div>
  </div>
);

const HorizonLayout: React.FC<PartProps> = (p) => {
  // Separuh bawah dicat dengan aksen, jadi setiap teks di sana diukur ulang terhadap aksen.
  const onBand = readableOn(p.theme.colors.accentContrast, p.accent);
  // Pita diberi inset (px-4 pb-4) agar bingkai ornamen tetap menutup keempat sisi.
  return (
    <div className="relative z-10 h-full flex flex-col px-4 pb-4">
      <div className="flex-1 flex flex-col items-center justify-center gap-2 px-4 text-center">
        <Salam {...p} />
        <Ornament svg={p.theme.assets.dividerSvg} color={p.accent} className="w-20 h-3 opacity-80" />
      </div>
      {/* Siluet duduk tepat di garis horizon, menyatu dengan pita aksen di bawahnya. */}
      <Landmark theme={p.theme} color={p.accent} className="mx-auto -mb-1 w-36 h-20 opacity-90" />
      <div
        style={{ backgroundColor: p.accent, color: onBand, borderRadius: p.theme.radius.card }}
        className="relative px-4 pt-5 pb-4 space-y-1.5 text-center"
      >
        <Ornament
          svg={p.theme.assets.dividerSvg}
          color={onBand}
          className="absolute inset-x-6 top-1 h-3 opacity-60"
        />
        <p
          style={{ fontFamily: p.theme.fonts.heading }}
          className="text-base sm:text-lg font-medium leading-[1.15] text-balance"
        >
          {p.couple.wanita}
          <span
            style={{ fontFamily: p.theme.fonts.script }}
            className="block py-0.5 text-[0.85em] font-normal"
          >
            &amp;
          </span>
          {p.couple.pria}
        </p>
        <p className="text-[10px] tracking-wide">{TANGGAL}</p>
        <div
          style={{ backgroundColor: onBand, color: readableOn(p.accent, onBand) }}
          className="inline-flex items-center justify-center px-3 py-1 rounded-full text-[9px] font-medium tracking-wide"
        >
          Buka Undangan
        </div>
      </div>
    </div>
  );
};

const LAYOUTS = {
  medallion: MedallionLayout,
  banner: BannerLayout,
  pillar: PillarLayout,
  frame: FrameLayout,
  horizon: HorizonLayout,
} as const;

/**
 * Mini-render 9:16 dari tema undangan.
 *
 * Komposisi dipilih lewat token `coverLayout` tema, bukan hanya warna: dua tema
 * berpalet beda harus terbaca sebagai desain berbeda, bukan satu template difilter.
 *
 * ponytail: medalion monogram menggantikan slot foto. Kembalikan <SafeImage> begitu
 * ada aset foto art-direction resmi per tema.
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
  const inkAccent = readableOn(accent, bg);
  const muted = readableOn(flatten(theme.colors.textMuted, bg), bg);
  const Layout = LAYOUTS[theme.coverLayout ?? 'medallion'];

  return (
    <div
      style={{
        backgroundColor: bg,
        color: theme.colors.text,
        fontFamily: theme.fonts.body,
        backgroundImage: theme.assets.backgroundPatternCss,
      }}
      className={`relative aspect-[9/16] w-full overflow-hidden select-none ${className}`}
      aria-label={`Pratinjau tema ${template.nama}`}
      data-layout={theme.coverLayout ?? 'medallion'}
    >
      <Border theme={theme} accent={accent} />
      <Layout
        theme={theme}
        accent={accent}
        inkAccent={inkAccent}
        muted={muted}
        couple={couple}
        initials={initials}
      />
    </div>
  );
};
