import { ThemeDefinition } from '../types';
import { rosewoodGardenAssets } from './assets';

/**
 * Tema 5: "Rosewood Conservatory" (Kategori: Floral & Elegan)
 * Mawar senja hangat, kaca rumah konservatori, dan pembuka amplop segel lilin 3D.
 */
export const rosewoodGardenTheme: ThemeDefinition = {
  slug: 'rosewood-garden',
  nama: 'Rosewood Conservatory',
  kategori: 'Floral & Elegan',
  colors: {
    background: '#F7EAE8',
    backgroundAlt: '#F1DEDB',
    surface: '#FFFBFA',
    surfaceElevated: '#FFFFFF',
    text: '#4A2E2A',
    textMuted: '#8A6560',
    accent: '#B8665A',
    accentSoft: 'rgba(184, 102, 90, 0.14)',
    accentContrast: '#FFFBFA',
    border: '#E6CFCA',
    scrim: 'rgba(74, 46, 42, 0.55)',
  },
  fonts: {
    heading: '"Cormorant Garamond", Georgia, serif',
    body: '"Plus Jakarta Sans", sans-serif',
    script: '"Alex Brush", cursive',
  },
  radius: {
    card: '24px',
    button: '9999px',
    badge: '9999px',
  },
  shadow: {
    card: '0 10px 28px -6px rgba(74, 46, 42, 0.12)',
    floating: '0 18px 40px -8px rgba(74, 46, 42, 0.22)',
  },
  animationPreset: 'gentle-fade',
  coverLayout: 'medallion',
  defaultCover: 'envelope3d',
  supportedCovers: ['envelope3d', 'parallax3d', 'classic'],
  defaultParticles: 'petals',
  assets: rosewoodGardenAssets,
};
