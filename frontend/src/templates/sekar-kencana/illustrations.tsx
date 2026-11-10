/**
 * Ilustrasi 2D Sekar Kencana — semuanya SVG vektor dengan elemen terpisah
 * (kelopak, daun, sayap) supaya tiap bagian bisa dianimasikan sendiri.
 * Gradien & filter cat air didefinisikan sekali di <SKDefs/>.
 */
import React from 'react';
import { motion, Variants } from 'motion/react';

const SILK = [0.22, 1, 0.36, 1] as const;

/* ------------------------------------------------------------------ */
/* Definisi bersama                                                    */
/* ------------------------------------------------------------------ */

export const SKDefs: React.FC = () => (
  <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: 'absolute' }}>
    <defs>
      {/* Kelopak: pangkal lebih pekat, ujung memudar seperti cat air */}
      <linearGradient id="sk-petal-rose" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stopColor="#b97a78" />
        <stop offset="0.55" stopColor="#d9a5a0" />
        <stop offset="1" stopColor="#f6e1dc" />
      </linearGradient>
      <linearGradient id="sk-petal-blush" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stopColor="#d9a5a0" />
        <stop offset="0.6" stopColor="#f0d4cf" />
        <stop offset="1" stopColor="#fdf3ef" />
      </linearGradient>
      <linearGradient id="sk-petal-cream" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stopColor="#e6cf9c" />
        <stop offset="0.55" stopColor="#f3e9d8" />
        <stop offset="1" stopColor="#fffaf1" />
      </linearGradient>
      <linearGradient id="sk-petal-gold" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stopColor="#a8833f" />
        <stop offset="0.6" stopColor="#c6a15b" />
        <stop offset="1" stopColor="#ecd9ad" />
      </linearGradient>
      <linearGradient id="sk-leaf" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stopColor="#6f8668" />
        <stop offset="1" stopColor="#bccbb0" />
      </linearGradient>
      <linearGradient id="sk-leaf-dark" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stopColor="#4b5f46" />
        <stop offset="1" stopColor="#8fa384" />
      </linearGradient>
      <linearGradient id="sk-wing" x1="1" y1="0.5" x2="0" y2="0">
        <stop offset="0" stopColor="#e6cf9c" />
        <stop offset="0.5" stopColor="#f0d4cf" />
        <stop offset="1" stopColor="#d9a5a0" />
      </linearGradient>
      <linearGradient id="sk-gold-line" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#c6a15b" stopOpacity="0" />
        <stop offset="0.5" stopColor="#c6a15b" />
        <stop offset="1" stopColor="#c6a15b" stopOpacity="0" />
      </linearGradient>
      {/* Tepi cat air: sedikit distorsi + blur — dipakai hanya untuk bidang statis */}
      <filter id="sk-wc" x="-30%" y="-30%" width="160%" height="160%">
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="7" />
        <feDisplacementMap in="SourceGraphic" scale="26" />
        <feGaussianBlur stdDeviation="7" />
      </filter>
    </defs>
  </svg>
);

/* ------------------------------------------------------------------ */
/* Bentuk dasar                                                        */
/* ------------------------------------------------------------------ */

/** Kelopak membulat yang menunjuk ke atas dari titik (0,0). */
const petalPath = (w: number, h: number) =>
  `M0 0 C ${-w} ${-h * 0.2} ${-w * 1.05} ${-h * 0.82} ${-w * 0.38} ${-h} Q 0 ${-h * 1.1} ${w * 0.38} ${-h} C ${w * 1.05} ${-h * 0.82} ${w} ${-h * 0.2} 0 0Z`;

export const LEAF_PATH = 'M0 0 C 7 -8 9 -26 0 -40 C -9 -26 -7 -8 0 0Z';

export const Leaf: React.FC<{
  x: number;
  y: number;
  r: number;
  s?: number;
  dark?: boolean;
}> = ({ x, y, r, s = 1, dark }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <path d={LEAF_PATH} fill={dark ? 'url(#sk-leaf-dark)' : 'url(#sk-leaf)'} />
    <path d="M0 -3 Q 1.2 -20 0 -36" stroke="#f3f5ee" strokeOpacity="0.55" strokeWidth="0.8" fill="none" />
  </g>
);

type Palette = 'rose' | 'blush' | 'cream' | 'gold';

const centerColor: Record<Palette, string> = {
  rose: '#9e5e62',
  blush: '#c48682',
  cream: '#c6a15b',
  gold: '#8a6a2e',
};

const bloomRing: Variants = {
  hidden: { scale: 0.15, rotate: -40, opacity: 0 },
  shown: (i: number) => ({
    scale: 1,
    rotate: 0,
    opacity: 1,
    transition: { duration: 1.6, delay: 0.15 + i * 0.22, ease: SILK },
  }),
};

/**
 * Bunga mawar/peony berlapis. Tiap cincin kelopak mekar bergantian
 * (dalam → luar) saat bunga masuk viewport.
 */
export const Bloom: React.FC<{
  x: number;
  y: number;
  s?: number;
  palette?: Palette;
  rot?: number;
  delay?: number;
}> = ({ x, y, s = 1, palette = 'rose', rot = 0, delay = 0 }) => {
  const fill = `url(#sk-petal-${palette})`;
  const rings = [
    { n: 7, w: 24, h: 44, off: 0, op: 0.95 },
    { n: 6, w: 19, h: 34, off: 26, op: 0.97 },
    { n: 5, w: 14, h: 24, off: 8, op: 1 },
  ];
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      {rings.map((ring, ri) => (
        <motion.g
          key={ri}
          variants={bloomRing}
          custom={2 - ri + delay * 4}
          style={{ originX: '50%', originY: '50%' }}
        >
          {Array.from({ length: ring.n }).map((_, pi) => (
            <path
              key={pi}
              d={petalPath(ring.w, ring.h)}
              transform={`rotate(${ring.off + (360 / ring.n) * pi})`}
              fill={fill}
              fillOpacity={ring.op}
              stroke={centerColor[palette]}
              strokeOpacity="0.28"
              strokeWidth="0.7"
            />
          ))}
        </motion.g>
      ))}
      <motion.g variants={bloomRing} custom={delay * 4}>
        <circle r="9" fill={centerColor[palette]} fillOpacity="0.75" />
        <path
          d="M-5 1 C -5 -6 5 -7 5 -1 C 5 4 -2 5 -2 0 C -2 -3 2 -3 2 0"
          fill="none"
          stroke="#fff7ef"
          strokeOpacity="0.7"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
      </motion.g>
    </g>
  );
};

/** Kuncup kecil. */
export const Bud: React.FC<{ x: number; y: number; r?: number; s?: number; palette?: Palette }> = ({
  x,
  y,
  r = 0,
  s = 1,
  palette = 'blush',
}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <path d="M0 0 Q 2 14 0 26" stroke="#6f8668" strokeWidth="1.4" fill="none" />
    <path d={petalPath(9, 20)} fill={`url(#sk-petal-${palette})`} />
    <path d="M0 0 C -6 -2 -9 -8 -8 -13 C -4 -9 -1 -5 0 0Z" fill="#8fa384" />
    <path d="M0 0 C 6 -2 9 -8 8 -13 C 4 -9 1 -5 0 0Z" fill="#8fa384" />
  </g>
);

/** Bunga kecil lima kelopak (baby's breath / melati). */
export const Floret: React.FC<{ x: number; y: number; s?: number; c?: string }> = ({
  x,
  y,
  s = 1,
  c = '#fffaf1',
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[0, 72, 144, 216, 288].map(a => (
      <ellipse key={a} cx="0" cy="-3.6" rx="2.4" ry="3.6" transform={`rotate(${a})`} fill={c} stroke="#e6cf9c" strokeWidth="0.4" />
    ))}
    <circle r="1.5" fill="#c6a15b" />
  </g>
);

/* ------------------------------------------------------------------ */
/* Komposisi bunga                                                     */
/* ------------------------------------------------------------------ */

/**
 * Buket sudut (anchor pojok kiri-atas, viewBox 260×260).
 * Cerminkan dengan `flip` untuk pojok lain.
 */
export const FloralCorner: React.FC<{
  className?: string;
  flip?: 'x' | 'y' | 'xy';
  style?: React.CSSProperties;
}> = ({ className = '', flip, style }) => {
  const sx = flip === 'x' || flip === 'xy' ? -1 : 1;
  const sy = flip === 'y' || flip === 'xy' ? -1 : 1;
  return (
    <motion.svg
      viewBox="0 0 260 260"
      className={className}
      style={{ ...style, transform: `scale(${sx}, ${sy})`, overflow: 'visible' }}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      aria-hidden="true"
    >
      {/* Sulur atas */}
      <g className="sk-sway sk-sway--slow" style={{ transformOrigin: '60px 50px', transformBox: 'view-box' }}>
        <path d="M60 50 Q 150 6 252 24" stroke="#6f8668" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        <Leaf x={112} y={30} r={-70} s={0.9} />
        <Leaf x={140} y={22} r={-115} s={0.8} dark />
        <Leaf x={172} y={16} r={-62} s={0.75} />
        <Leaf x={204} y={16} r={-118} s={0.65} />
        <Leaf x={232} y={20} r={-66} s={0.55} dark />
        <Bud x={252} y={24} r={-100} s={0.8} palette="rose" />
        <Floret x={186} y={30} s={1.1} />
        <Floret x={156} y={8} s={0.9} />
      </g>
      {/* Sulur kiri */}
      <g className="sk-sway sk-sway--rev" style={{ transformOrigin: '50px 70px', transformBox: 'view-box' }}>
        <path d="M50 70 Q 6 160 24 252" stroke="#6f8668" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        <Leaf x={30} y={118} r={-160} s={0.9} dark />
        <Leaf x={20} y={148} r={-20} s={0.8} />
        <Leaf x={16} y={180} r={-165} s={0.72} />
        <Leaf x={17} y={210} r={-15} s={0.62} dark />
        <Bud x={24} y={252} r={170} s={0.8} palette="blush" />
        <Floret x={36} y={186} s={1.1} />
        <Floret x={8} y={140} s={0.9} />
      </g>
      {/* Daun penyangga di belakang bunga utama */}
      <Leaf x={70} y={62} r={20} s={1.5} dark />
      <Leaf x={70} y={62} r={110} s={1.45} />
      <Leaf x={70} y={62} r={200} s={1.3} dark />
      <Leaf x={70} y={62} r={-60} s={1.4} />
      <Leaf x={128} y={36} r={60} s={1} />
      <Leaf x={40} y={134} r={-150} s={1} dark />
      {/* Bunga */}
      <Bloom x={138} y={34} s={0.72} palette="cream" rot={20} delay={0.2} />
      <Bloom x={38} y={138} s={0.66} palette="blush" rot={-15} delay={0.3} />
      <Bloom x={70} y={62} s={1.08} palette="rose" rot={8} />
      <Floret x={104} y={96} s={1.2} />
      <Floret x={96} y={110} s={0.9} />
      <Floret x={116} y={88} s={0.8} c="#f0d4cf" />
    </motion.svg>
  );
};

/** Garis pembatas ornamen: mawar kecil di tengah + sulur emas. */
export const OrnamentDivider: React.FC<{ className?: string }> = ({ className = '' }) => (
  <motion.svg
    viewBox="0 0 240 40"
    className={className}
    initial="hidden"
    whileInView="shown"
    viewport={{ once: true }}
    aria-hidden="true"
    style={{ overflow: 'visible' }}
  >
    {[-1, 1].map(d => (
      <motion.path
        key={d}
        d={`M${120 + d * 18} 20 C ${120 + d * 40} 8 ${120 + d * 60} 32 ${120 + d * 82} 20 S ${120 + d * 104} 12 ${120 + d * 112} 20`}
        stroke="#c6a15b"
        strokeWidth="1"
        fill="none"
        strokeLinecap="round"
        variants={{
          hidden: { pathLength: 0, opacity: 0 },
          shown: { pathLength: 1, opacity: 1, transition: { duration: 1.6, ease: SILK, delay: 0.3 } },
        }}
      />
    ))}
    <Leaf x={106} y={22} r={-80} s={0.42} />
    <Leaf x={134} y={22} r={80} s={0.42} dark />
    <Bloom x={120} y={20} s={0.34} palette="rose" />
  </motion.svg>
);

/** Bidang cat air statis, sebagai latar lembut tiap section. */
export const Wash: React.FC<{
  color: string;
  className?: string;
  opacity?: number;
}> = ({ color, className = '', opacity = 0.35 }) => (
  <svg viewBox="0 0 400 300" className={className} aria-hidden="true" preserveAspectRatio="none">
    <ellipse cx="200" cy="150" rx="150" ry="95" fill={color} opacity={opacity} filter="url(#sk-wc)" />
    <ellipse cx="250" cy="130" rx="80" ry="60" fill={color} opacity={opacity * 0.6} filter="url(#sk-wc)" />
  </svg>
);

/* ------------------------------------------------------------------ */
/* Satwa                                                               */
/* ------------------------------------------------------------------ */

const WING_UP = 'M0 -1 C -9 -21 -28 -24 -27 -9 C -26 -1 -13 2 0 0Z';
const WING_LO = 'M0 1 C -8 4 -21 9 -17 18 C -12 23 -4 14 0 2Z';

const ButterflyWings: React.FC = () => (
  <>
    <path d={WING_UP} fill="url(#sk-wing)" stroke="#b97a78" strokeWidth="0.7" strokeOpacity="0.6" />
    <path d={WING_LO} fill="url(#sk-wing)" stroke="#b97a78" strokeWidth="0.7" strokeOpacity="0.6" />
    <circle cx="-17" cy="-10" r="2.6" fill="#fffaf1" opacity="0.85" />
    <circle cx="-11" cy="10" r="1.6" fill="#c6a15b" opacity="0.8" />
    <path d="M-2 -2 C -10 -10 -18 -13 -23 -11" stroke="#b97a78" strokeOpacity="0.4" strokeWidth="0.6" fill="none" />
  </>
);

export const Butterfly: React.FC<{ size?: number; className?: string }> = ({ size = 40, className = '' }) => (
  <svg viewBox="-30 -28 60 52" width={size} height={size * 0.87} className={className} aria-hidden="true" style={{ overflow: 'visible' }}>
    <g className="sk-wing-l">
      <ButterflyWings />
    </g>
    <g className="sk-wing-r">
      <g transform="scale(-1 1)">
        <ButterflyWings />
      </g>
    </g>
    <ellipse cx="0" cy="2" rx="1.8" ry="10" fill="#5a4636" />
    <path d="M-0.5 -7 Q -4 -16 -7 -19 M0.5 -7 Q 4 -16 7 -19" stroke="#5a4636" strokeWidth="0.7" fill="none" />
    <circle cx="-7" cy="-19" r="1" fill="#5a4636" />
    <circle cx="7" cy="-19" r="1" fill="#5a4636" />
  </svg>
);

/**
 * Kupu-kupu yang terbang di jalur melengkung. Jalur & durasi per instans
 * dibuat berbeda agar tidak terlihat seperti loop yang sama.
 */
export const FlyingButterfly: React.FC<{
  path: { x: number[]; y: number[] };
  duration?: number;
  delay?: number;
  size?: number;
  className?: string;
}> = ({ path, duration = 18, delay = 0, size = 34, className = '' }) => (
  <motion.div
    className={`pointer-events-none absolute ${className}`}
    initial={{ x: path.x[0], y: path.y[0], opacity: 0 }}
    animate={{
      x: path.x,
      y: path.y,
      opacity: [0, 1, 1, 1, 0.9, 1],
      rotate: path.x.map((v, i) => (i === 0 ? 0 : v > path.x[i - 1] ? 14 : -14)),
    }}
    transition={{ duration, delay, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}
    aria-hidden="true"
  >
    <Butterfly size={size} />
  </motion.div>
);

export const Bird: React.FC<{ size?: number }> = ({ size = 26 }) => (
  <svg viewBox="-20 -12 40 22" width={size} height={size * 0.55} aria-hidden="true" style={{ overflow: 'visible' }}>
    <g className="sk-bird-wing">
      <path d="M0 0 C -6 -9 -14 -10 -19 -6 C -12 -6 -6 -3 0 0Z" fill="#6d5c52" />
      <path d="M0 0 C 6 -9 14 -10 19 -6 C 12 -6 6 -3 0 0Z" fill="#6d5c52" />
    </g>
    <path d="M-4 1 C -1 -1 3 -1 6 1 C 3 3 -1 3 -4 1Z M-4 1 L -9 4 L -6 1Z" fill="#5a4a40" />
  </svg>
);

/* ------------------------------------------------------------------ */
/* Pasangan pengantin                                                  */
/* ------------------------------------------------------------------ */

const figureIn: Variants = {
  hidden: { opacity: 0, y: 24 },
  shown: (d: number) => ({ opacity: 1, y: 0, transition: { duration: 1.4, delay: d, ease: SILK } }),
};

const archDraw: Variants = {
  hidden: { pathLength: 0, opacity: 0 },
  shown: { pathLength: 1, opacity: 1, transition: { duration: 2.4, ease: SILK } },
};

const ARCH_FLOWERS: { a: number; p: Palette; s: number }[] = [
  { a: 200, p: 'blush', s: 0.42 },
  { a: 168, p: 'rose', s: 0.55 },
  { a: 140, p: 'cream', s: 0.48 },
  { a: 112, p: 'blush', s: 0.4 },
  { a: 90, p: 'rose', s: 0.62 },
  { a: 66, p: 'cream', s: 0.44 },
  { a: 40, p: 'rose', s: 0.52 },
  { a: 12, p: 'blush', s: 0.46 },
  { a: -20, p: 'cream', s: 0.4 },
];

/**
 * Ilustrasi pasangan di bawah gapura bunga. Wajah sengaja dibuat
 * tanpa detail (gaya ilustrasi undangan editorial) agar cocok untuk
 * pasangan mana pun.
 */
export const CoupleIllustration: React.FC<{ className?: string; withArch?: boolean }> = ({
  className = '',
  withArch = true,
}) => {
  const cx = 150;
  const cy = 196;
  const R = 122;
  const onArc = (deg: number) => {
    const rad = (deg * Math.PI) / 180;
    return { x: cx + R * Math.cos(rad), y: cy - R * Math.sin(rad) };
  };
  return (
    <motion.svg
      viewBox="0 0 300 360"
      className={className}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      role="img"
      aria-label="Ilustrasi kedua mempelai di bawah gapura bunga"
      style={{ overflow: 'visible' }}
    >
      {/* Bayangan tanah */}
      <ellipse cx="150" cy="342" rx="128" ry="12" fill="#d6dfcd" opacity="0.7" />

      {withArch && (
        <g>
          <motion.path
            d={`M${cx - R} 342 L${cx - R} ${cy} A${R} ${R} 0 0 1 ${cx + R} ${cy} L${cx + R} 342`}
            stroke="#c6a15b"
            strokeWidth="1.4"
            fill="none"
            variants={archDraw}
          />
          <motion.path
            d={`M${cx - R + 9} 342 L${cx - R + 9} ${cy} A${R - 9} ${R - 9} 0 0 1 ${cx + R - 9} ${cy} L${cx + R - 9} 342`}
            stroke="#c6a15b"
            strokeOpacity="0.45"
            strokeWidth="0.8"
            fill="none"
            variants={archDraw}
          />
          {/* daun sepanjang gapura */}
          {Array.from({ length: 22 }).map((_, i) => {
            const deg = 210 - i * 11;
            const p = onArc(deg);
            return (
              <Leaf
                key={i}
                x={p.x}
                y={p.y}
                r={90 - deg + (i % 2 ? 60 : -60)}
                s={0.55 + (i % 3) * 0.1}
                dark={i % 2 === 0}
              />
            );
          })}
          {/* sulur turun di tiang */}
          <g className="sk-sway" style={{ transformOrigin: `${cx - R}px 230px`, transformBox: 'view-box' }}>
            <Leaf x={cx - R} y={250} r={-150} s={0.6} />
            <Leaf x={cx - R + 2} y={276} r={-30} s={0.55} dark />
            <Floret x={cx - R - 4} y={262} s={1} />
          </g>
          <g className="sk-sway sk-sway--rev" style={{ transformOrigin: `${cx + R}px 230px`, transformBox: 'view-box' }}>
            <Leaf x={cx + R} y={252} r={150} s={0.6} dark />
            <Leaf x={cx + R - 2} y={280} r={30} s={0.55} />
            <Floret x={cx + R + 4} y={266} s={1} />
          </g>
          {ARCH_FLOWERS.map((f, i) => {
            const p = onArc(f.a);
            return <Bloom key={i} x={p.x} y={p.y} s={f.s} palette={f.p} rot={i * 23} delay={0.3 + i * 0.08} />;
          })}
        </g>
      )}

      {/* ---------- Mempelai pria ---------- */}
      <motion.g variants={figureIn} custom={0.5}>
        {/* celana & sepatu */}
        <path d="M100 252 L97 336 L113 336 L118 266 L123 336 L139 336 L136 252Z" fill="#3c4a39" />
        <ellipse cx="105" cy="338" rx="10" ry="3.6" fill="#2c2522" />
        <ellipse cx="131" cy="338" rx="10" ry="3.6" fill="#2c2522" />
        {/* lengan kiri (jatuh) */}
        <path d="M96 156 C 87 185 87 214 92 240 L100 238 C 96 214 97 186 103 162Z" fill="#4b5f46" />
        <circle cx="96" cy="243" r="4.4" fill="var(--sk-skin)" />
        {/* jas */}
        <path d="M95 150 C 90 176 92 230 96 260 L140 260 C 144 230 146 176 141 150 C 131 142 105 142 95 150Z" fill="#4b5f46" />
        <path d="M118 150 L118 260" stroke="#3c4a39" strokeWidth="0.8" />
        {/* kemeja & dasi kupu-kupu */}
        <path d="M109 147 L118 196 L127 147 C 122 145 114 145 109 147Z" fill="#fbf7ef" />
        <path d="M112 152 L118 155 L124 152 L124 158 L118 156 L112 158Z" fill="#3d302a" />
        {/* kerah jas */}
        <path d="M109 147 L104 168 L114 176Z M127 147 L132 168 L122 176Z" fill="#3c4a39" />
        {/* bros bunga */}
        <Bloom x={131} y={170} s={0.16} palette="rose" />
        {/* lengan kanan (menggandeng) */}
        <path d="M138 156 C 151 175 154 197 151 214 L143 215 C 144 197 139 179 132 164Z" fill="#4b5f46" />
        {/* leher & kepala */}
        <rect x="113" y="128" width="10" height="18" rx="4" fill="var(--sk-skin-shade)" />
        <ellipse cx="118" cy="114" rx="15" ry="17" fill="var(--sk-skin)" />
        <ellipse cx="103.5" cy="116" rx="2.6" ry="4" fill="var(--sk-skin-shade)" />
        <path d="M102 112 C 100 93 112 87 121 88 C 132 89 137 98 134 110 C 129 101 117 99 106 104 L104 114Z" fill="#3a2b24" />
        <ellipse cx="124" cy="121" rx="3.2" ry="2" fill="#d9a5a0" opacity="0.45" />
      </motion.g>

      {/* ---------- Mempelai wanita ---------- */}
      <motion.g variants={figureIn} custom={0.75}>
        {/* kerudung (melambai) */}
        <path
          className="sk-veil"
          d="M194 96 C 222 122 242 204 262 304 C 250 308 236 306 224 300 C 212 222 204 152 192 106Z"
          fill="#ffffff"
          fillOpacity="0.62"
          stroke="#f3e9d8"
          strokeWidth="0.8"
        />
        {/* gaun */}
        <path
          d="M168 196 C 162 232 142 292 128 340 C 162 350 214 350 248 340 C 232 292 206 232 197 196Z"
          fill="#fffaf1"
          stroke="#e6cf9c"
          strokeWidth="0.9"
        />
        <path d="M176 210 C 170 250 160 300 152 344 M188 210 C 192 252 200 300 210 346 M182 212 C 182 260 182 300 182 348" stroke="#eadcc4" strokeWidth="0.9" fill="none" />
        {/* renda di keliman */}
        <path
          d="M130 338 q 6 6 12 0 q 6 6 12 0 q 6 6 12 0 q 6 6 12 0 q 6 6 12 0 q 6 6 12 0 q 6 6 12 0 q 6 6 12 0 q 6 6 12 0 q 6 6 12 0"
          fill="none"
          stroke="#e6cf9c"
          strokeWidth="0.9"
        />
        {/* korset & selempang */}
        <path d="M170 150 C 166 165 167 185 168 198 L197 198 C 198 185 199 165 195 150 C 187 145 178 145 170 150Z" fill="#fffaf1" stroke="#eadcc4" strokeWidth="0.6" />
        <path d="M167 192 L198 192 L198 200 L167 200Z" fill="#e6cf9c" />
        {/* lengan */}
        <path d="M172 156 C 163 176 158 195 156 210 L163 212 C 165 197 170 179 178 163Z" fill="var(--sk-skin)" />
        <path d="M193 156 C 201 178 197 201 170 215 L166 209 C 186 199 190 181 187 163Z" fill="var(--sk-skin)" />
        {/* leher & kepala */}
        <rect x="177" y="125" width="10" height="17" rx="4" fill="var(--sk-skin-shade)" />
        <ellipse cx="182" cy="112" rx="14" ry="16" fill="var(--sk-skin)" />
        <path d="M167 113 C 165 94 177 87 186 88 C 197 89 200 100 197 113 C 192 102 180 100 170 106Z" fill="#4a3329" />
        <circle cx="197" cy="100" r="8" fill="#4a3329" />
        <ellipse cx="176" cy="119" rx="3" ry="1.9" fill="#d9a5a0" opacity="0.5" />
        {/* mahkota bunga */}
        <Floret x={172} y={96} s={0.9} />
        <Floret x={180} y={91} s={1} c="#f0d4cf" />
        <Floret x={189} y={92} s={0.9} />
      </motion.g>

      {/* ---------- Buket ---------- */}
      <motion.g variants={figureIn} custom={1.1}>
        <path d="M156 222 C 154 240 150 256 146 268 M160 222 C 162 240 166 254 172 262" stroke="#c6a15b" strokeWidth="1.1" fill="none" className="sk-sway" />
        <Leaf x={150} y={218} r={-130} s={0.5} dark />
        <Leaf x={166} y={218} r={130} s={0.5} />
        <Leaf x={158} y={222} r={180} s={0.55} />
        <Bloom x={152} y={212} s={0.2} palette="blush" />
        <Bloom x={164} y={210} s={0.22} palette="rose" />
        <Bloom x={158} y={203} s={0.18} palette="cream" />
        <Floret x={147} y={204} s={0.7} />
        <Floret x={170} y={203} s={0.7} />
      </motion.g>

      {/* Rerumputan & bunga di kaki */}
      <g className="sk-sway sk-sway--slow" style={{ transformOrigin: '60px 342px', transformBox: 'view-box' }}>
        <Leaf x={44} y={342} r={-18} s={0.7} />
        <Leaf x={52} y={342} r={14} s={0.55} dark />
        <Bud x={60} y={344} r={180} s={0.9} palette="rose" />
        <Floret x={36} y={330} s={1} />
      </g>
      <g className="sk-sway sk-sway--rev" style={{ transformOrigin: '250px 342px', transformBox: 'view-box' }}>
        <Leaf x={252} y={342} r={18} s={0.7} dark />
        <Leaf x={244} y={342} r={-12} s={0.55} />
        <Bud x={238} y={344} r={180} s={0.85} palette="blush" />
        <Floret x={262} y={328} s={1} />
      </g>
    </motion.svg>
  );
};

/* ------------------------------------------------------------------ */
/* Ikon garis untuk kisah & acara (digambar dengan pathLength)        */
/* ------------------------------------------------------------------ */

const lineDraw: Variants = {
  hidden: { pathLength: 0, opacity: 0 },
  shown: (i: number = 0) => ({
    pathLength: 1,
    opacity: 1,
    transition: { duration: 1.4, delay: 0.2 + i * 0.15, ease: SILK },
  }),
};

const ICON_PATHS: Record<string, string[]> = {
  pertemuan: [
    'M10 30 L12 46 C 12 50 28 50 28 46 L30 30Z',
    'M30 34 C 36 34 36 42 30 42',
    'M36 30 L38 46 C 38 50 54 50 54 46 L56 30Z',
    'M17 24 C 15 20 19 18 17 14 M23 24 C 21 20 25 18 23 14',
    'M44 24 C 42 20 46 18 44 14 M50 24 C 48 20 52 18 50 14',
  ],
  surat: [
    'M10 20 L54 20 L54 48 L10 48Z',
    'M10 20 L32 36 L54 20',
    'M32 31 C 28 26 23 30 27 34 L32 38 L37 34 C 41 30 36 26 32 31Z',
  ],
  cincin: [
    'M32 54 C 20 54 13 46 13 38 C 13 30 21 24 32 24 C 43 24 51 30 51 38 C 51 46 44 54 32 54Z',
    'M32 49 C 24 49 19 44 19 38 C 19 32 25 29 32 29 C 39 29 45 32 45 38 C 45 44 40 49 32 49Z',
    'M25 24 L29 16 L35 16 L39 24 L32 30Z',
    'M29 16 L32 24 L35 16',
  ],
  janji: [
    'M14 54 L14 30 C 14 18 22 10 32 10 C 42 10 50 18 50 30 L50 54',
    'M24 54 L24 34 C 24 28 27 24 32 24 C 37 24 40 28 40 34 L40 54',
    'M32 18 C 30 15 26 16 27 19 L32 23 L37 19 C 38 16 34 15 32 18Z',
    'M8 54 L56 54',
  ],
  akad: [
    'M24 50 C 15 50 10 44 10 37 C 10 30 16 25 24 25 C 32 25 38 30 38 37 C 38 44 33 50 24 50Z',
    'M40 50 C 31 50 26 44 26 37 C 26 30 32 25 40 25 C 48 25 54 30 54 37 C 54 44 49 50 40 50Z',
    'M20 25 L24 18 L28 25',
    'M32 10 L32 14 M24 12 L26 15 M40 12 L38 15',
  ],
  resepsi: [
    'M22 14 L42 14 L40 30 C 39 36 25 36 24 30Z',
    'M32 35 L32 50 M24 52 L40 52',
    'M14 18 C 10 22 12 28 16 28 M50 18 C 54 22 52 28 48 28',
    'M26 22 L38 22',
  ],
};

export const LineIcon: React.FC<{ name: keyof typeof ICON_PATHS | string; className?: string; color?: string }> = ({
  name,
  className = '',
  color = '#8a6a2e',
}) => (
  <motion.svg
    viewBox="0 0 64 64"
    className={className}
    initial="hidden"
    whileInView="shown"
    viewport={{ once: true }}
    aria-hidden="true"
    fill="none"
    stroke={color}
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {(ICON_PATHS[name] ?? ICON_PATHS.janji).map((d, i) => (
      <motion.path key={i} d={d} variants={lineDraw} custom={i} />
    ))}
  </motion.svg>
);

/* ------------------------------------------------------------------ */
/* Segel lilin dengan monogram                                         */
/* ------------------------------------------------------------------ */

const sealEdge = (() => {
  const pts: string[] = [];
  const n = 36;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r = 30 + (i % 2 ? 1.8 : -1.2) + Math.sin(i * 1.7) * 0.9;
    pts.push(`${(Math.cos(a) * r).toFixed(2)} ${(Math.sin(a) * r).toFixed(2)}`);
  }
  return `M${pts.join(' L')}Z`;
})();

export const WaxSeal: React.FC<{ initials: [string, string]; size?: number }> = ({ initials, size = 76 }) => (
  <svg viewBox="-34 -34 68 68" width={size} height={size} aria-hidden="true">
    <path d={sealEdge} fill="#9e5e62" />
    <circle r="24" fill="#a9686b" />
    <circle r="22" fill="none" stroke="#c98d8c" strokeWidth="0.8" strokeDasharray="1.5 2" />
    <path d="M-20 -10 C -14 -22 0 -26 10 -22" stroke="#d7a3a1" strokeOpacity="0.5" strokeWidth="2" fill="none" strokeLinecap="round" />
    <text
      x="0"
      y="5"
      textAnchor="middle"
      fontFamily="'Pinyon Script', cursive"
      fontSize="20"
      fill="#f6e1dc"
    >
      {initials[0]}
      <tspan fontSize="11" dy="-2" fontFamily="'Cormorant Garamond', serif">&amp;</tspan>
      <tspan dy="2">{initials[1]}</tspan>
    </text>
  </svg>
);
