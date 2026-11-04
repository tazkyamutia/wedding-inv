import { ThemeDefinition } from '../types';
import { vintageParchmentAssets } from './assets';

/**
 * Tema 6: "Memoir 1924" (Kategori: Vintage)
 * Kertas perkamen, bingkai prangko klasik, dan tipografi surat kabar lawas.
 */
export const vintageParchmentTheme: ThemeDefinition = {
  slug: 'vintage-parchment',
  nama: 'Memoir 1924',
  kategori: 'Vintage',
  colors: {
    background: '#EFE6D5',
    backgroundAlt: '#E5D9C3',
    surface: '#F8F2E6',
    surfaceElevated: '#FFFCF5',
    text: '#2E251D',
    textMuted: '#6B5B47',
    accent: '#8C6239',
    accentSoft: 'rgba(140, 98, 57, 0.14)',
    accentContrast: '#F8F2E6',
    border: '#D8C8AC',
    scrim: 'rgba(46, 37, 29, 0.58)',
  },
  fonts: {
    heading: '"Cinzel", "Playfair Display", Georgia, serif',
    body: '"Cormorant Garamond", Georgia, serif',
    script: '"Pinyon Script", cursive',
  },
  radius: {
    card: '6px',
    button: '6px',
    badge: '4px',
  },
  shadow: {
    card: '0 3px 14px -4px rgba(46, 37, 29, 0.18)',
    floating: '0 12px 30px -6px rgba(46, 37, 29, 0.3)',
  },
  animationPreset: 'minimal-slide',
  coverLayout: 'frame',
  defaultCover: 'envelope3d',
  supportedCovers: ['envelope3d', 'parallax3d', 'classic'],
  defaultParticles: 'none',
  assets: vintageParchmentAssets,
};
