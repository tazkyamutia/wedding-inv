/**
 * Perangkat pixel untuk Pixel Quest: ikon pixel, kursor pixel, dan transisi "pixel wipe".
 */
import React, { useMemo } from 'react';

/* ------------------------------------------------------------------ */
/* Ikon pixel (x = warna teks, r = merah, y = kuning)                  */
/* ------------------------------------------------------------------ */

const ICONS = {
  music: ['..xxxxxx', '..xxxxxx', '..x....x', '..x....x', '..x....x', 'xxx..xxx', 'xxx..xxx', '.x....x.'],
  musicOff: ['r.xxxxxx', '.rxxxxxx', '..r....x', '..xr...x', '..x.r..x', 'xxx..rxx', 'xxx..xrx', '.x....xr'],
  menu: ['xxxxxxxx', 'xxxxxxxx', '........', 'xxxxxxxx', 'xxxxxxxx', '........', 'xxxxxxxx', 'xxxxxxxx'],
  check: ['.......x', '......xx', '.....xx.', 'x...xx..', 'xx.xx...', '.xxx....', '..x.....', '........'],
  cross: ['x......x', 'xx....xx', '.xx..xx.', '..xxxx..', '..xxxx..', '.xx..xx.', 'xx....xx', 'x......x'],
  question: ['..xxxx..', '.xx..xx.', '.....xx.', '....xx..', '...xx...', '...xx...', '........', '...xx...'],
  play: ['x.......', 'xxx.....', 'xxxxx...', 'xxxxxxx.', 'xxxxxxx.', 'xxxxx...', 'xxx.....', 'x.......'],
  back: ['.......x', '.....xxx', '...xxxxx', '.xxxxxxx', '.xxxxxxx', '...xxxxx', '.....xxx', '.......x'],
  up: ['...xx...', '..xxxx..', '.xxxxxx.', 'xxxxxxxx', '...xx...', '...xx...', '...xx...', '...xx...'],
  pin: ['..xxxx..', '.xxxxxx.', 'xxx..xxx', 'xxx..xxx', '.xxxxxx.', '..xxxx..', '...xx...', '...xx...'],
  copy: ['xxxxx...', 'x...x...', 'x.xxxxxx', 'x.x....x', 'xxx....x', '..x....x', '..x....x', '..xxxxxx'],
  star: ['...xx...', '...xx...', 'xxxxxxxx', '.xxxxxx.', '..xxxx..', '.xxxxxx.', '.xx..xx.', 'x......x'],
  clock: ['..xxxx..', '.x....x.', 'x...x..x', 'x...x..x', 'x...xx.x', 'x......x', '.x....x.', '..xxxx..'],
  calendar: ['.x....x.', 'xxxxxxxx', 'xxxxxxxx', 'x......x', 'x.x.x..x', 'x......x', 'x.x.x..x', 'xxxxxxxx'],
  mail: ['xxxxxxxx', 'xx....xx', 'x.x..x.x', 'x..xx..x', 'x......x', 'x......x', 'xxxxxxxx', '........'],
  heart: ['.rr.rr..', 'rrrrrrr.', 'rrrrrrr.', 'rrrrrrr.', '.rrrrr..', '..rrr...', '...r....', '........'],
  coin: ['..yyyy..', '.yyyyyy.', 'yyy..yyy', 'yy.yy.yy', 'yy.yy.yy', 'yyy..yyy', '.yyyyyy.', '..yyyy..'],
  user: ['..xxxx..', '..xxxx..', '..xxxx..', '...xx...', '.xxxxxx.', 'xxxxxxxx', 'xxxxxxxx', 'xxxxxxxx'],
  minus: ['........', '........', '........', 'xxxxxxxx', 'xxxxxxxx', '........', '........', '........'],
  plus: ['...xx...', '...xx...', '...xx...', 'xxxxxxxx', 'xxxxxxxx', '...xx...', '...xx...', '...xx...'],
} as const;

export type PxIconName = keyof typeof ICONS;
const ICON_PAL: Record<string, string> = { x: 'currentColor', r: '#FF5A5F', y: '#FFD23F' };

export const PxIcon: React.FC<{ name: PxIconName; className?: string; size?: number }> = ({ name, className = '', size }) => {
  const map = ICONS[name];
  return (
    <svg
      viewBox={`0 0 ${map[0].length} ${map.length}`}
      className={`pq-icon ${className}`}
      width={size}
      height={size}
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
    >
      {map.flatMap((row, y) =>
        [...row].map((c, x) => (c !== '.' ? <rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={ICON_PAL[c]} /> : null)),
      )}
    </svg>
  );
};

/* ------------------------------------------------------------------ */
/* Kursor pixel                                                        */
/* ------------------------------------------------------------------ */

const ARROW = [
  'x...........',
  'xx..........',
  'xwx.........',
  'xwwx........',
  'xwwwx.......',
  'xwwwwx......',
  'xwwwwwx.....',
  'xwwwwwwx....',
  'xwwwwwwwx...',
  'xwwwwwxxxx..',
  'xwwxwwx.....',
  'xwx.xwwx....',
  'xx..xwwx....',
  'x....xwwx...',
  '.....xwwx...',
  '......xx....',
];
const HAND = [
  '....xx......',
  '...xwwx.....',
  '...xwwx.....',
  '...xwwxxx...',
  '...xwwxwwxx.',
  '.xxxwwxwwxwx',
  'xwwxwwwwwxwx',
  'xwwwwwwwwwwx',
  '.xwwwwwwwwwx',
  '..xwwwwwwwwx',
  '..xwwwwwwwx.',
  '...xwwwwwwx.',
  '...xxxxxxxx.',
];

function cursorUrl(map: string[], hx: number, hy: number, fallback: string): string {
  const s = 2;
  const rects = map
    .flatMap((row, y) =>
      [...row].map((c, x) =>
        c === '.' ? '' : `<rect x='${x * s}' y='${y * s}' width='${s}' height='${s}' fill='${c === 'x' ? '%230a1322' : '%23ffffff'}'/>`,
      ),
    )
    .join('');
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${map[0].length * s}' height='${map.length * s}' shape-rendering='crispEdges'>${rects}</svg>`;
  return `url("data:image/svg+xml,${svg.replace(/</g, '%3C').replace(/>/g, '%3E')}") ${hx * s} ${hy * s}, ${fallback}`;
}

/** Variabel CSS kursor pixel untuk dipasang di elemen akar template. */
export const PX_CURSOR_VARS = {
  '--pq-cursor': cursorUrl(ARROW, 0, 0, 'default'),
  '--pq-cursor-hand': cursorUrl(HAND, 5, 0, 'pointer'),
} as React.CSSProperties;

/* ------------------------------------------------------------------ */
/* Transisi pixel wipe                                                 */
/* ------------------------------------------------------------------ */

const WIPE_COLS = 10;
const WIPE_ROWS = 18;

/** Kotak-kotak menutup layar (phase "in") lalu membuka lagi (phase "out"). */
export const PixelWipe: React.FC<{ phase: 'in' | 'out' }> = ({ phase }) => {
  const cells = useMemo(() => Array.from({ length: WIPE_COLS * WIPE_ROWS }, (_, i) => i), []);
  return (
    <div className={`pq-wipe pq-wipe-${phase}`} aria-hidden="true" style={{ gridTemplateColumns: `repeat(${WIPE_COLS}, 1fr)` }}>
      {cells.map((i) => {
        const x = i % WIPE_COLS;
        const y = Math.floor(i / WIPE_COLS);
        return <span key={i} style={{ animationDelay: `${(x + y) * 14}ms` }} />;
      })}
    </div>
  );
};
