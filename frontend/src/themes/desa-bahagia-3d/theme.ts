import { ThemeDefinition } from '../types';

/**
 * Tema "Desa Bahagia 3D" (Animasi & Game).
 *
 * Seperti Sekar Kencana, tema ini TIDAK dirender oleh section engine:
 * InvitationRenderer mengalihkannya ke template khusus di
 * `src/templates/desa-bahagia` — desa isometrik low-poly (three.js) yang
 * bisa dijelajahi tamu dengan karakter kecil. Definisi di sini dipakai
 * katalog (kartu mini, palet) & pemilih tema.
 */
export const DESA_BAHAGIA_SLUG = 'desa-bahagia-3d';

export const desaBahagia3DTheme: ThemeDefinition = {
  slug: DESA_BAHAGIA_SLUG,
  nama: 'Desa Bahagia 3D',
  kategori: 'Animasi & Game',
  colors: {
    background: '#F6EBCF',
    backgroundAlt: '#E9D7A8',
    surface: '#FBF3DD',
    surfaceElevated: '#FFFAEC',
    text: '#3A2415',
    textMuted: '#7A5A3E',
    accent: '#C4562F',
    accentSoft: 'rgba(196, 86, 47, 0.16)',
    accentContrast: '#FFF8E6',
    border: '#8A5A33',
    scrim: 'rgba(28, 16, 7, 0.55)',
  },
  fonts: {
    heading: '"Fredoka", "Plus Jakarta Sans", sans-serif',
    body: '"Plus Jakarta Sans", sans-serif',
    script: '"Fredoka", sans-serif',
  },
  radius: { card: '16px', button: '14px', badge: '9999px' },
  shadow: {
    card: '0 0 0 3px #8A5A33, 0 14px 26px -14px rgba(46, 23, 10, 0.7)',
    floating: '0 10px 22px -10px rgba(46, 23, 10, 0.6)',
  },
  animationPreset: 'gentle-fade',
  coverLayout: 'frame',
  defaultCover: 'classic',
  supportedCovers: ['classic'],
  defaultParticles: 'none',
  assets: {
    dividerSvg: `<svg viewBox="0 0 240 40" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M20 20H220" stroke="#8A5A33" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 10"/><path d="M108 10L120 4L132 10V22H108Z" fill="#C4562F" stroke="#3A2415" stroke-width="2" stroke-linejoin="round"/><rect x="112" y="22" width="16" height="12" fill="#E9D7A8" stroke="#3A2415" stroke-width="2"/></svg>`,
    cornerSvg: `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="20" cy="20" r="12" fill="#7FB24A" stroke="#3A2415" stroke-width="2"/><circle cx="36" cy="14" r="8" fill="#93C45A" stroke="#3A2415" stroke-width="2"/><circle cx="14" cy="38" r="7" fill="#93C45A" stroke="#3A2415" stroke-width="2"/></svg>`,
    borderSvg: `<svg viewBox="0 0 300 520" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="10" y="10" width="280" height="500" rx="18" stroke="#8A5A33" stroke-width="6"/><rect x="18" y="18" width="264" height="484" rx="12" stroke="#3A2415" stroke-width="2"/></svg>`,
    backgroundPatternCss:
      'repeating-linear-gradient(135deg, rgba(122,77,44,.05) 0 2px, transparent 2px 7px), linear-gradient(180deg, #F8EFD6, #EEDDB2)',
    portraitFrameStyle: 'oval',
  },
};
