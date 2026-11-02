import { ThemeAssets } from '../types';

/**
 * CATATAN BUDAYA:
 * Ornamen SVG pada tema "Gerbang Nusantara 3D" menggunakan ragam hias geometris lengkung
 * dan pucuk sulur dekoratif netral (tidak memakai lambang sakral/pusaka adat tertentu).
 * Konten teks dan ornamen adat untuk acara spesifik perlu ditinjau oleh pihak yang
 * memahami tata krama dan budaya daerah terkait.
 */
export const gerbangNusantaraAssets: ThemeAssets = {
  dividerSvg: `<svg viewBox="0 0 320 36" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M16 18H116M204 18H304" stroke="currentColor" stroke-width="1.2" stroke-opacity="0.55"/><path d="M160 3L174 18L160 33L146 18L160 3Z" stroke="currentColor" stroke-width="1.3" fill="currentColor" fill-opacity="0.22"/><path d="M128 18L136 11L144 18L136 25L128 18Z" stroke="currentColor" stroke-width="1.1"/><path d="M176 18L184 11L192 18L184 25L176 18Z" stroke="currentColor" stroke-width="1.1"/></svg>`,
  cornerSvg: `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 76V18C4 10.268 10.268 4 18 4H76" stroke="currentColor" stroke-width="1.5" stroke-opacity="0.65"/><path d="M12 64V22C12 16.477 16.477 12 22 12H64" stroke="currentColor" stroke-width="1" stroke-opacity="0.4"/><circle cx="20" cy="20" r="4" fill="currentColor" fill-opacity="0.45"/></svg>`,
  backgroundPatternCss:
    'radial-gradient(circle at 50% 0%, rgba(201, 166, 107, 0.16) 0%, transparent 55%), radial-gradient(circle at 15% 85%, rgba(122, 42, 34, 0.12) 0%, transparent 50%)',
  portraitFrameStyle: 'arch',
};
