import { CoverLayout, ThemeAssets, ThemeDefinition } from '../types';
import { bestOn, readableOn } from '../contrast';
import { BORDERS, LANDMARKS, LandmarkKey } from './ornaments';

/**
 * Keluarga tema "Adat Nusantara".
 * Satu factory, banyak daerah: tiap adat hanya mendefinisikan palet + motif + tipografi aksen.
 *
 * ponytail: ornamen dibatasi 4 motif generik (tenun, ukir, sulur, geometris) yang dipakai
 * bergantian antar daerah, bukan ragam hias autentik tiap suku. Naikkan ke SVG khusus per
 * daerah saat ada review budayawan — cukup ganti `motif` jadi slug motif baru di MOTIFS.
 *
 * CATATAN BUDAYA: motif di sini dekoratif dan netral, bukan ragam hias sakral/larangan.
 * Representasi adat spesifik untuk produksi wajib ditinjau narasumber daerah terkait.
 */

export type MotifKey = 'tenun' | 'ukir' | 'sulur' | 'geometris' | 'tanduk' | 'bintang' | 'asmat';

const MOTIFS: Record<MotifKey, Pick<ThemeAssets, 'dividerSvg' | 'cornerSvg'>> = {
  tenun: {
    dividerSvg: `<svg viewBox="0 0 320 28" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M16 14H128M192 14H304" stroke="currentColor" stroke-width="1" stroke-opacity="0.45"/><path d="M160 4L172 14L160 24L148 14Z" stroke="currentColor" stroke-width="1.2" fill="currentColor" fill-opacity="0.18"/><path d="M160 9L167 14L160 19L153 14Z" fill="currentColor" fill-opacity="0.45"/><path d="M134 14L140 9M134 14L140 19M186 14L180 9M186 14L180 19" stroke="currentColor" stroke-width="1"/></svg>`,
    cornerSvg: `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 76V4H76" stroke="currentColor" stroke-width="1.2" stroke-opacity="0.55"/><path d="M12 62V12H62" stroke="currentColor" stroke-width="0.7" stroke-dasharray="4 4" stroke-opacity="0.45"/><path d="M16 32L28 20L40 32L28 44Z" stroke="currentColor" stroke-width="0.9" fill="currentColor" fill-opacity="0.14"/></svg>`,
  },
  ukir: {
    dividerSvg: `<svg viewBox="0 0 320 32" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M20 16H126M194 16H300" stroke="currentColor" stroke-width="1" stroke-opacity="0.45"/><path d="M160 4C150 10 146 20 152 27C158 22 162 13 160 4Z" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.1"/><path d="M160 4C170 10 174 20 168 27C162 22 158 13 160 4Z" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.1"/><circle cx="126" cy="16" r="2.4" fill="currentColor"/><circle cx="194" cy="16" r="2.4" fill="currentColor"/></svg>`,
    cornerSvg: `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 76V30C4 15.64 15.64 4 30 4H76" stroke="currentColor" stroke-width="1.3" stroke-opacity="0.55"/><path d="M22 40C14 30 18 18 30 16C32 28 30 36 22 40Z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="0.9"/><path d="M40 22C50 14 60 18 62 28C52 32 44 30 40 22Z" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="0.9"/></svg>`,
  },
  sulur: {
    dividerSvg: `<svg viewBox="0 0 320 32" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M18 16C46 4 74 28 102 16C130 4 158 28 186 16C214 4 242 28 270 16C284 10 294 12 302 16" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-opacity="0.5"/><circle cx="102" cy="16" r="2.6" fill="currentColor" fill-opacity="0.7"/><circle cx="186" cy="16" r="2.6" fill="currentColor" fill-opacity="0.7"/><path d="M160 6C166 11 166 21 160 26C154 21 154 11 160 6Z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1"/></svg>`,
    cornerSvg: `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 76C4 42 16 16 48 6" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-opacity="0.5"/><path d="M18 46C12 36 16 24 26 22C28 32 26 42 18 46Z" fill="currentColor" fill-opacity="0.16"/><circle cx="38" cy="18" r="3.2" fill="currentColor" fill-opacity="0.3"/></svg>`,
  },
  geometris: {
    dividerSvg: `<svg viewBox="0 0 320 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M14 12H128M192 12H306" stroke="currentColor" stroke-width="1" stroke-opacity="0.45"/><rect x="150" y="2" width="20" height="20" transform="rotate(45 160 12)" stroke="currentColor" stroke-width="1.1" fill="currentColor" fill-opacity="0.14"/><rect x="132" y="8" width="8" height="8" fill="currentColor" fill-opacity="0.6"/><rect x="180" y="8" width="8" height="8" fill="currentColor" fill-opacity="0.6"/></svg>`,
    cornerSvg: `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 76V4H76" stroke="currentColor" stroke-width="1.3" stroke-opacity="0.6"/><path d="M14 58V14H58" stroke="currentColor" stroke-width="0.9" stroke-opacity="0.4"/><rect x="10" y="10" width="10" height="10" stroke="currentColor" stroke-width="1"/><rect x="26" y="26" width="6" height="6" fill="currentColor" fill-opacity="0.45"/></svg>`,
  },
  // Siluet tanduk kerbau bertingkat — dipakai daerah yang kerbaunya jadi lambang kehormatan.
  tanduk: {
    dividerSvg: `<svg viewBox="0 0 320 36" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M18 20H118M202 20H302" stroke="currentColor" stroke-width="1" stroke-opacity="0.45"/><path d="M160 10c-14-8-30-8-40 2 10 4 18 6 26 4M160 10c14-8 30-8 40 2-10 4-18 6-26 4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" fill="currentColor" fill-opacity="0.14"/><path d="M160 10v10M150 24h20" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><circle cx="118" cy="20" r="2.4" fill="currentColor"/><circle cx="202" cy="20" r="2.4" fill="currentColor"/></svg>`,
    cornerSvg: `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 76V4H76" stroke="currentColor" stroke-width="1.3" stroke-opacity="0.6"/><path d="M14 58V14H58" stroke="currentColor" stroke-width="0.8" stroke-opacity="0.4"/><path d="M20 34c-8-6-8-16 0-20 4 6 6 14 0 20M20 34c8-6 8-16 0-20" stroke="currentColor" stroke-width="1.2" fill="currentColor" fill-opacity="0.16"/></svg>`,
  },
  // Ukiran Asmat: spiral berpasangan dan gerigi zigzag (pola perisai & tiang ukir).
  asmat: {
    dividerSvg: `<svg viewBox="0 0 320 32" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M16 16H100M220 16H304" stroke="currentColor" stroke-width="1" stroke-opacity="0.45"/><path d="M100 16l5-6 5 12 5-12 5 12 5-6" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/><path d="M220 16l-5-6-5 12-5-12-5 12-5-6" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/><path d="M158 16c0-6-4-10-10-10s-9 4-9 9 3 7 7 7 5-2 5-5-2-4-4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M162 16c0 6 4 10 10 10s9-4 9-9-3-7-7-7-5 2-5 5 2 4 4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`,
    cornerSvg: `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 76V4H76" stroke="currentColor" stroke-width="1.4" stroke-opacity="0.65"/><path d="M14 12l4 6 4-6 4 6 4-6 4 6 4-6 4 6 4-6 4 6 4-6" stroke="currentColor" stroke-width="1.1" stroke-linejoin="round" stroke-opacity="0.7"/><path d="M12 22l6 4-6 4 6 4-6 4 6 4-6 4 6 4-6 4" stroke="currentColor" stroke-width="1.1" stroke-linejoin="round" stroke-opacity="0.7"/><path d="M40 34c0-6-4-10-9-10s-8 4-8 8 3 6 6 6 4-2 4-4-2-3-3-3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`,
  },
  // Bintang kejora / pancaran delapan arah.
  bintang: {
    dividerSvg: `<svg viewBox="0 0 320 32" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M16 16H126M194 16H304" stroke="currentColor" stroke-width="1" stroke-opacity="0.45"/><path d="M160 2l5 9 9-5-5 9 9 5-9 5 5 9-9-5-5 9-5-9-9 5 5-9-9-5 9-5-5-9 9 5z" stroke="currentColor" stroke-width="1.1" fill="currentColor" fill-opacity="0.18"/><circle cx="126" cy="16" r="2.4" fill="currentColor"/><circle cx="194" cy="16" r="2.4" fill="currentColor"/></svg>`,
    cornerSvg: `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 76V4H76" stroke="currentColor" stroke-width="1.3" stroke-opacity="0.6"/><path d="M26 14l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="currentColor" fill-opacity="0.3"/><path d="M14 58V14H58" stroke="currentColor" stroke-width="0.8" stroke-opacity="0.4"/></svg>`,
  },
};

export interface AdatThemeInput {
  slug: string;
  nama: string;
  /** Deskripsi katalog (dipakai juga oleh data/templates). */
  deskripsi: string;
  /** Nama ornamen khas, jadi fitur pertama di kartu katalog. */
  fiturUtama: string;
  /** Paket minimal untuk katalog. */
  paket: 'basic' | 'premium' | 'eksklusif';
  /** [latar, aksen, teks gelap] */
  palette: [string, string, string];
  motif: MotifKey;
  script?: string;
  heading?: string;
  frame?: ThemeAssets['portraitFrameStyle'];
  layout?: CoverLayout;
  /** Siluet rumah adat / landmark daerah. */
  landmark: LandmarkKey;
  defaultCover?: string;
  particles?: ThemeDefinition['defaultParticles'];
}

/** Konversi hex -> rgba() dengan alpha, untuk token lembut turunan aksen. */
function withAlpha(hex: string, alpha: number): string {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

/** Terang/gelap kasar untuk menentukan warna kontras di atas aksen. */
function isDark(hex: string): boolean {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
  return (((n >> 16) & 255) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 < 150;
}

export function createAdatTheme(input: AdatThemeInput): ThemeDefinition {
  const [bg, accent, text] = input.palette;
  const dark = isDark(bg);
  return {
    slug: input.slug,
    nama: input.nama,
    kategori: 'Adat Nusantara',
    colors: {
      background: bg,
      backgroundAlt: dark ? withAlpha(accent, 0.08) : withAlpha(text, 0.04),
      surface: dark ? withAlpha(accent, 0.07) : '#FFFFFF',
      surfaceElevated: dark ? withAlpha(accent, 0.12) : '#FFFFFF',
      text,
      textMuted: withAlpha(text, 0.68),
      accent,
      accentSoft: withAlpha(accent, 0.15),
      accentContrast: readableOn(
        bestOn(accent, [text, bg, '#FFFFFF', '#1A1A1A']),
        accent
      ),
      border: withAlpha(accent, 0.3),
      scrim: withAlpha(text, 0.6),
    },
    fonts: {
      heading: input.heading ?? '"Cinzel", "Playfair Display", Georgia, serif',
      body: '"Plus Jakarta Sans", sans-serif',
      script: input.script ?? '"Great Vibes", cursive',
    },
    radius: { card: '18px', button: '12px', badge: '9999px' },
    shadow: {
      card: `0 8px 24px -6px ${withAlpha(text, 0.16)}`,
      floating: `0 18px 40px -8px ${withAlpha(text, 0.3)}`,
    },
    animationPreset: 'gentle-fade',
    coverLayout: input.layout ?? 'medallion',
    defaultCover: input.defaultCover ?? 'gate3d',
    supportedCovers: ['gate3d', 'parallax3d', 'envelope3d', 'classic'],
    defaultParticles: input.particles ?? 'petals',
    assets: {
      ...MOTIFS[input.motif],
      backgroundPatternCss: `radial-gradient(circle at 15% 12%, ${withAlpha(accent, 0.16)} 0%, transparent 48%), radial-gradient(circle at 85% 88%, ${withAlpha(accent, 0.1)} 0%, transparent 52%)`,
      portraitFrameStyle: input.frame ?? 'arch',
      borderSvg: BORDERS[input.motif],
      landmarkSvg: LANDMARKS[input.landmark],
    },
  };
}
