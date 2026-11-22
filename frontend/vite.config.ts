import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      port: 3000,
      strictPort: true,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
      // Semua panggilan /api diteruskan ke backend Node (backend/), jadi tidak perlu CORS saat dev.
      proxy: {
        '/api': process.env.API_PROXY_TARGET || 'http://localhost:5000',
        // Tautan bagikan /s/:slug (tag Open Graph untuk pratinjau WhatsApp) dilayani backend.
        // Pakai regex: kunci '/s' biasa adalah prefiks dan akan ikut menangkap '/src/...'.
        '^/s/': process.env.API_PROXY_TARGET || 'http://localhost:5000',
      },
    },
  };
});
