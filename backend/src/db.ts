import { AsyncLocalStorage } from 'node:async_hooks';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import type { Pool, PoolClient } from 'pg';

/**
 * Penyimpanan permanen. Setiap koleksi adalah satu tabel relasional biasa:
 * satu properti tingkat atas = satu kolom bertipe (teks, angka, boolean, tanggal).
 * Hanya isi yang memang bersarang (mis. konfigurasi undangan, daftar fitur) yang
 * disimpan sebagai kolom JSON.
 *
 *  - DATABASE_URL diisi (mis. Supabase) → PostgreSQL.
 *  - DATABASE_URL kosong → SQLite bawaan Node (node:sqlite) di file DB_FILE,
 *    praktis untuk pengembangan lokal tanpa server database.
 *
 * Tabel format lama (`id + data` JSON) otomatis dipindahkan ke format kolom saat
 * server menyala; tabel lama disimpan sebagai `<nama>_lama` sebagai cadangan.
 */

type Row = Record<string, unknown>;
type DriverKind = 'postgres' | 'sqlite';

export type ColumnType = 'text' | 'int' | 'real' | 'bool' | 'json' | 'date' | 'timestamp';

export interface ColumnSpec {
  type: ColumnType;
  /** Nama kolom di database. Bawaan: nama properti dalam snake_case. */
  column?: string;
  notNull?: boolean;
  unique?: boolean;
  /** Buat indeks (untuk kolom yang sering dicari). */
  index?: boolean;
  /** Foreign key, mis. `users(id) ON DELETE CASCADE`. */
  references?: string;
}

export interface CollectionSchema<T> {
  /** Properti yang menjadi primary key. */
  key: keyof T & string;
  /** Setiap properti tipe T wajib punya kolom, supaya tidak ada data yang hilang diam-diam. */
  columns: { [K in keyof T]-?: ColumnSpec };
}

interface Driver {
  readonly kind: DriverKind;
  /** SQL ditulis dengan placeholder `?`; driver Postgres menggantinya menjadi $1, $2, … */
  query(sql: string, params?: unknown[]): Promise<Row[]>;
  run(sql: string, params?: unknown[]): Promise<number>;
  transaction<R>(fn: () => Promise<R>): Promise<R>;
  /** Nama kolom tabel yang sudah ada (kosong bila tabel belum ada). */
  columnsOf(table: string): Promise<string[]>;
  /** Ganti nama tabel format lama menjadi `<table>_lama` beserta indeksnya. */
  retireTable(table: string): Promise<string>;
  close(): Promise<void>;
}

// ---------------------------------------------------------------------------
// PostgreSQL (Supabase)
// ---------------------------------------------------------------------------

async function createPostgresDriver(url: string): Promise<Driver> {
  const { default: pg } = await import('pg');
  const host = (() => {
    try {
      return new URL(url).hostname;
    } catch {
      return '';
    }
  })();
  const local = ['localhost', '127.0.0.1', '::1'].includes(host);
  const sslMode = (process.env.DATABASE_SSL || '').trim().toLowerCase();
  // Supabase mewajibkan TLS. Sertifikatnya tidak ditandatangani CA publik bawaan Node,
  // jadi koneksi dienkripsi tanpa verifikasi rantai kecuali DATABASE_SSL=verify.
  const ssl =
    sslMode === 'disable' || (local && sslMode === '')
      ? false
      : { rejectUnauthorized: sslMode === 'verify' };

  // Aplikasi memakai string ISO untuk tanggal: DATE dibiarkan "YYYY-MM-DD",
  // TIMESTAMPTZ dikembalikan sebagai "YYYY-MM-DDTHH:mm:ss.sssZ".
  const parseTimestamp = pg.types.getTypeParser(pg.types.builtins.TIMESTAMPTZ);
  const types = {
    getTypeParser: ((oid: number, format?: 'text' | 'binary') => {
      if (oid === pg.types.builtins.DATE) return (v: string) => v;
      if (oid === pg.types.builtins.TIMESTAMPTZ) return (v: string) => (parseTimestamp(v) as Date).toISOString();
      return pg.types.getTypeParser(oid, format as 'text');
    }) as typeof pg.types.getTypeParser,
  };

  const pool: Pool = new pg.Pool({
    connectionString: url,
    ssl,
    max: Number(process.env.DB_POOL_MAX) || 10,
    types,
  });
  pool.on('error', (err) => console.error('[db] Koneksi PostgreSQL terputus:', err.message));

  const txClient = new AsyncLocalStorage<PoolClient>();
  const toPg = (sql: string) => {
    let i = 0;
    return sql.replace(/\?/g, () => `$${++i}`);
  };
  const exec = (sql: string, params: unknown[] = []) => (txClient.getStore() ?? pool).query(toPg(sql), params);

  const columnsOf = async (table: string) => {
    const { rows } = await exec(
      `SELECT column_name FROM information_schema.columns WHERE table_schema = current_schema() AND table_name = ?`,
      [table]
    );
    return rows.map((r) => String(r.column_name));
  };

  return {
    kind: 'postgres',
    async query(sql, params) {
      return (await exec(sql, params)).rows as Row[];
    },
    async run(sql, params) {
      return (await exec(sql, params)).rowCount ?? 0;
    },
    columnsOf,
    async retireTable(table) {
      const legacy = `${table}_lama`;
      if ((await columnsOf(legacy)).length) {
        throw new Error(`Tabel ${legacy} sudah ada. Hapus atau ganti namanya dulu sebelum memindahkan ${table}.`);
      }
      await exec(`ALTER TABLE ${table} RENAME TO ${legacy}`);
      // Nama indeks & sequence berlaku untuk seluruh skema: ganti juga agar tabel baru bisa memakainya.
      const { rows } = await exec(`SELECT indexname FROM pg_indexes WHERE schemaname = current_schema() AND tablename = ?`, [legacy]);
      for (const r of rows) await exec(`ALTER INDEX "${r.indexname}" RENAME TO "${r.indexname}_lama"`);
      await exec(`ALTER SEQUENCE IF EXISTS ${table}_seq_seq RENAME TO ${legacy}_seq_seq`);
      return legacy;
    },
    async transaction(fn) {
      if (txClient.getStore()) return fn();
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const result = await txClient.run(client, fn);
        await client.query('COMMIT');
        return result;
      } catch (err) {
        await client.query('ROLLBACK').catch(() => undefined);
        throw err;
      } finally {
        client.release();
      }
    },
    close: () => pool.end(),
  };
}

// ---------------------------------------------------------------------------
// SQLite (pengembangan lokal)
// ---------------------------------------------------------------------------

async function createSqliteDriver(file: string): Promise<Driver> {
  const { DatabaseSync } = await import('node:sqlite');
  mkdirSync(dirname(file), { recursive: true });
  const sqlite = new DatabaseSync(file);
  sqlite.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

  // SQLite sinkron: transaksi tidak bisa bersarang dengan query lain di tengah await,
  // jadi semua transaksi diantrikan satu per satu.
  let queue: Promise<unknown> = Promise.resolve();
  const inTx = new AsyncLocalStorage<boolean>();
  const all = (sql: string, params: unknown[] = []) => sqlite.prepare(sql).all(...(params as never[])) as Row[];
  const columnsOf = async (table: string) => all(`SELECT name FROM pragma_table_info(?)`, [table]).map((r) => String(r.name));

  return {
    kind: 'sqlite',
    async query(sql, params) {
      return all(sql, params);
    },
    async run(sql, params = []) {
      return Number(sqlite.prepare(sql).run(...(params as never[])).changes);
    },
    columnsOf,
    async retireTable(table) {
      const legacy = `${table}_lama`;
      if ((await columnsOf(legacy)).length) {
        throw new Error(`Tabel ${legacy} sudah ada. Hapus atau ganti namanya dulu sebelum memindahkan ${table}.`);
      }
      sqlite.exec(`ALTER TABLE ${table} RENAME TO ${legacy}`);
      for (const r of all(`SELECT name FROM sqlite_master WHERE type = 'index' AND tbl_name = ? AND sql IS NOT NULL`, [legacy])) {
        sqlite.exec(`DROP INDEX "${r.name}"`);
      }
      return legacy;
    },
    async transaction(fn) {
      if (inTx.getStore()) return fn();
      const task = queue.then(async () => {
        sqlite.exec('BEGIN');
        try {
          const result = await inTx.run(true, fn);
          sqlite.exec('COMMIT');
          return result;
        } catch (err) {
          sqlite.exec('ROLLBACK');
          throw err;
        }
      });
      queue = task.catch(() => undefined);
      return task;
    },
    close: async () => sqlite.close(),
  };
}

// ---------------------------------------------------------------------------
// Inisialisasi
// ---------------------------------------------------------------------------

let driver: Driver | undefined;
const registered: { ensure(): Promise<void> }[] = [];

function current(): Driver {
  if (!driver) throw new Error('Database belum diinisialisasi. Panggil initDb() saat server menyala.');
  return driver;
}

/** Hubungkan ke database dan buat tabel semua koleksi yang terdaftar (urutan pendaftaran = urutan foreign key). */
export async function initDb(): Promise<DriverKind> {
  if (driver) return driver.kind;
  const url = (process.env.DATABASE_URL || '').trim();
  driver = url
    ? await createPostgresDriver(url)
    : await createSqliteDriver(resolve(process.env.DB_FILE || 'data/undangin.db'));
  for (const c of registered) await c.ensure();
  return driver.kind;
}

export async function closeDb(): Promise<void> {
  await driver?.close();
  driver = undefined;
}

const SAFE_NAME = /^[a-zA-Z_][a-zA-Z0-9_]*$/;
const safe = (name: string) => {
  if (!SAFE_NAME.test(name)) throw new Error(`Nama kolom/tabel tidak valid: ${name}`);
  return name;
};
const snake = (name: string) => name.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);

const SQL_TYPES: Record<DriverKind, Record<ColumnType, string>> = {
  postgres: {
    text: 'TEXT',
    int: 'INTEGER',
    real: 'DOUBLE PRECISION',
    bool: 'BOOLEAN',
    json: 'JSONB',
    date: 'DATE',
    timestamp: 'TIMESTAMPTZ',
  },
  sqlite: {
    text: 'TEXT',
    int: 'INTEGER',
    real: 'REAL',
    bool: 'INTEGER',
    json: 'TEXT',
    date: 'TEXT',
    timestamp: 'TEXT',
  },
};

interface Column extends ColumnSpec {
  prop: string;
  name: string;
}

/** Ubah nilai properti menjadi nilai kolom; nilai yang tidak sesuai tipe menjadi NULL. */
function encode(col: Column, value: unknown, kind: DriverKind): unknown {
  if (value === undefined || value === null) return null;
  switch (col.type) {
    case 'text':
      return typeof value === 'string' ? value : String(value);
    case 'int': {
      const n = Number(value);
      return Number.isFinite(n) ? Math.trunc(n) : null;
    }
    case 'real': {
      const n = Number(value);
      return Number.isFinite(n) ? n : null;
    }
    case 'bool':
      return kind === 'sqlite' ? (value ? 1 : 0) : Boolean(value);
    case 'json':
      return JSON.stringify(value);
    case 'date': {
      const s = String(value);
      return /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : null;
    }
    case 'timestamp': {
      const d = new Date(String(value));
      return Number.isNaN(d.getTime()) ? null : d.toISOString();
    }
  }
}

function decode(col: Column, value: unknown): unknown {
  switch (col.type) {
    case 'bool':
      return value === true || value === 1 || value === '1';
    case 'json':
      return typeof value === 'string' ? JSON.parse(value) : value;
    case 'int':
    case 'real':
      return Number(value);
    default:
      return value;
  }
}

export class Collection<T extends object> {
  readonly keyField: keyof T & string;
  private readonly columns: Column[];
  private readonly byProp = new Map<string, Column>();
  private readonly key: Column;
  private readonly warned = new Set<string>();

  constructor(
    readonly table: string,
    schema: CollectionSchema<T>
  ) {
    safe(table);
    this.keyField = schema.key;
    this.columns = Object.entries(schema.columns as Record<string, ColumnSpec>).map(([prop, spec]) => ({
      ...spec,
      prop,
      name: safe(spec.column ?? snake(prop)),
    }));
    for (const c of this.columns) this.byProp.set(c.prop, c);
    const key = this.byProp.get(schema.key);
    if (!key) throw new Error(`Kolom kunci ${schema.key} tidak ada di skema ${table}`);
    this.key = key;
    registered.push(this);
  }

  private column(prop: string): Column {
    const col = this.byProp.get(prop);
    if (!col) throw new Error(`Properti ${prop} tidak punya kolom di tabel ${this.table}`);
    return col;
  }

  /** Dipanggil initDb(): buat tabel & indeks, dan pindahkan tabel format lama bila ada. */
  async ensure(): Promise<void> {
    const d = current();
    const existing = await d.columnsOf(this.table);
    const isLegacy = existing.includes('data') && !this.columns.some((c) => c.name === 'data');
    const legacy = isLegacy ? await d.retireTable(this.table) : undefined;
    // Tabel sudah format kolom tetapi skemanya bertambah: tambahkan kolom yang belum ada.
    if (!isLegacy && existing.length) {
      for (const c of this.columns.filter((c) => !existing.includes(c.name))) {
        await d.run(`ALTER TABLE ${this.table} ADD COLUMN ${c.name} ${SQL_TYPES[d.kind][c.type]}`);
      }
    }

    const defs = this.columns.map((c) => {
      const parts = [c.name, SQL_TYPES[d.kind][c.type]];
      if (c === this.key) parts.push('PRIMARY KEY');
      else {
        if (c.notNull) parts.push('NOT NULL');
        if (c.unique) parts.push('UNIQUE');
      }
      if (c.references) parts.push(`REFERENCES ${c.references}`);
      return parts.join(' ');
    });
    // Postgres: kolom seq menjaga urutan sisip (SQLite memakai rowid).
    if (d.kind === 'postgres') defs.push('seq BIGSERIAL');
    await d.run(`CREATE TABLE IF NOT EXISTS ${this.table} (\n  ${defs.join(',\n  ')}\n)`);
    if (d.kind === 'postgres') {
      // Supabase membuka skema public lewat Data API (anon key). Aktifkan RLS tanpa
      // policy agar tabel hanya bisa diakses server ini (pemilik tabel melewati RLS).
      await d.run(`ALTER TABLE ${this.table} ENABLE ROW LEVEL SECURITY`);
      await d.run(`CREATE INDEX IF NOT EXISTS idx_${this.table}_seq ON ${this.table} (seq)`);
    }
    for (const c of this.columns) {
      if ((c.index || c.references) && !c.unique && c !== this.key) {
        await d.run(`CREATE INDEX IF NOT EXISTS idx_${this.table}_${c.name} ON ${this.table} (${c.name})`);
      }
    }

    if (legacy) await this.importLegacy(legacy);
  }

  /** Salin dokumen dari tabel format lama (`id + data` JSON) ke tabel kolom. */
  private async importLegacy(legacy: string): Promise<void> {
    const d = current();
    const rows = await d.query(`SELECT data FROM ${legacy} ORDER BY ${d.kind === 'postgres' ? 'seq' : 'rowid'} ASC`);
    let copied = 0;
    for (const row of rows) {
      const doc = (typeof row.data === 'string' ? JSON.parse(row.data) : row.data) as T;
      try {
        await this.put(doc);
        copied++;
      } catch (err) {
        console.warn(`[db] ${this.table}: dokumen ${String(doc[this.keyField])} dilewati —`, (err as Error).message);
      }
    }
    console.log(`[db] ${this.table}: ${copied} dari ${rows.length} baris dipindahkan ke format kolom (cadangan: ${legacy})`);
  }

  /** Ubah satu baris database menjadi dokumen. Kolom NULL tidak dimunculkan sebagai properti. */
  fromRow(row: Row): T {
    const doc: Record<string, unknown> = {};
    for (const c of this.columns) {
      const v = row[c.name];
      if (v !== null && v !== undefined) doc[c.prop] = decode(c, v);
    }
    return doc as T;
  }

  private async select(where = '', params: unknown[] = []): Promise<T[]> {
    const d = current();
    const order = d.kind === 'postgres' ? 'seq' : 'rowid';
    const cols = this.columns.map((c) => c.name).join(', ');
    const rows = await d.query(`SELECT ${cols} FROM ${this.table} ${where} ORDER BY ${order} DESC`, params);
    return rows.map((r) => this.fromRow(r));
  }

  all(): Promise<T[]> {
    return this.select();
  }

  /** Semua dokumen dengan properti = value. */
  where(field: string, value: string | number): Promise<T[]> {
    const col = this.column(field);
    return this.select(`WHERE ${col.name} = ?`, [encode(col, value, current().kind)]);
  }

  async findOne(field: string, value: string | number): Promise<T | undefined> {
    return (await this.where(field, value))[0];
  }

  async get(id: string): Promise<T | undefined> {
    return (await this.select(`WHERE ${this.key.name} = ?`, [id]))[0];
  }

  /** Sisipkan atau ganti dokumen berdasarkan primary key. */
  async put(doc: T): Promise<T> {
    const d = current();
    for (const prop of Object.keys(doc)) {
      if (!this.byProp.has(prop) && !this.warned.has(prop)) {
        this.warned.add(prop);
        console.warn(`[db] ${this.table}: properti "${prop}" tidak punya kolom dan tidak disimpan`);
      }
    }
    const values = this.columns.map((c) => encode(c, (doc as Record<string, unknown>)[c.prop], d.kind));
    const placeholders = this.columns.map((c) => (d.kind === 'postgres' && c.type === 'json' ? '?::jsonb' : '?'));
    const updates = this.columns.filter((c) => c !== this.key).map((c) => `${c.name} = excluded.${c.name}`);
    await d.run(
      `INSERT INTO ${this.table} (${this.columns.map((c) => c.name).join(', ')}) VALUES (${placeholders.join(', ')}) ` +
        `ON CONFLICT (${this.key.name}) DO UPDATE SET ${updates.join(', ')}`,
      values
    );
    return doc;
  }

  async delete(id: string): Promise<boolean> {
    return (await current().run(`DELETE FROM ${this.table} WHERE ${this.key.name} = ?`, [id])) > 0;
  }

  deleteWhere(field: string, value: string): Promise<number> {
    const col = this.column(field);
    return current().run(`DELETE FROM ${this.table} WHERE ${col.name} = ?`, [encode(col, value, current().kind)]);
  }

  async count(): Promise<number> {
    const rows = await current().query(`SELECT COUNT(*) AS n FROM ${this.table}`);
    return Number(rows[0]?.n ?? 0);
  }
}

/** Jalankan beberapa perubahan sekaligus (semua atau tidak sama sekali). */
export function transaction<R>(fn: () => Promise<R>): Promise<R> {
  return current().transaction(fn);
}
