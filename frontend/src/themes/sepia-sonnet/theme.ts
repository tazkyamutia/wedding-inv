import { ThemeDefinition } from '../types';

/**
 * Tema "Sepia Sonnet" (Vintage)
 * Lembar puisi sepia: bingkai garis ganda tipis, fleuron, dan goresan pena.
 */
export const sepiaSonnetTheme: ThemeDefinition = {
  slug: 'sepia-sonnet',
  nama: 'Sepia Sonnet',
  kategori: 'Vintage',
  colors: {
    background: '#F3EADB',
    backgroundAlt: '#EADFCB',
    surface: '#F8F1E5',
    surfaceElevated: '#FBF6EC',
    text: '#3A2E28',
    textMuted: '#6E5C50',
    accent: '#7E5E4A',
    accentSoft: 'rgba(158, 123, 102, 0.16)',
    accentContrast: '#F8F1E5',
    border: '#D9C9B2',
    scrim: 'rgba(58, 46, 40, 0.5)',
  },
  fonts: {
    heading: '"Cormorant Garamond", Georgia, serif',
    body: '"Plus Jakarta Sans", sans-serif',
    script: '"Pinyon Script", cursive',
  },
  radius: { card: '2px', button: '2px', badge: '2px' },
  shadow: {
    card: '0 10px 26px -16px rgba(58, 46, 40, 0.35)',
    floating: '0 16px 34px -16px rgba(58, 46, 40, 0.4)',
  },
  animationPreset: 'minimal-slide',
  coverLayout: 'pillar',
  defaultCover: 'parallax3d',
  supportedCovers: ['parallax3d', 'envelope3d', 'classic'],
  defaultParticles: 'none',
  assets: {
    // goresan pena dengan fleuron di tengah
    dividerSvg: `<svg viewBox="0 0 320 28" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M30 14C70 10 100 18 140 14M290 14C250 10 220 18 180 14" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-opacity="0.6"/><path d="M160 4C154 10 154 18 160 24C166 18 166 10 160 4Z" stroke="currentColor" stroke-width="1" fill="currentColor" fill-opacity="0.15"/><path d="M148 14C152 8 156 10 156 14M172 14C168 8 164 10 164 14" stroke="currentColor" stroke-width="0.9" stroke-linecap="round"/><circle cx="140" cy="14" r="1.6" fill="currentColor"/><circle cx="180" cy="14" r="1.6" fill="currentColor"/></svg>`,
    cornerSvg: `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 74V6H74" stroke="currentColor" stroke-width="0.9" stroke-opacity="0.65"/><path d="M11 69V11H69" stroke="currentColor" stroke-width="0.5" stroke-opacity="0.45"/><path d="M18 26C18 20 22 18 26 18M18 26C18 30 22 32 26 30" stroke="currentColor" stroke-width="0.9" stroke-linecap="round" stroke-opacity="0.7"/></svg>`,
    borderSvg: `<svg viewBox="0 0 300 520" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none"><rect x="12" y="12" width="276" height="496" stroke="currentColor" stroke-width="0.9" stroke-opacity="0.6"/><rect x="18" y="18" width="264" height="484" stroke="currentColor" stroke-width="0.5" stroke-opacity="0.45"/><path d="M130 18c6 6 14 6 20 0 6 6 14 6 20 0M130 502c6-6 14-6 20 0 6-6 14-6 20 0" stroke="currentColor" stroke-width="0.8" stroke-opacity="0.6"/></svg>`,
    backgroundPatternCss:
      'radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(126, 94, 74, 0.12) 100%), repeating-linear-gradient(0deg, rgba(126, 94, 74, 0.035) 0 1px, transparent 1px 28px)',
    portraitFrameStyle: 'rectangle',
  },
};
