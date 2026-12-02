import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

/**
 * Tautan bagikan undangan berbentuk /s/<slug>?to=Nama. Bila hosting menyajikan
 * frontend untuk path itu (bukan meneruskannya ke backend), alihkan ke rute
 * hash undangan publik agar tamu tidak mendarat di halaman 404.
 */
const share = /^\/s\/([^/]+)\/?$/.exec(window.location.pathname);
if (share) {
  window.history.replaceState(null, '', `/#/u/${share[1]}${window.location.search}`);
}

createRoot(document.getElementById('root')!).render(<App />);
