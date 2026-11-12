/**
 * Menyalin katalog template frontend (frontend/src/data/templates.ts) menjadi
 * data awal backend (src/data/templates.seed.json) agar ID, slug, paket, dan
 * status kedua sisi selalu sama. Jalankan ulang setiap katalog frontend berubah:
 *   npm run sync:templates
 */
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { mockTemplates } from '../../frontend/src/data/templates';

const out = fileURLToPath(new URL('../src/data/templates.seed.json', import.meta.url));
const seed = mockTemplates.map((t) => ({
  ...t,
  deskripsi: t.deskripsi ?? '',
  themeSlug: t.themeSlug ?? t.slug,
}));
writeFileSync(out, JSON.stringify(seed, null, 2) + '\n');
console.log(`${seed.length} template ditulis ke ${out}`);
