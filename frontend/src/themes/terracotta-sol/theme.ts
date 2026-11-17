import { ThemeDefinition } from '../types';

/**
 * Tema "Terracotta Sol" (Floral & Elegan)
 * Mediterania hangat: terakota, krem matahari, kolonade lengkung, dan ranting zaitun.
 */
export const terracottaSolTheme: ThemeDefinition = {
  slug: 'terracotta-sol',
  nama: 'Terracotta Sol',
  kategori: 'Floral & Elegan',
  colors: {
    background: '#FBF1E7',
    backgroundAlt: '#F4E2D2',
    surface: '#FFF9F3',
    surfaceElevated: '#FFFFFF',
    text: '#3A2620',
    textMuted: '#7C5E52',
    accent: '#B4583A',
    accentSoft: 'rgba(196, 106, 76, 0.16)',
    accentContrast: '#FFF9F3',
    border: '#EBD3C2',
    scrim: 'rgba(58, 38, 32, 0.5)',
  },
  fonts: {
    heading: '"Playfair Display", Georgia, serif',
    body: '"Plus Jakarta Sans", sans-serif',
    script: '"Dancing Script", cursive',
  },
  radius: { card: '24px', button: '9999px', badge: '9999px' },
  shadow: {
    card: '0 16px 34px -18px rgba(120, 60, 40, 0.35)',
    floating: '0 20px 40px -16px rgba(120, 60, 40, 0.4)',
  },
  animationPreset: 'gentle-fade',
  coverLayout: 'horizon',
  defaultCover: 'gate3d',
  supportedCovers: ['gate3d', 'parallax3d', 'classic'],
  defaultParticles: 'leaves',
  assets: {
    // ranting zaitun kiri-kanan dengan matahari kecil
    dividerSvg: `<svg viewBox="0 0 320 32" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M28 16H130M190 16H292" stroke="currentColor" stroke-width="1" stroke-opacity="0.45"/><g fill="#7D8B5A" fill-opacity="0.75"><ellipse cx="112" cy="11" rx="6" ry="2.4" transform="rotate(-20 112 11)"/><ellipse cx="100" cy="21" rx="6" ry="2.4" transform="rotate(20 100 21)"/><ellipse cx="208" cy="11" rx="6" ry="2.4" transform="rotate(20 208 11)"/><ellipse cx="220" cy="21" rx="6" ry="2.4" transform="rotate(-20 220 21)"/></g><circle cx="160" cy="16" r="7" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.1"/><path d="M160 3v4M160 25v4M147 16h4M169 16h4M151 7l3 3M166 22l3 3M169 7l-3 3M154 22l-3 3" stroke="currentColor" stroke-width="1" stroke-linecap="round"/></svg>`,
    cornerSvg: `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M8 76C10 46 26 22 54 8" stroke="#7D8B5A" stroke-width="1.3" stroke-linecap="round"/><g fill="#7D8B5A" fill-opacity="0.7"><ellipse cx="16" cy="50" rx="7" ry="2.6" transform="rotate(-60 16 50)"/><ellipse cx="26" cy="34" rx="7" ry="2.6" transform="rotate(-40 26 34)"/><ellipse cx="40" cy="20" rx="7" ry="2.6" transform="rotate(-25 40 20)"/><ellipse cx="22" cy="58" rx="7" ry="2.6" transform="rotate(10 22 58)"/></g><circle cx="34" cy="44" r="3" fill="currentColor" fill-opacity="0.5"/></svg>`,
    // kolonade lengkung Mediterania
    landmarkSvg: `<svg viewBox="0 0 200 120" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M16 104V54a14 14 0 0 1 28 0v50M56 104V48a18 18 0 0 1 36 0v56M108 104V48a18 18 0 0 1 36 0v56M156 104V54a14 14 0 0 1 28 0v50" stroke="currentColor" stroke-width="2.2"/><path d="M8 40H192" stroke="currentColor" stroke-width="2"/><path d="M84 26a16 16 0 0 1 32 0" stroke="currentColor" stroke-width="2" fill="currentColor" fill-opacity="0.1"/><path d="M100 10v6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M4 104H196" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>`,
    backgroundPatternCss:
      'radial-gradient(circle at 85% 8%, rgba(242, 180, 120, 0.35) 0%, transparent 35%), radial-gradient(ellipse at 10% 100%, rgba(180, 88, 58, 0.1) 0%, transparent 50%)',
    portraitFrameStyle: 'arch',
  },
};
