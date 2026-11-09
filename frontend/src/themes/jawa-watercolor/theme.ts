import { ThemeDefinition } from '../types';
import { jawaWatercolorAssets } from './assets';

/**
 * Tema 1: "Jawa Watercolor" (Kategori: Adat Nusantara)
 * Catatan: Motif dekoratif dibuat netral. Konten atau tata cara adat spesifik
 * sebaiknya ditinjau oleh pihak yang memahami pakem budaya terkait.
 */
export const jawaWatercolorTheme: ThemeDefinition = {
  slug: 'jawa-watercolor',
  nama: 'Jawa Watercolor',
  kategori: 'Adat Nusantara',
  colors: {
    background: '#F6F4EC',
    backgroundAlt: '#EAEFE6',
    surface: '#FCFBF7',
    surfaceElevated: '#FFFFFF',
    text: '#263027',
    textMuted: '#586959',
    accent: '#5F7A61',
    accentSoft: '#E3ECE2',
    accentContrast: '#FFFFFF',
    border: '#D3DDD1',
    scrim: 'rgba(38, 48, 39, 0.55)',
  },
  fonts: {
    heading: '"Cormorant Garamond", Georgia, serif',
    body: '"Plus Jakarta Sans", sans-serif',
    script: '"Great Vibes", cursive',
  },
  radius: {
    card: '24px',
    button: '9999px',
    badge: '9999px',
  },
  shadow: {
    card: '0 10px 30px -6px rgba(45, 62, 46, 0.08)',
    floating: '0 16px 36px -6px rgba(38, 48, 39, 0.18)',
  },
  animationPreset: 'gentle-fade',
  coverLayout: 'medallion',
  defaultCover: 'classic',
  supportedCovers: ['classic', 'parallax3d'],
  defaultParticles: 'leaves',
  assets: jawaWatercolorAssets,
};
