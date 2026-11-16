import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

/**
 * Penyimpanan permanen berbasis SQLite bawaan Node (node:sqlite, Node >= 22.5).
 * Setiap koleksi adalah satu tabel `id + data(JSON)`; kolom yang sering
 * dicari diberi indeks ekspresi json_extract supaya query tetap cepat.
 */
const DB_FILE = resolve(process.env.DB_FILE || 'data/undangin.db');
mkdirSync(dirname(DB_FILE), { recursive: true });

export const sqlite = new DatabaseSync(DB_FILE);
sqlite.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

export class Collection<T extends object> {
  constructor(
    private readonly table: string,
    private readonly keyField: keyof T & string,
    indexes: string[] = []
  ) {
    sqlite.exec(`CREATE TABLE IF NOT EXISTS ${table} (id TEXT PRIMARY KEY, data TEXT NOT NULL)`);
    for (const field of indexes) {
      sqlite.exec(
        `CREATE INDEX IF NOT EXISTS idx_${table}_${field} ON ${table} (json_extract(data, '$.${field}'))`
      );
    }
  }

  private parse(rows: unknown[]): T[] {
    return rows.map((r) => JSON.parse((r as { data: string }).data) as T);
  }

  all(): T[] {
    return this.parse(sqlite.prepare(`SELECT data FROM ${this.table} ORDER BY rowid DESC`).all());
  }

  /** Semua dokumen dengan field = value (field harus nama properti tingkat atas). */
  where(field: string, value: string | number): T[] {
    return this.parse(
      sqlite
        .prepare(`SELECT data FROM ${this.table} WHERE json_extract(data, '$.${field}') = ? ORDER BY rowid DESC`)
        .all(value)
    );
  }

  findOne(field: string, value: string | number): T | undefined {
    return this.where(field, value)[0];
  }

  get(id: string): T | undefined {
    const row = sqlite.prepare(`SELECT data FROM ${this.table} WHERE id = ?`).get(id) as
      | { data: string }
      | undefined;
    return row ? (JSON.parse(row.data) as T) : undefined;
  }

  /** Sisipkan atau ganti dokumen berdasarkan field kunci. */
  put(doc: T): T {
    const id = String(doc[this.keyField]);
    sqlite
      .prepare(`INSERT INTO ${this.table} (id, data) VALUES (?, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data`)
      .run(id, JSON.stringify(doc));
    return doc;
  }

  delete(id: string): boolean {
    return Number(sqlite.prepare(`DELETE FROM ${this.table} WHERE id = ?`).run(id).changes) > 0;
  }

  deleteWhere(field: string, value: string): number {
    return Number(
      sqlite.prepare(`DELETE FROM ${this.table} WHERE json_extract(data, '$.${field}') = ?`).run(value).changes
    );
  }

  count(): number {
    return Number((sqlite.prepare(`SELECT COUNT(*) AS n FROM ${this.table}`).get() as { n: number }).n);
  }
}

/** Jalankan beberapa perubahan sekaligus (semua atau tidak sama sekali). */
export function transaction<R>(fn: () => R): R {
  sqlite.exec('BEGIN');
  try {
    const result = fn();
    sqlite.exec('COMMIT');
    return result;
  } catch (err) {
    sqlite.exec('ROLLBACK');
    throw err;
  }
}
