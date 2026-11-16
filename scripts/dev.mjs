// Menjalankan backend (port 5000) dan frontend (port 3000) sekaligus: `npm run dev`.
// Tanpa dependensi tambahan; Ctrl+C menghentikan keduanya.
import { spawn } from 'node:child_process';
import { existsSync, copyFileSync } from 'node:fs';

// Buat backend/.env dari contoh bila belum ada, supaya server langsung bisa jalan.
if (!existsSync('backend/.env') && existsSync('backend/.env.example')) {
  copyFileSync('backend/.env.example', 'backend/.env');
  console.log('[dev] backend/.env dibuat dari .env.example — ganti JWT_SECRET & ADMIN_PASSWORD sebelum produksi.');
}

const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const procs = [
  ['backend', ['--prefix', 'backend', 'run', 'dev']],
  ['frontend', ['--prefix', 'frontend', 'run', 'dev']],
].map(([name, args]) => {
  const child = spawn(npm, args, { stdio: ['inherit', 'pipe', 'pipe'], shell: process.platform === 'win32' });
  const tag = (chunk) =>
    chunk
      .toString()
      .split(/\r?\n/)
      .filter(Boolean)
      .map((line) => `[${name}] ${line}`)
      .join('\n') + '\n';
  child.stdout.on('data', (c) => process.stdout.write(tag(c)));
  child.stderr.on('data', (c) => process.stderr.write(tag(c)));
  child.on('exit', (code) => {
    console.log(`[${name}] berhenti (kode ${code}). Menghentikan semua proses...`);
    shutdown(code ?? 0);
  });
  return child;
});

let stopping = false;
function shutdown(code) {
  if (stopping) return;
  stopping = true;
  for (const p of procs) if (!p.killed) p.kill();
  process.exit(code);
}
process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));
