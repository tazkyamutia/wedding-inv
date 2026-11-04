import { ThemeDefinition } from '../types';
import { minimalIvoryAssets } from './assets';

/**
 * Tema 2: "Minimal Ivory" (Kategori: Minimalis)
 * Putih tulang hangat, tipografi editorial besar, garis tipis, dan ruang kosong lega.
 */
export const minimalIvoryTheme: ThemeDefinition = {
  slug: 'minimal-ivory',
  nama: 'Minimal Ivory',
  kategori: 'Minimalis',
  colors: {
    background: '#FBF7F2',
    backgroundAlt: '#F3ECE3',
    surface: '#FFFFFF',
    surfaceElevated: '#FFFFFF',
    text: '#2B2320',
    textMuted: '#6E625C',
    accent: '#B8665A',
    accentSoft: '#F7EAE8',
    accentContrast: '#FFFFFF',
    border: '#E8DFD5',
    scrim: 'rgba(43, 35, 32, 0.5)',
  },
  fonts: {
    heading: '"Playfair Display", Georgia, serif',
    body: '"Plus Jakarta Sans", sans-serif',
    script: '"Dancing Script", cursive',
  },
  radius: {
    card: '20px',
    button: '14px',
    badge: '10px',
  },
  shadow: {
    card: '0 4px 20px -2px rgba(43, 35, 32, 0.04)',
    floating: '0 14px 32px -4px rgba(43, 35, 32, 0.14)',
  },
  animationPreset: 'minimal-slide',
  coverLayout: 'pillar',
  defaultCover: 'classic',
  supportedCovers: ['classic', 'envelope3d', 'parallax3d'],
  defaultParticles: 'petals',
  assets: minimalIvoryAssets,
};
