import { ThemeDefinition } from '../types';
import { storybookMeadowAssets } from './assets';

/**
 * Tema 7: "Meadow Diorama" (Kategori: Animasi & Game)
 * Padang bunga ilustratif bergaya buku cerita dengan sampul parallax berlapis.
 */
export const storybookMeadowTheme: ThemeDefinition = {
  slug: 'storybook-meadow',
  nama: 'Meadow Diorama',
  kategori: 'Animasi & Game',
  colors: {
    background: '#FBF6EA',
    backgroundAlt: '#EFF4E6',
    surface: '#FFFFFF',
    surfaceElevated: '#FFFFFF',
    text: '#2F3A2C',
    textMuted: '#637059',
    accent: '#76A87C',
    accentSoft: 'rgba(118, 168, 124, 0.16)',
    accentContrast: '#FFFFFF',
    border: '#DCE5CF',
    scrim: 'rgba(47, 58, 44, 0.5)',
  },
  fonts: {
    heading: '"Poppins", "Plus Jakarta Sans", sans-serif',
    body: '"Plus Jakarta Sans", sans-serif',
    script: '"Dancing Script", cursive',
  },
  radius: {
    card: '28px',
    button: '9999px',
    badge: '9999px',
  },
  shadow: {
    card: '0 12px 30px -8px rgba(47, 58, 44, 0.16)',
    floating: '0 20px 44px -10px rgba(47, 58, 44, 0.26)',
  },
  animationPreset: 'cinematic-scale',
  coverLayout: 'horizon',
  defaultCover: 'parallax3d',
  supportedCovers: ['parallax3d', 'gate3d', 'classic'],
  defaultParticles: 'leaves',
  assets: storybookMeadowAssets,
};
