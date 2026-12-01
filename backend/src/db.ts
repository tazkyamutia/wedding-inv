import { AsyncLocalStorage } from 'node:async_hooks';
import mysql, { type Pool, type PoolConnection, type PoolOptions, type ResultSetHeader } from 'mysql2/promise';

/**
 * Penyimpanan permanen di MySQL. Setiap koleksi adalah satu tabel relasional biasa:
 * satu properti tingkat atas = satu kolom bertipe (teks, angka, boolean, tanggal).
 * Hanya isi yang memang bersarang (mis. konfigurasi undangan, daftar fitur) yang
 * disimpan sebagai kolom JSON.
 *
 * Koneksi diatur lewat DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME (lihat .env.example).
 * Tabel dibuat otomatis saat server menyala; kolom baru di skema ditambahkan otomatis.
 */

type Row = Record<string, unknown>;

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

// ---------------------------------------------------------------------------
// Koneksi
// ---------------------------------------------------------------------------

let pool: Pool | undefined;
const txConn = new AsyncLocalStorage<PoolConnection>();
const registered: { ensure(): Promise<void> }[] = [];

function current(): Pool {
  if (!pool) throw new Error('Database belum diinisialisasi. Panggil initDb() saat server menyala.');
  return pool;
}

async function exec(sql: string, params: unknown[] = []): Promise<Row[] | ResultSetHeader> {
  const [result] = await (txConn.getStore() ?? current()).query(sql, params);
  return result as Row[] | ResultSetHeader;
}

async function query(sql: string, params: unknown[] = []): Promise<Row[]> {
  return (await exec(sql, params)) as Row[];
}

async function run(sql: string, params: unknown[] = []): Promise<number> {
  return ((await exec(sql, params)) as ResultSetHeader).affectedRows ?? 0;
}

function connectionOptions(): PoolOptions & { database: string } {
  const sslMode = (process.env.DB_SSL || '').trim().toLowerCase();
  return {
    host: (process.env.DB_HOST || '127.0.0.1').trim(),
    port: Number(process.env.DB_PORT) || 3306,
    user: (process.env.DB_USER || 'root').trim(),
    password: process.env.DB_PASSWORD || '',
    database: safe((process.env.DB_NAME || 'weddinginv_db').trim()),
    // Kosong = tanpa TLS (MySQL lokal). require = terenkripsi tanpa verifikasi, verify = verifikasi sertifikat.
    ssl: sslMode === 'require' || sslMode === 'verify' ? { rejectUnauthorized: sslMode === 'verify' } : undefined,
    charset: 'utf8mb4',
    timezone: 'Z',
    // affectedRows UPDATE = baris yang cocok (bukan hanya yang berubah), dipakai put().
    flags: ['+FOUND_ROWS'],
    // Tanggal dikembalikan sebagai teks; JSON sebagai teks mentah lalu di-parse decode().
    dateStrings: true,
    typeCast: (field, next) => (field.type === 'JSON' ? field.string('utf8') : next()),
  };
}

/** Hubungkan ke MySQL dan buat tabel semua koleksi yang terdaftar (urutan pendaftaran = urutan foreign key). */
export async function initDb(): Promise<string> {
  const options = connectionOptions();
  const label = `MySQL ${options.host}:${options.port}/${options.database}`;
  if (pool) return label;

  // Buat database bila belum ada (butuh hak CREATE; di hosting biasanya sudah dibuat dari panel).
  try {
    const { database, ...server } = options;
    const conn = await mysql.createConnection(server);
    await conn.query(`CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_bin`);
    await conn.end();
  } catch (err) {
    console.warn(`[db] Tidak bisa memastikan database ${options.database} ada:`, (err as Error).message);
  }

  pool = mysql.createPool({ ...options, connectionLimit: Number(process.env.DB_POOL_MAX) || 10 });
  for (const c of registered) await c.ensure();
  return label;
}

export async function closeDb(): Promise<void> {
  await pool?.end();
  pool = undefined;
}

/** Jalankan beberapa perubahan sekaligus (semua atau tidak sama sekali). */
export async function transaction<R>(fn: () => Promise<R>): Promise<R> {
  if (txConn.getStore()) return fn();
  const conn = await current().getConnection();
  try {
    await conn.beginTransaction();
    const result = await txConn.run(conn, fn);
    await conn.commit();
    return result;
  } catch (err) {
    await conn.rollback().catch(() => undefined);
    throw err;
  } finally {
    conn.release();
  }
}

// ---------------------------------------------------------------------------
// Skema & konversi nilai
// ---------------------------------------------------------------------------

const SAFE_NAME = /^[a-zA-Z_][a-zA-Z0-9_]*$/;
function safe(name: string): string {
  if (!SAFE_NAME.test(name)) throw new Error(`Nama kolom/tabel tidak valid: ${name}`);
  return name;
}
const q = (name: string) => `\`${name}\``;
const snake = (name: string) => name.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);

interface Column extends ColumnSpec {
  prop: string;
  name: string;
  /** Kolom kunci, unik, terindeks, atau foreign key (teksnya harus VARCHAR agar bisa diindeks). */
  keyed: boolean;
}

function sqlType(col: Column): string {
  switch (col.type) {
    case 'text':
      return col.keyed ? 'VARCHAR(191)' : 'MEDIUMTEXT';
    case 'int':
      return 'BIGINT';
    case 'real':
      return 'DOUBLE';
    case 'bool':
      return 'TINYINT(1)';
    case 'json':
      return 'JSON';
    case 'date':
      return 'DATE';
    case 'timestamp':
      return 'DATETIME(3)';
  }
}

/** Ubah nilai properti menjadi nilai kolom; nilai yang tidak sesuai tipe menjadi NULL. */
function encode(col: Column, value: unknown): unknown {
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
      return value ? 1 : 0;
    case 'json':
      return JSON.stringify(value);
    case 'date': {
      const s = String(value);
      return /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : null;
    }
    case 'timestamp': {
      const d = new Date(String(value));
      // Disimpan dalam UTC: "YYYY-MM-DD HH:mm:ss.sss".
      return Number.isNaN(d.getTime()) ? null : d.toISOString().slice(0, 23).replace('T', ' ');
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
    case 'date':
      return String(value).slice(0, 10);
    case 'timestamp': {
      // Aplikasi memakai string ISO: "YYYY-MM-DDTHH:mm:ss.sssZ".
      const d = new Date(`${String(value).replace(' ', 'T')}Z`);
      return Number.isNaN(d.getTime()) ? value : d.toISOString();
    }
    default:
      return value;
  }
}

// ---------------------------------------------------------------------------
// Koleksi
// ---------------------------------------------------------------------------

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
      keyed: prop === schema.key || Boolean(spec.unique || spec.index || spec.references),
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

  private needsIndex(c: Column): boolean {
    return Boolean(c.index || c.references) && !c.unique && c !== this.key;
  }

  /** Dipanggil initDb(): buat tabel bila belum ada, atau tambahkan kolom baru di skema. */
  async ensure(): Promise<void> {
    const t = this.table;
    const existing = (
      await query(`SELECT COLUMN_NAME AS name FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = ?`, [t])
    ).map((r) => String(r.name));

    if (existing.length) {
      // Tabel sudah ada: hanya tambahkan kolom yang belum ada (tanpa DDL lain setiap server menyala).
      for (const c of this.columns.filter((c) => !existing.includes(c.name))) {
        const parts = [`ADD COLUMN ${q(c.name)} ${sqlType(c)}`];
        if (c.unique) parts.push(`ADD UNIQUE KEY ${q(`uq_${t}_${c.name}`)} (${q(c.name)})`);
        else if (this.needsIndex(c)) parts.push(`ADD KEY ${q(`idx_${t}_${c.name}`)} (${q(c.name)})`);
        await run(`ALTER TABLE ${q(t)} ${parts.join(', ')}`);
        console.log(`[db] ${t}: kolom ${c.name} ditambahkan`);
      }
      return;
    }

    const defs = this.columns.map((c) => {
      const parts = [q(c.name), sqlType(c)];
      if (c === this.key || c.notNull) parts.push('NOT NULL');
      return parts.join(' ');
    });
    // Kolom seq menjaga urutan sisip (data terbaru tampil lebih dulu).
    defs.push('`seq` BIGINT NOT NULL AUTO_INCREMENT');
    defs.push(`PRIMARY KEY (${q(this.key.name)})`);
    defs.push(`UNIQUE KEY ${q(`uq_${t}_seq`)} (\`seq\`)`);
    for (const c of this.columns) {
      if (c.unique && c !== this.key) defs.push(`UNIQUE KEY ${q(`uq_${t}_${c.name}`)} (${q(c.name)})`);
      else if (this.needsIndex(c)) defs.push(`KEY ${q(`idx_${t}_${c.name}`)} (${q(c.name)})`);
      // Foreign key MySQL harus ditulis di tingkat tabel (REFERENCES di definisi kolom diabaikan).
      if (c.references) defs.push(`CONSTRAINT ${q(`fk_${t}_${c.name}`)} FOREIGN KEY (${q(c.name)}) REFERENCES ${c.references}`);
    }
    await run(
      `CREATE TABLE IF NOT EXISTS ${q(t)} (\n  ${defs.join(',\n  ')}\n) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin`
    );
    console.log(`[db] Tabel ${t} dibuat`);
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
    const cols = this.columns.map((c) => q(c.name)).join(', ');
    const rows = await query(`SELECT ${cols} FROM ${q(this.table)} ${where} ORDER BY \`seq\` DESC`, params);
    return rows.map((r) => this.fromRow(r));
  }

  all(): Promise<T[]> {
    return this.select();
  }

  /** Semua dokumen dengan properti = value. */
  where(field: string, value: string | number): Promise<T[]> {
    const col = this.column(field);
    return this.select(`WHERE ${q(col.name)} = ?`, [encode(col, value)]);
  }

  async findOne(field: string, value: string | number): Promise<T | undefined> {
    return (await this.where(field, value))[0];
  }

  async get(id: string): Promise<T | undefined> {
    return (await this.select(`WHERE ${q(this.key.name)} = ?`, [id]))[0];
  }

  /** Sisipkan atau ganti dokumen berdasarkan primary key. */
  async put(doc: T): Promise<T> {
    for (const prop of Object.keys(doc)) {
      if (!this.byProp.has(prop) && !this.warned.has(prop)) {
        this.warned.add(prop);
        console.warn(`[db] ${this.table}: properti "${prop}" tidak punya kolom dan tidak disimpan`);
      }
    }
    const value = (c: Column) => encode(c, (doc as Record<string, unknown>)[c.prop]);
    const rest = this.columns.filter((c) => c !== this.key);
    // UPDATE lalu INSERT (bukan ON DUPLICATE KEY UPDATE): bentrok di kolom unik lain
    // (mis. email/slug) tetap ditolak, bukan diam-diam menimpa baris lain.
    const updated = await run(
      `UPDATE ${q(this.table)} SET ${rest.map((c) => `${q(c.name)} = ?`).join(', ')} WHERE ${q(this.key.name)} = ?`,
      [...rest.map(value), value(this.key)]
    );
    if (!updated) {
      await run(
        `INSERT INTO ${q(this.table)} (${this.columns.map((c) => q(c.name)).join(', ')}) VALUES (${this.columns.map(() => '?').join(', ')})`,
        this.columns.map(value)
      );
    }
    return doc;
  }

  async delete(id: string): Promise<boolean> {
    return (await run(`DELETE FROM ${q(this.table)} WHERE ${q(this.key.name)} = ?`, [id])) > 0;
  }

  deleteWhere(field: string, value: string): Promise<number> {
    const col = this.column(field);
    return run(`DELETE FROM ${q(this.table)} WHERE ${q(col.name)} = ?`, [encode(col, value)]);
  }

  async count(): Promise<number> {
    const rows = await query(`SELECT COUNT(*) AS n FROM ${q(this.table)}`);
    return Number(rows[0]?.n ?? 0);
  }
}
