import { ThemeDefinition } from '../types';
import { midnightLuxeAssets } from './assets';

/**
 * Tema 3: "Midnight Luxe" (Kategori: Luxury)
 * Menawarkan parallax3d sebagai sampul utama serta mendukung envelope3d, gate3d, dan classic.
 */
export const midnightLuxeTheme: ThemeDefinition = {
  slug: 'midnight-luxe',
  nama: 'Midnight Luxe',
  kategori: 'Luxury',
  colors: {
    background: '#0D1322',
    backgroundAlt: '#131C31',
    surface: '#162038',
    surfaceElevated: '#1E2B4A',
    text: '#F7F3E9',
    textMuted: '#B7C0D4',
    accent: '#D4AF37',
    accentSoft: 'rgba(212, 175, 55, 0.16)',
    accentContrast: '#0D1322',
    border: '#2A395C',
    scrim: 'rgba(9, 13, 24, 0.72)',
  },
  fonts: {
    heading: '"Playfair Display", Georgia, serif',
    body: '"Plus Jakarta Sans", sans-serif',
    script: '"Great Vibes", cursive',
  },
  radius: {
    card: '22px',
    button: '14px',
    badge: '9999px',
  },
  shadow: {
    card: '0 16px 36px -8px rgba(0, 0, 0, 0.45)',
    floating: '0 20px 44px -8px rgba(0, 0, 0, 0.65)',
  },
  animationPreset: 'cinematic-scale',
  coverLayout: 'frame',
  defaultCover: 'parallax3d',
  supportedCovers: ['parallax3d', 'envelope3d', 'gate3d', 'classic'],
  defaultParticles: 'sparkles',
  assets: midnightLuxeAssets,
};
