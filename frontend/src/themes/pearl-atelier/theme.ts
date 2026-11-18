import { ThemeDefinition } from '../types';

/**
 * Tema "Pearl Atelier" (Luxury)
 * Putih mutiara dan sutra dengan garis emas sangat tipis, untaian mutiara, dan monogram.
 */
export const pearlAtelierTheme: ThemeDefinition = {
  slug: 'pearl-atelier',
  nama: 'Pearl Atelier',
  kategori: 'Luxury',
  colors: {
    background: '#FAF8F5',
    backgroundAlt: '#F2EEE7',
    surface: '#FFFFFF',
    surfaceElevated: '#FFFFFF',
    text: '#2B2320',
    textMuted: '#6F6460',
    accent: '#A8874E',
    accentSoft: 'rgba(201, 166, 107, 0.08)',
    accentContrast: '#FFFFFF',
    border: '#E7DFD2',
    scrim: 'rgba(43, 35, 32, 0.45)',
  },
  fonts: {
    heading: '"Cormorant Garamond", Georgia, serif',
    body: '"Plus Jakarta Sans", sans-serif',
    script: '"Alex Brush", cursive',
  },
  radius: { card: '2px', button: '0px', badge: '0px' },
  shadow: {
    card: '0 14px 34px -18px rgba(43, 35, 32, 0.25)',
    floating: '0 18px 40px -16px rgba(43, 35, 32, 0.3)',
  },
  animationPreset: 'gentle-fade',
  coverLayout: 'medallion',
  finish: 'hairline',
  defaultCover: 'envelope3d',
  supportedCovers: ['envelope3d', 'classic'],
  defaultParticles: 'none',
  assets: {
    // untaian mutiara dengan mutiara besar di tengah
    dividerSvg: `<svg viewBox="0 0 320 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M24 12C80 22 120 22 150 14M296 12C240 22 200 22 170 14" stroke="currentColor" stroke-width="0.8" stroke-opacity="0.5"/><g fill="currentColor" fill-opacity="0.35"><circle cx="40" cy="15" r="2"/><circle cx="62" cy="17.5" r="2.3"/><circle cx="86" cy="19" r="2.6"/><circle cx="112" cy="18.5" r="2.9"/><circle cx="136" cy="16" r="3.2"/><circle cx="280" cy="15" r="2"/><circle cx="258" cy="17.5" r="2.3"/><circle cx="234" cy="19" r="2.6"/><circle cx="208" cy="18.5" r="2.9"/><circle cx="184" cy="16" r="3.2"/></g><circle cx="160" cy="12" r="7" stroke="currentColor" stroke-width="1" fill="currentColor" fill-opacity="0.12"/><circle cx="158" cy="10" r="2" fill="#FFFFFF" fill-opacity="0.9"/></svg>`,
    cornerSvg: `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 74C6 36 36 6 74 6" stroke="currentColor" stroke-width="0.8" stroke-opacity="0.55"/><g fill="currentColor" fill-opacity="0.35"><circle cx="8" cy="58" r="2"/><circle cx="12" cy="42" r="2.4"/><circle cx="20" cy="28" r="2.8"/><circle cx="32" cy="17" r="2.4"/><circle cx="46" cy="10" r="2"/></g></svg>`,
    borderSvg: `<svg viewBox="0 0 300 520" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none"><rect x="12" y="12" width="276" height="496" rx="132" stroke="currentColor" stroke-width="0.8" stroke-opacity="0.55"/><rect x="20" y="20" width="260" height="480" rx="124" stroke="currentColor" stroke-width="0.5" stroke-opacity="0.35"/><g fill="currentColor" fill-opacity="0.45"><circle cx="150" cy="12" r="4"/><circle cx="150" cy="508" r="4"/><circle cx="12" cy="260" r="3"/><circle cx="288" cy="260" r="3"/></g></svg>`,
    backgroundPatternCss:
      'radial-gradient(ellipse at 30% 15%, rgba(255, 255, 255, 0.9) 0%, transparent 50%), radial-gradient(ellipse at 75% 85%, rgba(201, 166, 107, 0.08) 0%, transparent 50%), linear-gradient(135deg, rgba(232, 225, 214, 0.35) 0%, transparent 60%)',
    portraitFrameStyle: 'oval',
  },
};
