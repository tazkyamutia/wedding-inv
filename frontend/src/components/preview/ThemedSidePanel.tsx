/**
 * Panel samping halaman pratinjau template (desktop) untuk semua tema engine
 * dan Sekar Kencana.
 *
 * Dibangun sepenuhnya dari token tema (warna, font, pola latar, ornamen sudut,
 * pembatas, bingkai, siluet landmark, bentuk bingkai potret), jadi setiap
 * template otomatis tampil satu dunia dengan undangannya di kanan tanpa
 * percabangan per tema. Foto pasangan tetap tampil di dalam bingkai tema.
 */
import React from 'react';
import type { ThemeDefinition } from '../../themes/types';
import { SafeImage } from '../ui';
import { resolveMediaUrl } from '../../lib/api';

const FRAME_SHAPE: Record<ThemeDefinition['assets']['portraitFrameStyle'], React.CSSProperties> = {
  arch: { borderRadius: '999px 999px 20px 20px' },
  oval: { borderRadius: '50%' },
  rectangle: { borderRadius: '6px' },
  octagon: { clipPath: 'polygon(30% 0, 70% 0, 100% 22%, 100% 78%, 70% 100%, 30% 100%, 0 78%, 0 22%)' },
};

const Corner: React.FC<{ svg: string; color: string; pos: 'tl' | 'tr' | 'bl' | 'br' }> = ({ svg, color, pos }) => {
  const flip = { tl: '', tr: 'scale(-1,1)', bl: 'scale(1,-1)', br: 'scale(-1,-1)' }[pos];
  const place: React.CSSProperties = {
    top: pos[0] === 't' ? 20 : undefined,
    bottom: pos[0] === 'b' ? 20 : undefined,
    left: pos[1] === 'l' ? 20 : undefined,
    right: pos[1] === 'r' ? 20 : undefined,
    transform: flip,
    color,
  };
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute h-28 w-28 opacity-80 xl:h-36 xl:w-36 [&>svg]:h-full [&>svg]:w-full"
      style={place}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
};

export const ThemedSidePanel: React.FC<{
  theme: ThemeDefinition;
  photo?: string;
  namaWanita: string;
  namaPria: string;
  /** "Sabtu, 12 Desember 2026" */
  tanggal?: string;
  accent: string;
  /** Kontrol tambahan di kaki panel (mis. menu bagian undangan). */
  footer?: React.ReactNode;
}> = ({ theme, photo, namaWanita, namaPria, tanggal, accent, footer }) => {
  const { colors, fonts, assets } = theme;
  return (
    <div
      className="absolute inset-0 overflow-hidden"
      style={{
        backgroundColor: colors.background,
        backgroundImage: `radial-gradient(ellipse 70% 55% at 30% 20%, ${colors.accentSoft}, transparent 70%), radial-gradient(ellipse 60% 50% at 80% 90%, ${colors.accentSoft}, transparent 70%)${
          assets.backgroundPatternCss ? `, ${assets.backgroundPatternCss}` : ''
        }`,
        color: colors.text,
      }}
    >
      {/* ornamen sudut tema */}
      {assets.cornerSvg &&
        (['tl', 'tr', 'bl', 'br'] as const).map((p) => <Corner key={p} svg={assets.cornerSvg} color={accent} pos={p} />)}

      {/* siluet landmark daerah (tema adat) */}
      {assets.landmarkSvg && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 mx-auto h-[30%] w-[80%] opacity-[0.14] [&>svg]:h-full [&>svg]:w-full"
          style={{ color: colors.text }}
          dangerouslySetInnerHTML={{ __html: assets.landmarkSvg }}
        />
      )}

      <div className="relative z-10 flex h-full flex-col items-center justify-center gap-7 px-16 pb-24 pt-28 text-center">
        <div className="flex flex-col items-center gap-3">
          <h1
            className="text-6xl leading-[1.05] xl:text-7xl"
            style={{ fontFamily: fonts.script || fonts.heading, color: accent, textWrap: 'balance' } as React.CSSProperties}
          >
            {namaWanita} <span style={{ color: colors.textMuted }}>&amp;</span> {namaPria}
          </h1>
          {assets.dividerSvg && (
            <div
              aria-hidden="true"
              className="h-6 w-44 [&>svg]:h-full [&>svg]:w-full"
              style={{ color: accent }}
              dangerouslySetInnerHTML={{ __html: assets.dividerSvg }}
            />
          )}
          {tanggal && (
            <p className="text-xl tracking-wide" style={{ fontFamily: fonts.heading, color: colors.textMuted }}>
              {tanggal}
            </p>
          )}
        </div>

        {photo && (
          // Rasio bingkai mengikuti bingkai ornamen tema (300:520); tanpa bingkai ornamen, potret 3:4.
          <div className={`relative ${assets.borderSvg ? 'aspect-[300/520] h-[min(52vh,470px)]' : 'aspect-[3/4] h-[min(46vh,420px)]'}`}>
            <div
              className={`absolute overflow-hidden p-1.5 ${assets.borderSvg ? 'inset-[9%_11%]' : 'inset-0'}`}
              style={{
                ...FRAME_SHAPE[assets.portraitFrameStyle],
                background: colors.surface,
                boxShadow: `0 0 0 1.5px ${accent}, ${theme.shadow.card}`,
              }}
            >
              <SafeImage
                src={resolveMediaUrl(photo)}
                alt={`Foto ${namaWanita} & ${namaPria}`}
                fallbackColors={[colors.background, accent, colors.text]}
                className="h-full w-full object-cover"
                style={FRAME_SHAPE[assets.portraitFrameStyle]}
              />
            </div>
            {/* bingkai ornamen tema mengelilingi potret */}
            {assets.borderSvg && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-10 [&>svg]:h-full [&>svg]:w-full"
                style={{ color: accent }}
                dangerouslySetInnerHTML={{ __html: assets.borderSvg }}
              />
            )}
          </div>
        )}
      </div>

      {footer && <div className="absolute inset-x-0 bottom-8 z-20 flex justify-center px-6">{footer}</div>}

      {/* lipatan menuju kolom undangan di kanan */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-14"
        style={{ background: `linear-gradient(to right, transparent, ${colors.scrim})`, opacity: 0.35 }}
      />
    </div>
  );
};

export default ThemedSidePanel;
