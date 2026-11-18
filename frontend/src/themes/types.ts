export type AnimationPreset = 'gentle-fade' | 'minimal-slide' | 'cinematic-scale';

export interface ThemeColors {
  background: string;
  backgroundAlt: string;
  surface: string;
  surfaceElevated: string;
  text: string;
  textMuted: string;
  accent: string;
  accentSoft: string;
  accentContrast: string;
  border: string;
  scrim: string;
}

export interface ThemeFonts {
  heading: string;
  body: string;
  script: string;
}

export interface ThemeAssets {
  dividerSvg: string;
  cornerSvg: string;
  backgroundPatternCss: string;
  portraitFrameStyle: 'arch' | 'oval' | 'rectangle' | 'octagon';
  /**
   * Bingkai ornamen penuh (viewBox 0 0 300 520, rasio 9:16) yang melingkupi
   * seluruh sampul. Tanpa ini sampul hanya punya ornamen sudut, sehingga tema
   * adat kehilangan ciri "undangan berukir" yang jadi daya jualnya.
   */
  borderSvg?: string;
  /**
   * Siluet ikonik daerah (viewBox 0 0 200 120) — rumah adat, gerbang, atau
   * lanskapnya. Ini yang membuat satu adat langsung dikenali, bukan paletnya.
   */
  landmarkSvg?: string;
}

/**
 * Arketipe komposisi sampul. Menentukan SUSUNAN elemen (bukan warna), supaya dua
 * tema berpalet beda tidak terlihat seperti template yang sama diberi filter warna.
 *
 * - `medallion`: salam di atas, medalion monogram tengah, kartu tamu di bawah (klasik).
 * - `banner`: nama mempelai besar di atas, pita ornamen melintang, tanggal di kaki.
 * - `pillar`: komposisi rata kiri dengan garis vertikal aksen, nama bertumpuk.
 * - `frame`: bingkai ornamen penuh mengelilingi blok nama di tengah.
 * - `horizon`: bidang warna aksen di separuh bawah, nama duduk di garis horizon.
 */
export type CoverLayout = 'medallion' | 'banner' | 'pillar' | 'frame' | 'horizon';

export interface ThemeDefinition {
  slug: string;
  nama: string;
  kategori: 'Adat Nusantara' | 'Minimalis' | 'Luxury' | 'Floral & Elegan' | 'Vintage' | 'Animasi & Game';
  colors: ThemeColors;
  fonts: ThemeFonts;
  radius: {
    card: string;
    button: string;
    badge: string;
  };
  shadow: {
    card: string;
    floating: string;
  };
  animationPreset: AnimationPreset;
  /** Arketipe komposisi sampul; default 'medallion' bila tema belum menentukan. */
  coverLayout?: CoverLayout;
  /**
   * Karakter garis & tombol. `bold` (default): tombol berisi warna aksen dan pita
   * aksen padat. `hairline`: tombol bergaris tipis berhuruf kapital renggang dan
   * pita bergaris rambut — dipakai tema Luxury agar terasa eksklusif, bukan ramai.
   */
  finish?: 'bold' | 'hairline';
  defaultCover: string;
  supportedCovers: string[];
  defaultParticles: 'none' | 'petals' | 'sparkles' | 'leaves';
  assets: ThemeAssets;
}
