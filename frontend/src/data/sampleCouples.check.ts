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
