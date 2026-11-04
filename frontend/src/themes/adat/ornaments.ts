import { MotifKey } from './createAdatTheme';

/**
 * Bingkai ornamen penuh sampul (viewBox 0 0 300 520, rasio 9:16).
 * Satu per keluarga motif: bingkai adalah ciri "undangan berukir" yang membuat
 * kartu terbaca sebagai undangan adat, bukan sekadar kartu berwarna.
 */
export const BORDERS: Record<MotifKey, string> = {
  tenun: `<svg viewBox="0 0 300 520" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
<rect x="10" y="10" width="280" height="500" stroke="currentColor" stroke-width="1.4" stroke-opacity="0.65"/>
<rect x="18" y="18" width="264" height="484" stroke="currentColor" stroke-width="0.7" stroke-opacity="0.4"/>
<g fill="currentColor" fill-opacity="0.5">
<path d="M10 70l8-8 8 8-8 8zM10 110l8-8 8 8-8 8zM10 150l8-8 8 8-8 8zM10 370l8-8 8 8-8 8zM10 410l8-8 8 8-8 8zM10 450l8-8 8 8-8 8z"/>
<path d="M274 70l8-8 8 8-8 8zM274 110l8-8 8 8-8 8zM274 150l8-8 8 8-8 8zM274 370l8-8 8 8-8 8zM274 410l8-8 8 8-8 8zM274 450l8-8 8 8-8 8z"/>
</g>
<g stroke="currentColor" stroke-width="1" stroke-opacity="0.5">
<path d="M100 10v16M130 10v16M170 10v16M200 10v16M100 494v16M130 494v16M170 494v16M200 494v16"/>
</g>
</svg>`,
  ukir: `<svg viewBox="0 0 300 520" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
<path d="M12 60C12 32 32 12 60 12h180c28 0 48 20 48 48v400c0 28-20 48-48 48H60c-28 0-48-20-48-48z" stroke="currentColor" stroke-width="1.4" stroke-opacity="0.6"/>
<path d="M22 62c0-22 18-40 40-40h176c22 0 40 18 40 40v396c0 22-18 40-40 40H62c-22 0-40-18-40-40z" stroke="currentColor" stroke-width="0.7" stroke-opacity="0.35"/>
<g fill="currentColor" fill-opacity="0.25" stroke="currentColor" stroke-width="0.8" stroke-opacity="0.5">
<path d="M150 12c10 10 10 22 0 32-10-10-10-22 0-32zM150 476c10 10 10 22 0 32-10-10-10-22 0-32z"/>
<path d="M12 244c10 10 22 10 32 0-10-10-22-10-32 0zM256 244c10 10 22 10 32 0-10-10-22-10-32 0z"/>
</g>
</svg>`,
  sulur: `<svg viewBox="0 0 300 520" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
<rect x="14" y="14" width="272" height="492" rx="26" stroke="currentColor" stroke-width="1.2" stroke-opacity="0.55"/>
<g stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-opacity="0.5" fill="none">
<path d="M14 120c22-14 22-46 0-60M14 260c22-14 22-46 0-60M14 400c22-14 22-46 0-60"/>
<path d="M286 120c-22-14-22-46 0-60M286 260c-22-14-22-46 0-60M286 400c-22-14-22-46 0-60"/>
</g>
<g fill="currentColor" fill-opacity="0.28">
<circle cx="26" cy="90" r="4"/><circle cx="26" cy="230" r="4"/><circle cx="26" cy="370" r="4"/>
<circle cx="274" cy="90" r="4"/><circle cx="274" cy="230" r="4"/><circle cx="274" cy="370" r="4"/>
</g>
</svg>`,
  geometris: `<svg viewBox="0 0 300 520" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
<rect x="12" y="12" width="276" height="496" stroke="currentColor" stroke-width="1.6" stroke-opacity="0.6"/>
<rect x="24" y="24" width="252" height="472" stroke="currentColor" stroke-width="0.8" stroke-opacity="0.35" stroke-dasharray="6 5"/>
<g fill="currentColor" fill-opacity="0.45">
<rect x="12" y="12" width="14" height="14"/><rect x="274" y="12" width="14" height="14"/>
<rect x="12" y="494" width="14" height="14"/><rect x="274" y="494" width="14" height="14"/>
</g>
<g stroke="currentColor" stroke-width="1" stroke-opacity="0.45">
<path d="M120 12v14M150 12v14M180 12v14M120 494v14M150 494v14M180 494v14"/>
</g>
</svg>`,
  tanduk: `<svg viewBox="0 0 300 520" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
<rect x="12" y="12" width="276" height="496" stroke="currentColor" stroke-width="1.5" stroke-opacity="0.6"/>
<rect x="22" y="22" width="256" height="476" stroke="currentColor" stroke-width="0.7" stroke-opacity="0.35"/>
<g stroke="currentColor" stroke-width="1.3" stroke-linecap="round" fill="currentColor" fill-opacity="0.12">
<path d="M150 12c-12-7-26-7-34 2 8 4 16 6 22 4M150 12c12-7 26-7 34 2-8 4-16 6-22 4"/>
<path d="M150 508c-12 7-26 7-34-2 8-4 16-6 22-4M150 508c12 7 26 7 34-2-8-4-16-6-22-4"/>
</g>
<g fill="currentColor" fill-opacity="0.4">
<path d="M12 150h12v12H12zM12 220h12v12H12zM12 290h12v12H12zM12 360h12v12H12z"/>
<path d="M276 150h12v12h-12zM276 220h12v12h-12zM276 290h12v12h-12zM276 360h12v12h-12z"/>
</g>
</svg>`,
  bintang: `<svg viewBox="0 0 300 520" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
<rect x="14" y="14" width="272" height="492" rx="10" stroke="currentColor" stroke-width="1.4" stroke-opacity="0.6"/>
<rect x="24" y="24" width="252" height="472" rx="6" stroke="currentColor" stroke-width="0.7" stroke-opacity="0.32"/>
<g fill="currentColor" fill-opacity="0.35">
<path d="M150 6l4 10 10 4-10 4-4 10-4-10-10-4 10-4zM150 486l4 10 10 4-10 4-4 10-4-10-10-4 10-4z"/>
<path d="M8 250l4 10 10 4-10 4-4 10-4-10-10-4 10-4zM282 250l4 10 10 4-10 4-4 10-4-10-10-4 10-4z"/>
</g>
</svg>`,
};

/**
 * Siluet rumah adat / landmark daerah (viewBox 0 0 200 120, digambar dari alas).
 *
 * ponytail: siluet ini sederhana, bukan rekonstruksi arsitektural akurat.
 * Naikkan ke ilustrasi detail saat ada aset dari ilustrator; cukup ganti nilainya.
 *
 * CATATAN BUDAYA: bentuk bangunan bersifat ikonik-umum (atap, tiang, gerbang),
 * tanpa ragam hias sakral. Tinjau dengan narasumber daerah untuk produksi.
 */
export type LandmarkKey =
  | 'rumah-gadang'
  | 'rumah-bolon'
  | 'joglo'
  | 'tongkonan'
  | 'honai'
  | 'candi-bentar'
  | 'rumah-panggung'
  | 'masjid-kubah'
  | 'lumbung'
  | 'perahu';

export const LANDMARKS: Record<LandmarkKey, string> = {
  // Atap gonjong runcing berlapis khas Minangkabau.
  'rumah-gadang': `<svg viewBox="0 0 200 120" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M18 62C34 38 44 20 48 8c6 16 16 30 30 38M182 62c-16-24-26-42-30-54-6 16-16 30-30 38M74 56c10-16 18-30 26-44 8 14 16 28 26 44" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" fill="currentColor" fill-opacity="0.12"/>
<path d="M22 62h156v8H22z" fill="currentColor" fill-opacity="0.35"/>
<path d="M34 70v34M62 70v34M100 70v34M138 70v34M166 70v34" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>
<path d="M18 104h164" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>
</svg>`,
  // Atap pelana melengkung tinggi dengan ujung menjulang.
  'rumah-bolon': `<svg viewBox="0 0 200 120" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M24 58C24 36 56 14 100 14s76 22 76 44" stroke="currentColor" stroke-width="2.4" fill="currentColor" fill-opacity="0.12"/>
<path d="M14 58h172M24 20l-10-8M176 20l10-8" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
<path d="M34 58v24h132V58" stroke="currentColor" stroke-width="2" fill="currentColor" fill-opacity="0.08"/>
<path d="M44 82v22M78 82v22M122 82v22M156 82v22M20 104h160" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/>
</svg>`,
  // Atap tajug bertingkat dengan soko guru.
  joglo: `<svg viewBox="0 0 200 120" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M70 20h60l22 22H48z" stroke="currentColor" stroke-width="2.2" fill="currentColor" fill-opacity="0.16"/>
<path d="M48 42h104l28 26H20z" stroke="currentColor" stroke-width="2.2" fill="currentColor" fill-opacity="0.1"/>
<path d="M100 20V8" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
<path d="M42 68v36M74 68v36M126 68v36M158 68v36" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>
<path d="M24 104h152" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>
</svg>`,
  // Atap perahu menjorok jauh ke depan dan belakang.
  tongkonan: `<svg viewBox="0 0 200 120" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M8 46C40 46 56 28 62 10c10 18 22 28 38 28s28-10 38-28c6 18 22 36 54 36" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" fill="currentColor" fill-opacity="0.12"/>
<path d="M44 46h112v12H44z" fill="currentColor" fill-opacity="0.3"/>
<path d="M52 58v26h96V58" stroke="currentColor" stroke-width="2" fill="currentColor" fill-opacity="0.07"/>
<path d="M62 84v20M100 84v20M138 84v20M40 104h120" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/>
</svg>`,
  // Kubah jerami bundar.
  honai: `<svg viewBox="0 0 200 120" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M46 66c0-30 24-52 54-52s54 22 54 52" stroke="currentColor" stroke-width="2.4" fill="currentColor" fill-opacity="0.14"/>
<path d="M68 66c0-22 14-38 32-38s32 16 32 38" stroke="currentColor" stroke-width="1.2" stroke-opacity="0.5"/>
<path d="M100 14V6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
<path d="M46 66h108v38H46z" stroke="currentColor" stroke-width="2.2" fill="currentColor" fill-opacity="0.06"/>
<path d="M90 104V82h20v22" stroke="currentColor" stroke-width="2"/>
<path d="M28 104h144" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>
</svg>`,
  // Gerbang terbelah dua.
  'candi-bentar': `<svg viewBox="0 0 200 120" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M30 104V34l22-22 20 22v70z" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" fill="currentColor" fill-opacity="0.12"/>
<path d="M170 104V34l-22-22-20 22v70z" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" fill="currentColor" fill-opacity="0.12"/>
<path d="M30 56h42M30 76h42M128 56h42M128 76h42" stroke="currentColor" stroke-width="1.2" stroke-opacity="0.55"/>
<path d="M52 12V4M148 12V4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
<path d="M16 104h168" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>
</svg>`,
  // Rumah bertiang dengan tangga depan.
  'rumah-panggung': `<svg viewBox="0 0 200 120" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M26 48 100 12l74 36z" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round" fill="currentColor" fill-opacity="0.14"/>
<path d="M40 48h120v30H40z" stroke="currentColor" stroke-width="2.1" fill="currentColor" fill-opacity="0.07"/>
<path d="M92 78V60h16v18" stroke="currentColor" stroke-width="1.8"/>
<path d="M50 78v26M80 78v26M120 78v26M150 78v26" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/>
<path d="M86 104l8-16M114 104l-8-16M90 96h20" stroke="currentColor" stroke-width="1.6"/>
<path d="M24 104h152" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>
</svg>`,
  // Kubah dan menara.
  'masjid-kubah': `<svg viewBox="0 0 200 120" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M74 54c0-18 12-30 26-30s26 12 26 30" stroke="currentColor" stroke-width="2.3" fill="currentColor" fill-opacity="0.14"/>
<path d="M100 24v-8M100 16c4 0 6-3 6-6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
<path d="M60 54h80v50H60z" stroke="currentColor" stroke-width="2.1" fill="currentColor" fill-opacity="0.06"/>
<path d="M90 104V78c0-6 4-10 10-10s10 4 10 10v26" stroke="currentColor" stroke-width="1.9"/>
<path d="M38 104V44c0-6 4-10 8-10s8 4 8 10v60M146 104V44c0-6 4-10 8-10s8 4 8 10v60" stroke="currentColor" stroke-width="2" fill="currentColor" fill-opacity="0.05"/>
<path d="M24 104h152" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>
</svg>`,
  // Lumbung beratap tinggi melengkung.
  lumbung: `<svg viewBox="0 0 200 120" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M48 70C48 40 72 10 100 10s52 30 52 60" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" fill="currentColor" fill-opacity="0.14"/>
<path d="M62 70h76v16H62z" stroke="currentColor" stroke-width="2" fill="currentColor" fill-opacity="0.08"/>
<path d="M72 86v18M128 86v18M40 104h120" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/>
<path d="M66 50h68" stroke="currentColor" stroke-width="1.2" stroke-opacity="0.5"/>
</svg>`,
  // Perahu bercadik di garis air.
  perahu: `<svg viewBox="0 0 200 120" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M34 76h132l-16 20H50z" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round" fill="currentColor" fill-opacity="0.14"/>
<path d="M100 76V18l44 46z" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" fill="currentColor" fill-opacity="0.1"/>
<path d="M100 18v-8M34 76l-18 8M166 76l18 8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
<path d="M16 104c12-6 24-6 36 0s24 6 36 0 24-6 36 0 24 6 36 0" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-opacity="0.6"/>
</svg>`,
};
