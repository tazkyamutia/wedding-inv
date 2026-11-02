import { ThemeAssets } from '../types';

export const midnightLuxeAssets: ThemeAssets = {
  dividerSvg: `<svg viewBox="0 0 320 32" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M20 16H132M188 16H300" stroke="currentColor" stroke-width="1" stroke-opacity="0.5"/><polygon points="160,4 168,16 160,28 152,16" stroke="currentColor" stroke-width="1.3" fill="currentColor" fill-opacity="0.2"/><polygon points="140,16 144,12 148,16 144,20" fill="currentColor"/><polygon points="172,16 176,12 180,16 176,20" fill="currentColor"/></svg>`,
  cornerSvg: `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 72V4H72" stroke="currentColor" stroke-width="1.2" stroke-opacity="0.65"/><path d="M12 56V12H56" stroke="currentColor" stroke-width="0.9" stroke-opacity="0.4"/><rect x="8" y="8" width="8" height="8" stroke="currentColor" stroke-width="1"/></svg>`,
  backgroundPatternCss:
    'radial-gradient(circle at 50% 0%, rgba(212, 175, 55, 0.14) 0%, transparent 55%), radial-gradient(circle at 80% 90%, rgba(212, 175, 55, 0.08) 0%, transparent 45%)',
  portraitFrameStyle: 'octagon',
};
