import { badRequest } from './http.js';
import type { InvitationConfig } from './types.js';

/**
 * Validasi bentuk konfigurasi undangan dari klien. Tujuannya bukan memeriksa
 * setiap kolom, tetapi menolak data yang membuat halaman tamu/dasbor rusak:
 * tipe salah, daftar terlalu panjang, teks raksasa, atau nesting berlebihan.
 */

const MAX_CONFIG_BYTES = 1_500_000; // setelah foto dipindah ke file media
const MAX_STRING = 20_000;
const MAX_DEPTH = 8;

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);

function fail(path: string, what: string): never {
  throw badRequest(`Data undangan tidak valid: ${path} ${what}.`);
}

function checkTree(value: unknown, path: string, depth: number): void {
  if (depth > MAX_DEPTH) fail(path, 'terlalu bertingkat');
  if (typeof value === 'string') {
    if (value.length > MAX_STRING) {
      fail(path, value.startsWith('data:') ? 'berisi file yang terlalu besar atau formatnya tidak didukung' : 'terlalu panjang');
    }
    return;
  }
  if (Array.isArray(value)) {
    if (value.length > 200) fail(path, 'berisi terlalu banyak item');
    value.forEach((v, i) => checkTree(v, `${path}[${i}]`, depth + 1));
    return;
  }
  if (isObj(value)) {
    const entries = Object.entries(value);
    if (entries.length > 100) fail(path, 'berisi terlalu banyak kolom');
    for (const [k, v] of entries) checkTree(v, `${path}.${k}`, depth + 1);
    return;
  }
  if (value === null || typeof value === 'number' || typeof value === 'boolean') return;
  fail(path, 'berisi nilai yang tidak dikenali');
}

function optObject(cfg: Obj, key: string): Obj | undefined {
  const v = cfg[key];
  if (v === undefined) return undefined;
  if (!isObj(v)) fail(key, 'harus berupa objek');
  return v;
}

function optArray(cfg: Obj, key: string, max: number, itemObject = true): unknown[] | undefined {
  const v = cfg[key];
  if (v === undefined) return undefined;
  if (!Array.isArray(v)) fail(key, 'harus berupa daftar');
  if (v.length > max) fail(key, `maksimal ${max} item`);
  if (itemObject) v.forEach((item, i) => isObj(item) || fail(`${key}[${i}]`, 'harus berupa objek'));
  return v;
}

function optStrings(obj: Obj, path: string, keys: string[]): void {
  for (const k of keys) {
    const v = obj[k];
    if (v !== undefined && v !== null && typeof v !== 'string') fail(`${path}.${k}`, 'harus berupa teks');
  }
}

export function validateConfig(config: unknown): InvitationConfig {
  if (!isObj(config)) throw badRequest('Data undangan tidak lengkap');
  checkTree(config, 'config', 0);

  const mempelai = config.mempelai;
  if (!isObj(mempelai) || !isObj(mempelai.pria) || !isObj(mempelai.wanita)) {
    throw badRequest('Data undangan tidak valid: data mempelai pria dan wanita wajib ada.');
  }
  for (const side of ['pria', 'wanita'] as const) {
    optStrings(mempelai[side] as Obj, `mempelai.${side}`, ['namaLengkap', 'namaPanggilan', 'orangTua', 'foto', 'instagram']);
  }

  const acara = optArray(config, 'acara', 10);
  acara?.forEach((a, i) =>
    optStrings(a as Obj, `acara[${i}]`, ['id', 'nama', 'tanggal', 'jamMulai', 'jamSelesai', 'lokasi', 'alamat', 'linkPeta'])
  );
  optArray(config, 'kisahCinta', 30)?.forEach((k, i) =>
    optStrings(k as Obj, `kisahCinta[${i}]`, ['tahun', 'judul', 'cerita', 'foto'])
  );
  optArray(config, 'galeri', 100)?.forEach((g, i) => optStrings(g as Obj, `galeri[${i}]`, ['url', 'caption']));
  optArray(config, 'sections', 30);

  const amplop = optObject(config, 'amplopDigital');
  if (amplop) {
    optStrings(amplop, 'amplopDigital', ['qris', 'alamatKado']);
    optArray(amplop, 'rekening', 10)?.forEach((r, i) =>
      optStrings(r as Obj, `amplopDigital.rekening[${i}]`, ['bank', 'nomor', 'atasNama'])
    );
  }
  optObject(config, 'musik');
  optObject(config, 'tampilan');
  optObject(config, 'teksKustom');
  optObject(config, 'sambutan');
  optStrings(config, 'config', ['fotoSampul', 'bahasa', 'zonaWaktu']);

  if (Buffer.byteLength(JSON.stringify(config)) > MAX_CONFIG_BYTES) {
    throw badRequest('Data undangan terlalu besar. Kurangi jumlah foto atau panjang teks.');
  }
  return config as unknown as InvitationConfig;
}

/** Riwayat versi: maksimal 20, masing-masing harus punya config yang valid bentuknya. */
export function sanitizeVersions(versi: unknown): unknown[] | undefined {
  if (!Array.isArray(versi)) return undefined;
  return versi
    .slice(0, 20)
    .filter((v): v is Obj => isObj(v) && isObj(v.config))
    .map((v) => ({ id: String(v.id ?? ''), waktu: String(v.waktu ?? ''), config: validateConfig(v.config) }));
}
