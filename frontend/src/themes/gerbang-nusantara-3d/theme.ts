import { ThemeDefinition } from '../types';
import { gerbangNusantaraAssets } from './assets';

/**
 * Tema 4: "Gerbang Nusantara 3D" (Kategori: Adat Nusantara, Paket: Eksklusif)
 * Menggunakan sampul pintu gerbang 3D ('gate3d') dengan palet merah bata hangat & emas.
 * Catatan: Konten dan ragam hias adat perlu ditinjau oleh orang yang memahami budayanya.
 */
export const gerbangNusantara3DTheme: ThemeDefinition = {
  slug: 'gerbang-nusantara-3d',
  nama: 'Gerbang Nusantara 3D',
  kategori: 'Adat Nusantara',
  colors: {
    background: '#2C1412',
    backgroundAlt: '#381A17',
    surface: '#44201C',
    surfaceElevated: '#542722',
    text: '#FDF8F0',
    textMuted: '#DFC9B8',
    accent: '#D6AE68',
    accentSoft: 'rgba(214, 174, 104, 0.18)',
    accentContrast: '#26100E',
    border: '#68342E',
    scrim: 'rgba(28, 11, 10, 0.72)',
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
    card: '0 14px 34px -6px rgba(0, 0, 0, 0.42)',
    floating: '0 20px 44px -8px rgba(0, 0, 0, 0.6)',
  },
  animationPreset: 'cinematic-scale',
  coverLayout: 'banner',
  defaultCover: 'gate3d',
  supportedCovers: ['gate3d', 'parallax3d', 'classic'],
  defaultParticles: 'sparkles',
  assets: gerbangNusantaraAssets,
};
