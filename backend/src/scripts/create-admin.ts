/**
 * Daftarkan (atau pulihkan) akun admin langsung di database MySQL (DB_* di backend/.env).
 *
 *   npm run admin:create -- --email admin@domainanda.id [--nama "Nama Admin"]
 *
 * Kata sandi diketik tersembunyi di terminal (tidak tampil, tidak masuk riwayat shell,
 * tidak disimpan di kode). Bila email sudah terdaftar, akun itu dijadikan admin aktif,
 * kata sandinya diganti, dan semua sesi lamanya dicabut.
 */
import 'dotenv/config';
import { closeDb, initDb } from '../db.js';
import { db } from '../store.js';
import { hashPassword, isKnownDefaultPassword } from '../auth.js';
import { newId } from '../http.js';
import type { UserRecord } from '../types.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function argValue(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

/** Baca satu baris dari terminal tanpa menampilkan karakter yang diketik. */
function askHidden(question: string): Promise<string> {
  const stdin = process.stdin;
  if (!stdin.isTTY) fail('Jalankan skrip ini di terminal interaktif agar kata sandi bisa diketik tersembunyi.');
  return new Promise((resolve) => {
    process.stdout.write(question);
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding('utf8');
    let value = '';
    const onData = (chunk: string) => {
      for (const ch of chunk) {
        if (ch === '\r' || ch === '\n') {
          stdin.setRawMode(false);
          stdin.pause();
          stdin.off('data', onData);
          process.stdout.write('\n');
          resolve(value);
          return;
        }
        if (ch === '\u0003') {
          process.stdout.write('\n');
          process.exit(130); // Ctrl+C
        }
        if (ch === '\u007f' || ch === '\b') value = value.slice(0, -1);
        else if (ch >= ' ') value += ch;
      }
    };
    stdin.on('data', onData);
  });
}

const email = (argValue('email') || '').trim().toLowerCase();
if (!EMAIL_RE.test(email) || email.length > 120) {
  fail('Pakai: npm run admin:create -- --email admin@domainanda.id [--nama "Nama Admin"]');
}
const nama = (argValue('nama') || 'Administrator').trim().slice(0, 80) || 'Administrator';

const password = await askHidden('Kata sandi admin baru (8–128 karakter): ');
if (password.length < 8 || password.length > 128) fail('Kata sandi harus 8–128 karakter.');
if (isKnownDefaultPassword(password)) fail('Kata sandi ini terlalu umum. Gunakan kata sandi lain.');
if ((await askHidden('Ulangi kata sandi: ')) !== password) fail('Kata sandi tidak sama.');

await initDb();
try {
  const existing = await db.users.findOne('email', email);
  if (existing) {
    const next: UserRecord = {
      ...existing,
      peran: 'admin',
      status: 'aktif',
      passwordHash: hashPassword(password),
      tokenVersion: (existing.tokenVersion || 0) + 1,
    };
    await db.users.put(next);
    console.log(`Akun ${email} sekarang admin aktif dengan kata sandi baru.`);
  } else {
    await db.users.put({
      id: newId('usr'),
      email,
      nama,
      peran: 'admin',
      status: 'aktif',
      dibuatPada: new Date().toISOString(),
      passwordHash: hashPassword(password),
    });
    console.log(`Akun admin ${email} terdaftar di database.`);
  }
} finally {
  await closeDb();
}
