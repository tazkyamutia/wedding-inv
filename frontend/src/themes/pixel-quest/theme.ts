import { ThemeDefinition } from '../types';

/**
 * Tema "Pixel Quest" (Animasi & Game).
 *
 * Seperti Sekar Kencana, tema ini TIDAK dirender oleh section engine:
 * InvitationRenderer mengalihkannya ke template khusus di
 * `src/templates/pixel-quest`. Definisi di sini dipakai katalog (kartu mini,
 * palet), layar sambutan suara, dan pemilih tema.
 */
export const PIXEL_QUEST_SLUG = 'pixel-quest';

export const pixelQuestTheme: ThemeDefinition = {
  slug: PIXEL_QUEST_SLUG,
  nama: 'Pixel Quest',
  kategori: 'Animasi & Game',
  colors: {
    background: '#0E1A2B',
    backgroundAlt: '#132541',
    surface: '#15263D',
    surfaceElevated: '#1D3352',
    text: '#F4F1E8',
    textMuted: '#A9BDD2',
    accent: '#FF6B57',
    accentSoft: 'rgba(255, 107, 87, 0.18)',
    accentContrast: '#FFFFFF',
    border: '#2C4A70',
    scrim: 'rgba(6, 12, 22, 0.7)',
  },
  fonts: {
    heading: '"Press Start 2P", "Pixelify Sans", monospace',
    body: '"Pixelify Sans", monospace',
    script: '"Pixelify Sans", monospace',
  },
  radius: { card: '0px', button: '0px', badge: '0px' },
  shadow: {
    card: '0 0 0 4px #2C4A70, 8px 10px 0 4px rgba(0, 0, 0, 0.35)',
    floating: '0 0 0 4px #2C4A70, 6px 8px 0 4px rgba(0, 0, 0, 0.4)',
  },
  animationPreset: 'minimal-slide',
  coverLayout: 'frame',
  defaultCover: 'classic',
  supportedCovers: ['classic'],
  defaultParticles: 'sparkles',
  assets: {
    dividerSvg: `<svg viewBox="0 0 120 12" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg"><rect x="0" y="5" width="48" height="2" fill="#2C4A70"/><rect x="72" y="5" width="48" height="2" fill="#2C4A70"/><g fill="#FF5A5F"><rect x="54" y="2" width="4" height="2"/><rect x="62" y="2" width="4" height="2"/><rect x="52" y="4" width="16" height="4"/><rect x="54" y="8" width="12" height="2"/><rect x="58" y="10" width="4" height="2"/></g></svg>`,
    cornerSvg: `<svg viewBox="0 0 40 40" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg"><rect x="0" y="0" width="16" height="4" fill="#FFD23F"/><rect x="0" y="0" width="4" height="16" fill="#FFD23F"/><rect x="8" y="8" width="4" height="4" fill="#FF6B57"/></svg>`,
    borderSvg: `<svg viewBox="0 0 300 520" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg"><rect x="8" y="8" width="284" height="504" fill="none" stroke="#2C4A70" stroke-width="4"/></svg>`,
    backgroundPatternCss:
      'radial-gradient(1px 1px at 12% 18%, #fff 50%, transparent 51%), radial-gradient(2px 2px at 62% 40%, #FFF6D6 50%, transparent 51%), radial-gradient(1px 1px at 82% 76%, #CFE0FF 50%, transparent 51%)',
    portraitFrameStyle: 'rectangle',
  },
};
