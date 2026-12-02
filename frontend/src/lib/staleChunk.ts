/**
 * Setiap deploy menghasilkan nama file JS baru (hash) dan file lama dihapus.
 * Tab yang dibuka sebelum deploy masih memegang index lama, sehingga saat membuka
 * halaman yang dimuat lazy, browser meminta chunk yang sudah tidak ada →
 * "Failed to fetch dynamically imported module". Solusinya: muat ulang halaman
 * sekali agar mengambil versi terbaru.
 */
const RELOAD_KEY = 'sakralin:stale-chunk-reload-at';
const RELOAD_COOLDOWN_MS = 15_000;

export function isStaleChunkError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error ?? '');
  return /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|Unable to preload CSS/i.test(
    message,
  );
}

/** Muat ulang sekali; kembalikan false bila baru saja dicoba (hindari loop). */
export function reloadForStaleChunk(): boolean {
  try {
    const last = Number(window.sessionStorage.getItem(RELOAD_KEY) || 0);
    if (Date.now() - last < RELOAD_COOLDOWN_MS) return false;
    window.sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
  } catch {
    // sessionStorage diblokir: tetap coba muat ulang sekali.
  }
  window.location.reload();
  return true;
}

export function installStaleChunkReload(): void {
  window.addEventListener('vite:preloadError', (event) => {
    if (reloadForStaleChunk()) event.preventDefault();
  });
}
