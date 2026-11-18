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
    background: '#0A0F1C',
    backgroundAlt: '#0F1626',
    surface: '#111A2D',
    surfaceElevated: '#172238',
    text: '#F4EEE2',
    textMuted: '#A9B1C2',
    // emas champagne, bukan kuning mustard: kunci rasa mewah yang tenang
    accent: '#C9AD72',
    accentSoft: 'rgba(201, 173, 114, 0.10)',
    accentContrast: '#0A0F1C',
    border: '#253049',
    scrim: 'rgba(6, 9, 18, 0.74)',
  },
  fonts: {
    heading: '"Cormorant Garamond", "Playfair Display", Georgia, serif',
    body: '"Plus Jakarta Sans", sans-serif',
    script: '"Pinyon Script", "Great Vibes", cursive',
  },
  radius: {
    card: '2px',
    button: '0px',
    badge: '0px',
  },
  shadow: {
    card: '0 16px 36px -8px rgba(0, 0, 0, 0.45)',
    floating: '0 20px 44px -8px rgba(0, 0, 0, 0.65)',
  },
  animationPreset: 'cinematic-scale',
  coverLayout: 'frame',
  finish: 'hairline',
  defaultCover: 'parallax3d',
  supportedCovers: ['parallax3d', 'envelope3d', 'gate3d', 'classic'],
  defaultParticles: 'sparkles',
  assets: midnightLuxeAssets,
};
