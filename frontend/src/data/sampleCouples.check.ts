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
