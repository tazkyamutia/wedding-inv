import { ThemeAssets } from '../types';

export const vintageParchmentAssets: ThemeAssets = {
  dividerSvg: `<svg viewBox="0 0 320 28" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M22 14H134M186 14H298" stroke="currentColor" stroke-width="0.9" stroke-opacity="0.5"/><path d="M134 14L144 8M134 14L144 20" stroke="currentColor" stroke-width="0.9" stroke-opacity="0.5"/><path d="M186 14L176 8M186 14L176 20" stroke="currentColor" stroke-width="0.9" stroke-opacity="0.5"/><path d="M160 5C166 9 166 19 160 23C154 19 154 9 160 5Z" stroke="currentColor" stroke-width="1.1" fill="currentColor" fill-opacity="0.15"/></svg>`,
  cornerSvg: `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="4" y="4" width="72" height="72" stroke="currentColor" stroke-width="1" stroke-opacity="0.45"/><rect x="10" y="10" width="60" height="60" stroke="currentColor" stroke-width="0.6" stroke-opacity="0.3" stroke-dasharray="2 3"/><path d="M4 24C12 24 20 16 20 4" stroke="currentColor" stroke-width="0.9" stroke-opacity="0.5"/></svg>`,
  backgroundPatternCss:
    'repeating-linear-gradient(45deg, rgba(140, 98, 57, 0.05) 0px, rgba(140, 98, 57, 0.05) 1px, transparent 1px, transparent 9px), radial-gradient(circle at 70% 20%, rgba(140, 98, 57, 0.12) 0%, transparent 55%)',
  portraitFrameStyle: 'rectangle',
};
