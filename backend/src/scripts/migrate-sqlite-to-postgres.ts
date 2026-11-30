/**
 * Salin semua data dari database SQLite lokal (DB_FILE) ke PostgreSQL/Supabase (DATABASE_URL).
 *
 *   npm run db:migrate              → salin, lewati dokumen yang id-nya sudah ada di tujuan
 *   npm run db:migrate -- --timpa   → salin dan timpa dokumen yang sudah ada
 *
 * Urutan sisip dipertahankan (rowid naik), jadi daftar "terbaru lebih dulu" tetap sama.
 */
import 'dotenv/config';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { closeDb, initDb, transaction } from '../db.js';
import { db } from '../store.js';

const overwrite = process.argv.includes('--timpa');
const file = resolve(process.env.DB_FILE || 'data/undangin.db');

if (!(process.env.DATABASE_URL || '').trim()) {
  console.error('DATABASE_URL belum diisi di backend/.env (connection string Supabase).');
  process.exit(1);
}
if (!existsSync(file)) {
  console.error(`File SQLite tidak ditemukan: ${file}`);
  process.exit(1);
}

const { DatabaseSync } = await import('node:sqlite');
const source = new DatabaseSync(file, { readOnly: true });

await initDb(); // membuat tabel & indeks di Postgres bila belum ada

const tableExists = (name: string) =>
  Boolean(source.prepare(`SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ?`).get(name));

let total = 0;
for (const collection of Object.values(db)) {
  const table = collection.table;
  if (!tableExists(table)) {
    console.log(`- ${table}: tidak ada di SQLite, dilewati`);
    continue;
  }
  // File SQLite bisa masih format lama (id + data JSON) atau sudah format kolom.
  const columns = (source.prepare(`SELECT name FROM pragma_table_info(?)`).all(table) as { name: string }[]).map((c) => c.name);
  const rows = source.prepare(`SELECT * FROM ${table} ORDER BY rowid ASC`).all() as Record<string, unknown>[];
  const toDoc = (row: Record<string, unknown>) =>
    columns.length === 2 && columns.includes('data') && typeof row.data === 'string'
      ? JSON.parse(row.data)
      : collection.fromRow(row);
  let copied = 0;
  await transaction(async () => {
    for (const row of rows) {
      const doc = toDoc(row);
      const id = String(doc[collection.keyField]);
      if (!overwrite && (await collection.get(id))) continue;
      await collection.put(doc as never);
      copied++;
    }
  });
  total += copied;
  console.log(`- ${table}: ${copied} dari ${rows.length} dokumen disalin`);
}

source.close();
await closeDb();
console.log(`Selesai. ${total} dokumen dipindahkan ke PostgreSQL.`);
