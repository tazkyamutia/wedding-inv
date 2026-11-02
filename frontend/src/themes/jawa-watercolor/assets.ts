import { ThemeAssets } from '../types';

/**
 * CATATAN BUDAYA:
 * Ornamen SVG pada tema "Jawa Watercolor" ini menggunakan motif sulur daun dan
 * kuncup bunga dekoratif yang bersifat netral (bukan motif batik larangan/sakral keraton).
 * Untuk penggunaan produksi yang merepresentasikan adat spesifik, konten dan ragam hias
 * adat perlu ditinjau oleh narasumber atau budayawan yang memahami pakem budayanya.
 */
export const jawaWatercolorAssets: ThemeAssets = {
  dividerSvg: `<svg viewBox="0 0 320 36" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M16 18H118M202 18H304" stroke="currentColor" stroke-width="1" stroke-opacity="0.45"/><path d="M160 4C165 11 165 25 160 32C155 25 155 11 160 4Z" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.2"/><path d="M160 18C148 9 134 10 126 18C134 26 148 27 160 18Z" fill="currentColor" fill-opacity="0.15" stroke="currentColor" stroke-width="1.1"/><path d="M160 18C172 9 186 10 194 18C186 26 172 27 160 18Z" fill="currentColor" fill-opacity="0.15" stroke="currentColor" stroke-width="1.1"/><circle cx="118" cy="18" r="2.5" fill="currentColor"/><circle cx="202" cy="18" r="2.5" fill="currentColor"/></svg>`,
  cornerSvg: `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 76V28C4 14.745 14.745 4 28 4H76" stroke="currentColor" stroke-width="1.2" stroke-opacity="0.5"/><path d="M12 64V30C12 20.059 20.059 12 30 12H64" stroke="currentColor" stroke-width="0.8" stroke-dasharray="3 3" stroke-opacity="0.4"/><path d="M24 24C18 16 18 8 26 8C26 16 24 24 24 24Z" fill="currentColor" fill-opacity="0.2"/></svg>`,
  backgroundPatternCss:
    'radial-gradient(circle at 15% 15%, rgba(107, 132, 104, 0.14) 0%, transparent 45%), radial-gradient(circle at 85% 80%, rgba(196, 164, 112, 0.12) 0%, transparent 50%)',
  portraitFrameStyle: 'oval',
};
