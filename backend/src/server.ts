import 'dotenv/config';
import { createApp } from './app.js';
import { describeCdn } from './cdn.js';
import { initDb } from './db.js';
import { seedDatabase } from './store.js';

const PORT = Number(process.env.PORT) || 5000;

try {
  console.log(`[db] Terhubung ke ${await initDb()}`);
  await seedDatabase();
} catch (err) {
  console.error('[db] Gagal menyiapkan database:', err instanceof Error ? err.message : err);
  process.exit(1);
}

createApp().listen(PORT, () => {
  console.log(`Sakralin API berjalan di http://localhost:${PORT}  (health: /health, API: /api)`);
  console.log(`[cdn] Penyimpanan foto: ${describeCdn()}`);
});
