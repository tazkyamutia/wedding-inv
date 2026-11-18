import { ThemeDefinition } from './types';
import { jawaWatercolorTheme } from './jawa-watercolor/theme';
import { minimalIvoryTheme } from './minimal-ivory/theme';
import { midnightLuxeTheme } from './midnight-luxe/theme';
import { gerbangNusantara3DTheme } from './gerbang-nusantara-3d/theme';
import { rosewoodGardenTheme } from './rosewood-garden/theme';
import { vintageParchmentTheme } from './vintage-parchment/theme';
import { storybookMeadowTheme } from './storybook-meadow/theme';
import { ADAT_THEMES } from './adat';
import { sekarKencanaTheme } from './sekar-kencana/theme';
import { desaBahagia3DTheme } from './desa-bahagia-3d/theme';
import { pixelQuestTheme } from './pixel-quest/theme';
import { palaisDorTheme } from './palais-dor/theme';
import { pearlAtelierTheme } from './pearl-atelier/theme';
import { terracottaSolTheme } from './terracotta-sol/theme';
import { sepiaSonnetTheme } from './sepia-sonnet/theme';

export * from './types';

export const themesRegistry: Record<string, ThemeDefinition> = {
  'minimal-ivory': minimalIvoryTheme,
  'jawa-watercolor': jawaWatercolorTheme,
  'midnight-luxe': midnightLuxeTheme,
  'gerbang-nusantara-3d': gerbangNusantara3DTheme,
  // Tema katalog tambahan
  'rosewood-garden': rosewoodGardenTheme,
  'vintage-parchment': vintageParchmentTheme,
  'storybook-meadow': storybookMeadowTheme,
  // Template premium beranimasi 2D (dirender oleh src/templates/sekar-kencana)
  'sekar-kencana': sekarKencanaTheme,
  // Template desa isometrik 3D (dirender oleh src/templates/desa-bahagia)
  'desa-bahagia-3d': desaBahagia3DTheme,
  // Template game 8-bit (dirender oleh src/templates/pixel-quest)
  'pixel-quest': pixelQuestTheme,
  // Tema sendiri untuk template yang dulu menumpang tema lain
  'palais-dor': palaisDorTheme,
  'pearl-atelier': pearlAtelierTheme,
  'terracotta-sol': terracottaSolTheme,
  'sepia-sonnet': sepiaSonnetTheme,
  // Keluarga tema Adat Nusantara (lihat ./adat)
  ...Object.fromEntries(ADAT_THEMES.map(t => [t.slug, t])),
  // Legacy/alias mappings for other catalog templates
  'botanical-sage': jawaWatercolorTheme,
  'javanese-heritage': gerbangNusantara3DTheme,
};

export const AVAILABLE_THEME_LIST: ThemeDefinition[] = [
  minimalIvoryTheme,
  jawaWatercolorTheme,
  midnightLuxeTheme,
  gerbangNusantara3DTheme,
  rosewoodGardenTheme,
  vintageParchmentTheme,
  storybookMeadowTheme,
  sekarKencanaTheme,
  desaBahagia3DTheme,
  pixelQuestTheme,
  palaisDorTheme,
  pearlAtelierTheme,
  terracottaSolTheme,
  sepiaSonnetTheme,
  ...ADAT_THEMES,
];

export function getThemeBySlug(slug = 'minimal-ivory'): ThemeDefinition {
  return themesRegistry[slug] || minimalIvoryTheme;
}
