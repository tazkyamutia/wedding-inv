import { ThemeDefinition } from '../types';

/**
 * Tema "Palais d'Or" (Luxury)
 * Ballroom art-deco: hitam espresso, emas, kipas sunburst, dan huruf kapital klasik.
 */
export const palaisDorTheme: ThemeDefinition = {
  slug: 'palais-dor',
  nama: 'Palais d’Or',
  kategori: 'Luxury',
  colors: {
    background: '#14100C',
    backgroundAlt: '#211A14',
    surface: '#241C15',
    surfaceElevated: '#2E241B',
    text: '#F5EFE6',
    textMuted: '#C9BBA6',
    accent: '#C9A66B',
    accentSoft: 'rgba(201, 166, 107, 0.10)',
    accentContrast: '#17120E',
    border: '#4A3B2A',
    scrim: 'rgba(12, 9, 6, 0.74)',
  },
  fonts: {
    heading: '"Cinzel", "Playfair Display", Georgia, serif',
    body: '"Plus Jakarta Sans", sans-serif',
    script: '"Pinyon Script", "Great Vibes", cursive',
  },
  radius: { card: '2px', button: '0px', badge: '0px' },
  shadow: {
    card: '0 18px 40px -14px rgba(0, 0, 0, 0.6)',
    floating: '0 22px 46px -12px rgba(0, 0, 0, 0.7)',
  },
  animationPreset: 'cinematic-scale',
  coverLayout: 'banner',
  finish: 'hairline',
  defaultCover: 'gate3d',
  supportedCovers: ['gate3d', 'parallax3d', 'classic'],
  defaultParticles: 'sparkles',
  assets: {
    // kipas sunburst art-deco
    dividerSvg: `<svg viewBox="0 0 320 36" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M16 30H122M198 30H304" stroke="currentColor" stroke-width="0.6" stroke-opacity="0.7"/><path d="M134 30a26 26 0 0 1 52 0Z" stroke="currentColor" stroke-width="0.7" fill="currentColor" fill-opacity="0.08"/><path d="M160 30V6M160 30L142 13M160 30L178 13M160 30L136 22M160 30L184 22" stroke="currentColor" stroke-width="0.6" stroke-opacity="0.85"/><path d="M122 30l-6-4v8zM198 30l6-4v8z" fill="currentColor"/></svg>`,
    cornerSvg: `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 64V4H64" stroke="currentColor" stroke-width="0.7" stroke-opacity="0.8"/><path d="M11 44V11H44" stroke="currentColor" stroke-width="0.5" stroke-opacity="0.5"/><path d="M11 11L28 28M11 19L22 30M19 11L30 22" stroke="currentColor" stroke-width="0.5" stroke-opacity="0.6"/></svg>`,
    borderSvg: `<svg viewBox="0 0 300 520" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none"><rect x="11" y="11" width="278" height="498" stroke="currentColor" stroke-width="0.7" stroke-opacity="0.8"/><rect x="16" y="16" width="268" height="488" stroke="currentColor" stroke-width="0.4" stroke-opacity="0.45"/><path d="M110 10a40 40 0 0 0 80 0M110 510a40 40 0 0 1 80 0" stroke="currentColor" stroke-width="0.6" stroke-opacity="0.7"/><path d="M150 10v30M150 10L128 34M150 10L172 34M150 510v-30M150 510l-22-24M150 510l22-24" stroke="currentColor" stroke-width="0.5" stroke-opacity="0.55"/></svg>`,
    backgroundPatternCss:
      'radial-gradient(ellipse at 50% -10%, rgba(201, 166, 107, 0.18) 0%, transparent 55%), repeating-conic-gradient(from 0deg at 50% -20%, rgba(201, 166, 107, 0.035) 0deg 2deg, transparent 2deg 9deg)',
    portraitFrameStyle: 'arch',
  },
};
