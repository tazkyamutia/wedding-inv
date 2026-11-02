import { ThemeDefinition } from './types';
import { jawaWatercolorTheme } from './jawa-watercolor/theme';
import { minimalIvoryTheme } from './minimal-ivory/theme';
import { midnightLuxeTheme } from './midnight-luxe/theme';
import { gerbangNusantara3DTheme } from './gerbang-nusantara-3d/theme';

export * from './types';

export const themesRegistry: Record<string, ThemeDefinition> = {
  'minimal-ivory': minimalIvoryTheme,
  'jawa-watercolor': jawaWatercolorTheme,
  'midnight-luxe': midnightLuxeTheme,
  'gerbang-nusantara-3d': gerbangNusantara3DTheme,
  // Legacy/alias mappings for other catalog templates
  'botanical-sage': jawaWatercolorTheme,
  'javanese-heritage': gerbangNusantara3DTheme,
};

export const AVAILABLE_THEME_LIST: ThemeDefinition[] = [
  minimalIvoryTheme,
  jawaWatercolorTheme,
  midnightLuxeTheme,
  gerbangNusantara3DTheme,
];

export function getThemeBySlug(slug = 'minimal-ivory'): ThemeDefinition {
  return themesRegistry[slug] || minimalIvoryTheme;
}
