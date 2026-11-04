/**
 * Self-check: setiap tema adat wajib punya nama mempelai contoh sendiri,
 * supaya katalog tidak jatuh balik ke "Laras & Bima" untuk daerah baru.
 *
 * Jalankan: ./node_modules/.bin/tsx src/data/sampleCouples.check.ts
 */
import { ADAT_INPUTS } from '../themes/adat';
import { getSampleCouple, MISSING_ADAT_COUPLES } from './sampleCouples';

if (MISSING_ADAT_COUPLES.length > 0) {
  throw new Error(
    `Tema adat tanpa nama mempelai contoh: ${MISSING_ADAT_COUPLES.join(', ')}`
  );
}

const pairs = ADAT_INPUTS.map(a => {
  const c = getSampleCouple(a.slug);
  if (c.wanita === 'Laras' || c.pria === 'Bima') {
    throw new Error(`${a.slug} masih memakai pasangan default`);
  }
  return `${c.wanita} & ${c.pria}`;
});

if (new Set(pairs).size !== pairs.length) {
  throw new Error('Ada nama mempelai contoh yang duplikat antar adat');
}

console.log(`OK: ${pairs.length} tema adat punya pasangan contoh unik`);

/* Setiap tema wajib menyatakan arketipe komposisi, dan semua arketipe harus terpakai
   agar katalog tidak kembali jadi satu template berbeda warna. */
import { AVAILABLE_THEME_LIST } from '../themes';

const LAYOUTS = ['medallion', 'banner', 'pillar', 'frame', 'horizon'] as const;
const used = new Map<string, number>();
for (const t of AVAILABLE_THEME_LIST) {
  if (!t.coverLayout) throw new Error(`${t.slug} belum punya coverLayout`);
  used.set(t.coverLayout, (used.get(t.coverLayout) || 0) + 1);
}
const unused = LAYOUTS.filter(l => !used.has(l));
if (unused.length > 0) {
  throw new Error(`Arketipe komposisi tidak terpakai: ${unused.join(', ')}`);
}

console.log(
  `OK: ${AVAILABLE_THEME_LIST.length} tema memakai ${used.size} arketipe — ` +
    LAYOUTS.map(l => `${l}:${used.get(l)}`).join(' ')
);

/* Tema adat wajib membawa bingkai ornamen penuh dan siluet rumah adat: itu yang
   membuat kartu terbaca sebagai undangan adat, bukan kartu berwarna. */
const tanpaOrnamen = ADAT_INPUTS.map(a => a.slug).filter(slug => {
  const t = AVAILABLE_THEME_LIST.find(x => x.slug === slug);
  return !t?.assets.borderSvg || !t?.assets.landmarkSvg;
});
if (tanpaOrnamen.length > 0) {
  throw new Error(`Tema adat tanpa bingkai/siluet: ${tanpaOrnamen.join(', ')}`);
}

const landmarks = new Set(ADAT_INPUTS.map(a => a.landmark));
console.log(
  `OK: ${ADAT_INPUTS.length} tema adat punya bingkai + siluet (${landmarks.size} jenis rumah adat)`
);

/* Sampul undangan (bukan hanya kartu katalog) harus memakai ornamen tema. */
import { readFileSync } from 'node:fs';

const COVERS = [
  'src/engine/covers/ClassicCover.tsx',
  'src/engine/covers/Gate3DCover.tsx',
  'src/engine/covers/Parallax3DCover.tsx',
  'src/engine/covers/Envelope3DCover.tsx',
];
const tanpaOrnamenCover = COVERS.filter(f => {
  const src = readFileSync(f, 'utf8');
  return !src.includes('ThemeBorder') || !src.includes('ThemeLandmark');
});
if (tanpaOrnamenCover.length > 0) {
  throw new Error(`Sampul tanpa ornamen tema: ${tanpaOrnamenCover.join(', ')}`);
}

console.log(`OK: ${COVERS.length} varian sampul memakai bingkai + siluet tema`);
