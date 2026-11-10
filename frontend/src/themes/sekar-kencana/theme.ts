import { ThemeDefinition } from '../types';

/**
 * Tema "Sekar Kencana" (Floral & Elegan).
 *
 * Berbeda dengan tema lain, tema ini TIDAK dirender oleh section engine
 * generik: InvitationRenderer mengalihkannya ke template khusus di
 * `src/templates/sekar-kencana` (amplop animasi + ilustrasi SVG 2D).
 * Definisi di sini dipakai katalog (kartu mini, palet) & pemilih tema.
 */
export const SEKAR_KENCANA_SLUG = 'sekar-kencana';

export const sekarKencanaTheme: ThemeDefinition = {
  slug: SEKAR_KENCANA_SLUG,
  nama: 'Sekar Kencana',
  kategori: 'Floral & Elegan',
  colors: {
    background: '#FBF7EF',
    backgroundAlt: '#F3E9D8',
    surface: '#FFFCF5',
    surfaceElevated: '#FFFFFF',
    text: '#3D302A',
    textMuted: '#6D5C52',
    accent: '#8E4F52',
    accentSoft: 'rgba(217, 165, 160, 0.22)',
    accentContrast: '#FBF7EF',
    border: '#EADCC4',
    scrim: 'rgba(61, 48, 42, 0.5)',
  },
  fonts: {
    heading: '"Cormorant Garamond", Georgia, serif',
    body: '"Plus Jakarta Sans", sans-serif',
    script: '"Pinyon Script", "Great Vibes", cursive',
  },
  radius: { card: '4px', button: '9999px', badge: '9999px' },
  shadow: {
    card: '0 24px 50px -36px rgba(61, 48, 42, 0.5)',
    floating: '0 18px 34px -18px rgba(61, 48, 42, 0.45)',
  },
  animationPreset: 'gentle-fade',
  coverLayout: 'frame',
  defaultCover: 'classic',
  supportedCovers: ['classic'],
  defaultParticles: 'petals',
  assets: {
    dividerSvg: `<svg viewBox="0 0 240 40" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M102 20C80 8 60 32 38 20S16 12 8 20M138 20C160 8 180 32 202 20S224 12 232 20" stroke="currentColor" stroke-width="1" stroke-linecap="round"/><path d="M106 22C110 14 114 12 118 14C114 18 110 21 106 22Z M134 22C130 14 126 12 122 14C126 18 130 21 134 22Z" fill="#6F8668"/><circle cx="120" cy="18" r="7" fill="#D9A5A0"/><circle cx="120" cy="18" r="3" fill="#8E4F52" fill-opacity=".7"/></svg>`,
    cornerSvg: `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M8 72C8 40 22 16 60 8" stroke="#6F8668" stroke-width="1.4" stroke-linecap="round"/><path d="M18 46C10 40 12 30 18 28C22 34 22 40 18 46Z M30 26C30 16 38 12 44 14C42 22 36 26 30 26Z" fill="#8FA384"/><circle cx="22" cy="22" r="9" fill="#F0D4CF"/><circle cx="22" cy="22" r="5" fill="#D9A5A0"/><circle cx="22" cy="22" r="2" fill="#8E4F52" fill-opacity=".6"/><circle cx="48" cy="12" r="2.4" fill="#E6CF9C"/><circle cx="12" cy="56" r="2.4" fill="#E6CF9C"/></svg>`,
    borderSvg: `<svg viewBox="0 0 300 520" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="14" y="14" width="272" height="492" stroke="#C6A15B" stroke-opacity=".55"/><rect x="20" y="20" width="260" height="480" stroke="#C6A15B" stroke-opacity=".25"/><path d="M150 14V6M150 514V506" stroke="#C6A15B"/></svg>`,
    backgroundPatternCss:
      'radial-gradient(ellipse at 15% 10%, rgba(240, 212, 207, 0.55) 0%, transparent 45%), radial-gradient(ellipse at 85% 90%, rgba(214, 223, 205, 0.6) 0%, transparent 45%)',
    portraitFrameStyle: 'arch',
  },
};
