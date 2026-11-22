/**
 * Central configuration and brand constants
 * Color Palette: Deva Studio Wedding Romance
 * 1. Deep Cocoa (#3B2418)
 * 2. Apricot (#D9773A)
 * 3. Light Apricot (#F7C9A3)
 * 4. Almond (#EBE0D3)
 * 5. Ivory Cream (#FCF6EE)
 */
export const APP_CONFIG = {
  BRAND_NAME: 'Sakralin',
  BRAND_TAG: 'Wedding Atelier',
  TAGLINE: 'Atelier Undangan Pernikahan Digital Eksklusif',
  SUBTITLE: 'Desain undangan digital berestetika editorial haute couture dengan palet Deep Cocoa (#3B2418), Apricot, dan Ivory Cream. Elegan, bebas iklan, dan siap dibagikan ke ribuan tamu.',
  THEME_TOKENS: {
    // Official Palette from user attachment:
    wine: '#3B2418',          // Deep Burgundy / Wine
    wineDark: '#24150D',
    wineHover: '#2E1C12',
    rose: '#D9773A',          // Apricot / Raspberry
    roseLight: '#F7C9A3',     // Light Apricot
    lilacBlush: '#EBE0D3',    // Pale Lilac-Pink / Rosewater
    ivory: '#FCF6EE',         // Vanilla / Ivory Silk Cream
    
    // Core semantic mappings
    primary: '#3B2418',
    primaryHover: '#2E1C12',
    primaryLight: '#EBE0D3',
    accent: '#D9773A',
    accentSoft: '#F7C9A3',
    bg: '#FFFDF9',
    bgWarm: '#FCF6EE',
    surface: '#FFFFFF',
    surfaceSubtle: '#FCEBDD',
    text: '#2B1A11',
    textMuted: '#7A6455',
    border: '#EBE0D3',
    borderStrong: '#D4BFAA',
  },
  // Kontak resmi (WhatsApp/Instagram/email) diambil dari env VITE_CONTACT_* — lihat src/lib/contactConfig.ts.
  CONTACT: {
    address: 'Bandung & Jakarta, Indonesia',
  },
};
