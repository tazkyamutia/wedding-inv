/**
 * Seni pixel untuk template Pixel Quest: sprite pengantin, hati, peti harta,
 * dan pemandangan senja 8-bit. Semua digambar sebagai SVG dengan
 * shape-rendering crispEdges, jadi tetap tajam di ukuran berapa pun.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';

const PAL: Record<string, string> = {
  k: '#14121C', // garis & mata
  s: '#F2C29B', // kulit
  S: '#D99A72', // bayangan kulit
  h: '#3A2416', // rambut
  w: '#FFFFFF', // gaun
  W: '#DCE6F2', // bayangan gaun
  v: '#EAF5FF', // kerudung
  b: '#23395B', // jas
  B: '#172840', // bayangan jas
  r: '#FF5A5F', // dasi, bunga, hati
  R: '#C93C48',
  y: '#FFD23F', // buket, emas
  Y: '#E0A422',
  g: '#3DDC97', // daun
  o: '#8B5A2B', // kayu
  O: '#5E3A1A',
};

const BRIDE = [
  '....vvvv....',
  '...vhhhhv...',
  '..vhhhhhhv..',
  '..vhsssshv..',
  '..vskssksv..',
  '..vsssrssv..',
  '...vssssv...',
  '...wwwwww...',
  '..wwwyywww..',
  '..swwyrgwws.',
  '...wwwwww...',
  '..wwWwwWww..',
  '..wwwwwwww..',
  '.wwWwwwwWww.',
  '.wwwwwwwwww.',
  '..kk....kk..',
];

const GROOM = [
  '............',
  '...hhhhhh...',
  '..hhhhhhhh..',
  '..hssssssh..',
  '..skssssks..',
  '..ssssssss..',
  '...ssSSss...',
  '..bbwwwwbb..',
  '.bbbwrrwbbb.',
  '.bBbbrrbbBb.',
  '.sbbbbbbbbs.',
  '..bbbbbbbb..',
  '..bBbbbbBb..',
  '..bbb..bbb..',
  '..bbb..bbb..',
  '..kkk..kkk..',
];

const HEART = ['.rr.rr.', 'rrrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'];

const CHEST = [
  '..oooooooooo..',
  '.oOOOOOOOOOOo.',
  'oOyyyyyyyyyyOo',
  'oOOOOOyyOOOOOo',
  'kkkkkkyykkkkkk',
  'oooooyYYyooooo',
  'oOOOOOyyOOOOOo',
  'oOOOOOOOOOOOOo',
  'oyyyyyyyyyyyyo',
  'kkkkkkkkkkkkkk',
];

function Pixels({ map, title, className, flip }: { map: string[]; title?: string; className?: string; flip?: boolean }) {
  const w = map[0].length;
  const h = map.length;
  const rects = useMemo(() => {
    const out: React.ReactElement[] = [];
    map.forEach((row, y) =>
      [...row].forEach((c, x) => {
        if (c !== '.' && c !== ' ' && PAL[c]) out.push(<rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={PAL[c]} />);
      }),
    );
    return out;
  }, [map]);
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className={className}
      shapeRendering="crispEdges"
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      style={flip ? { transform: 'scaleX(-1)' } : undefined}
    >
      {rects}
    </svg>
  );
}

export const BrideSprite = (p: { className?: string; title?: string }) => <Pixels map={BRIDE} {...p} />;
export const GroomSprite = (p: { className?: string; title?: string }) => <Pixels map={GROOM} {...p} />;
export const PixelHeart = (p: { className?: string }) => <Pixels map={HEART} {...p} />;
export const PixelChest = (p: { className?: string }) => <Pixels map={CHEST} {...p} />;

/* ------------------------------------------------------------------ */
/* Pemandangan senja 8-bit                                             */
/* ------------------------------------------------------------------ */

/** Angka acak yang selalu sama untuk seed yang sama (pemandangan stabil). */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Siluet bertangga (gunung/bukit) sebagai satu path dari kolom-kolom piksel. */
function steppedPath(width: number, base: number, amp: number, step: number, seed: number, smooth = 0.55) {
  const r = rng(seed);
  let y = base - amp * r();
  let d = `M0 ${base + 40}`;
  for (let x = 0; x <= width; x += step) {
    y = y * smooth + (base - amp * r()) * (1 - smooth);
    const yy = Math.round(y);
    d += ` L${x} ${yy} L${x + step} ${yy}`;
  }
  return `${d} L${width} ${base + 40} Z`;
}

/** Pohon pixel kecil (8x18 seni), alasnya di garis rumput. */
const PxTree: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x} 74)`}>
    <rect x={3} y={10} width={2} height={8} fill="#5E3A1A" />
    <rect x={0} y={4} width={8} height={7} fill="#1F8A5B" />
    <rect x={1} y={1} width={6} height={4} fill="#2FB574" />
    <rect x={2} y={0} width={4} height={2} fill="#4CD08E" />
  </g>
);

/** Kapel pernikahan pixel dengan hati di puncak (20x28 seni). */
const PxChapel: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x} 64)`}>
    {/* hati di puncak */}
    <g transform="translate(6 0)">
      {HEART.map((row, y) =>
        [...row].map((c, cx) => (c !== '.' ? <rect key={`ch${cx}-${y}`} x={cx} y={y} width={1.02} height={1.02} fill={PAL[c]} /> : null)),
      )}
    </g>
    {/* atap bertangga */}
    <rect x={7} y={7} width={6} height={2} fill="#C93C48" />
    <rect x={4} y={9} width={12} height={2} fill="#C93C48" />
    <rect x={1} y={11} width={18} height={2} fill="#E0564B" />
    <rect x={-1} y={13} width={22} height={1} fill="#8F2A22" />
    {/* badan */}
    <rect x={1} y={14} width={18} height={14} fill="#F4F1E8" />
    <rect x={16} y={14} width={3} height={14} fill="#D3DCE8" />
    {/* jendela menyala */}
    <rect x={3} y={17} width={3} height={4} fill="#FFD23F" />
    <rect x={14} y={17} width={3} height={4} fill="#FFD23F" />
    {/* pintu */}
    <rect x={8} y={20} width={4} height={8} fill="#8B5A2B" />
    <rect x={9} y={19} width={2} height={1} fill="#8B5A2B" />
    <rect x={10} y={24} width={1} height={1} fill="#FFD23F" />
  </g>
);

/** Pagar kayu pixel sepanjang `len` seni. */
const PxFence: React.FC<{ x: number; len: number }> = ({ x, len }) => (
  <g transform={`translate(${x} 86)`} fill="#C99A5B">
    <rect x={0} y={2} width={len} height={1} />
    <rect x={0} y={4} width={len} height={1} />
    {Array.from({ length: Math.floor(len / 4) + 1 }, (_, i) => (
      <rect key={i} x={i * 4} y={0} width={1} height={6} fill="#A9733C" />
    ))}
  </g>
);

const SCENE_H = 108;
const BASE_W = 192;

/**
 * Pemandangan senja 8-bit.
 * - Tanpa `scale`: lebar seni tetap 192 dan diperbesar ke skala bulat yang menutupi wadah.
 * - Dengan `scale`: ukuran pixel tetap (mis. 3 = sama dengan kolom undangan) dan lebar
 *   seni mengikuti lebar wadah, sehingga panel lebar tetap satu skala dengan kolom HP.
 */
export const PixelScene: React.FC<{
  className?: string;
  withCouple?: boolean;
  /** ukuran pixel seni tetap (pixel layar) */
  scale?: number;
  moon?: boolean;
  chapel?: boolean;
}> = ({ className, withCouple, scale, moon = true, chapel = false }) => {
  const H = SCENE_H;
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [{ s, off, W }, setFit] = useState({ s: scale ?? 3, off: 0, W: BASE_W });
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const fit = () => {
      const { width } = el.getBoundingClientRect();
      if (!width) return;
      if (scale) {
        // lebar seni secukupnya menutupi wadah pada skala tetap
        const w = Math.max(BASE_W, Math.ceil(width / scale));
        setFit({ s: scale, off: Math.floor((width - w * scale) / 2), W: w });
        el.parentElement?.style.setProperty('--pq-scene-h', `${H * scale}px`);
      } else {
        // skala bulat terkecil yang menutupi lebar wadah
        const sc = Math.max(2, Math.ceil(width / BASE_W));
        setFit({ s: sc, off: Math.floor((width - BASE_W * sc) / 2), W: BASE_W });
        el.parentElement?.style.setProperty('--pq-scene-h', `${H * sc}px`);
      }
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [scale, H]);

  const stars = useMemo(() => {
    const r = rng(7);
    const count = Math.round((46 * W) / BASE_W);
    return Array.from({ length: count }, (_, i) => ({ x: Math.floor(r() * W), y: Math.floor(r() * 46), big: r() > 0.82, d: (i % 7) * 0.45 }));
  }, [W]);
  const far = useMemo(() => steppedPath(W, 70, 26, 4, 3, 0.6), [W]);
  const mid = useMemo(() => steppedPath(W, 80, 16, 3, 11, 0.5), [W]);
  const near = useMemo(() => steppedPath(W, 88, 7, 2, 23, 0.4), [W]);
  const cx = Math.round(W / 2) - 96; // geser elemen tengah agar tetap di tengah

  return (
    <div ref={wrapRef} className={`pq-scene ${className || ''}`} aria-hidden="true">
      <svg viewBox={`0 0 ${W} ${H}`} width={W * s} height={H * s} className="pq-scene-svg" style={{ left: off }} shapeRendering="crispEdges">
        {/* langit bertingkat */}
        {[
          ['#0E1A2B', 0, 22],
          ['#132541', 22, 12],
          ['#1B3354', 34, 10],
          ['#27466B', 44, 8],
          ['#3F5E86', 52, 6],
          ['#B4637A', 58, 5],
          ['#FF8A65', 63, 5],
          ['#FFB86B', 68, 6],
          ['#FFD98A', 74, 40],
        ].map(([c, y, h]) => (
          <rect key={String(y)} x={0} y={y as number} width={W} height={h as number} fill={c as string} />
        ))}
        {/* bintang berkelip */}
        {stars.map((st, i) => (
          <rect
            key={i}
            className="pq-twinkle"
            style={{ animationDelay: `${st.d}s` }}
            x={st.x}
            y={st.y}
            width={st.big ? 2 : 1}
            height={st.big ? 2 : 1}
            fill={st.big ? '#FFF6D6' : '#BFD4F2'}
          />
        ))}
        {/* bulan sabit */}
        {moon && (
          <g transform={`translate(${W - 42} 12)`}>
            <rect x={2} y={0} width={6} height={1} fill="#FFF3C4" />
            <rect x={1} y={1} width={8} height={1} fill="#FFF3C4" />
            <rect x={0} y={2} width={10} height={6} fill="#FFF3C4" />
            <rect x={1} y={8} width={8} height={1} fill="#FFF3C4" />
            <rect x={2} y={9} width={6} height={1} fill="#FFF3C4" />
            <rect x={4} y={1} width={6} height={7} fill="#0E1A2B" />
          </g>
        )}
        {/* awan */}
        <g className="pq-cloud" fill="#F4F1E8" opacity={0.9}>
          <rect x={18} y={30} width={18} height={3} />
          <rect x={22} y={27} width={10} height={3} />
          <rect x={14} y={33} width={26} height={2} />
        </g>
        <g className="pq-cloud pq-cloud-slow" fill="#F4F1E8" opacity={0.75}>
          <rect x={Math.round(W * 0.58)} y={40} width={14} height={2} />
          <rect x={Math.round(W * 0.58) + 4} y={38} width={8} height={2} />
          <rect x={Math.round(W * 0.58) - 4} y={42} width={22} height={2} />
        </g>
        {/* gunung jauh, bukit, rumput */}
        <path d={far} fill="#22385A" />
        <path d={mid} fill="#2A7A5E" />
        <path d={near} fill="#3FAE78" />
        <rect x={0} y={92} width={W} height={2} fill="#6BE0A0" />
        <rect x={0} y={94} width={W} height={14} fill="#8B5A2B" />
        {Array.from({ length: Math.ceil(W / 8) }, (_, i) => (
          <rect key={i} x={i * 8 + (i % 2) * 3} y={98 + (i % 3) * 3} width={2} height={2} fill="#5E3A1A" />
        ))}
        {/* pohon */}
        <PxTree x={14} />
        <PxTree x={W - 20} />
        {chapel && (
          <>
            <PxTree x={Math.round(W * 0.3)} />
            <PxFence x={Math.round(W * 0.5) + 14} len={24} />
            <PxChapel x={Math.round(W * 0.5) - 10} />
            <PxFence x={Math.round(W * 0.5) - 38} len={24} />
            <PxTree x={Math.round(W * 0.74)} />
          </>
        )}
        {withCouple && (
          <g>
            <g className="pq-bob">
              <g transform={`translate(${78 + cx} 76)`}>
                {BRIDE.map((row, y) =>
                  [...row].map((c, x) => (c !== '.' && PAL[c] ? <rect key={`b${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={PAL[c]} /> : null)),
                )}
              </g>
            </g>
            <g className="pq-bob pq-bob-alt">
              <g transform={`translate(${102 + cx} 76)`}>
                {GROOM.map((row, y) =>
                  [...row].map((c, x) => (c !== '.' && PAL[c] ? <rect key={`g${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={PAL[c]} /> : null)),
                )}
              </g>
            </g>
            <g transform={`translate(${92 + cx} 66)`}>
              <g className="pq-float">
                {HEART.map((row, y) =>
                  [...row].map((c, x) => (c !== '.' ? <rect key={`h${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={PAL[c]} /> : null)),
                )}
              </g>
            </g>
          </g>
        )}
      </svg>
    </div>
  );
};
