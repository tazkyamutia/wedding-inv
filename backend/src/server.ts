import 'dotenv/config';
import { createApp } from './app.js';
import { seedDatabase } from './store.js';

const PORT = Number(process.env.PORT) || 5000;

seedDatabase();
createApp().listen(PORT, () => {
  console.log(`Undangin API berjalan di http://localhost:${PORT}  (health: /health, API: /api)`);
});
