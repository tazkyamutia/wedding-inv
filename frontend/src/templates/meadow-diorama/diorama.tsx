/**
 * Diorama kertas berlapis untuk template Meadow Diorama.
 *
 * Setiap lapisan (langit, awan, bukit jauh, bukit tengah, padang depan)
 * adalah SVG tersendiri dengan bayangan jatuh, sehingga tampak seperti
 * potongan kertas pop-up. Lapisan bergeser dengan kecepatan berbeda
 * mengikuti gulir (--md-sy) dan pointer (--md-mx, --md-my) untuk efek paralaks.
 */
import React from 'react';

export type DioramaTone = 'day' | 'dusk';

const TONES: Record<DioramaTone, Record<string, string>> = {
  day: {
    sky1: '#DCEFF0', sky2: '#F6EEDC', sun: '#F6D98B', cloud: '#FFFDF7',
    far: '#B9D3B4', mid: '#8FB08A', near: '#6E9468', front: '#4F7550', path: '#F1E3C4',
  },
  dusk: {
    sky1: '#F4C9B5', sky2: '#F9E6CF', sun: '#F7B48A', cloud: '#FFF4EA',
    far: '#C9B7B8', mid: '#9AA78E', near: '#738A6A', front: '#4E6A4C', path: '#EED9BC',
  },
};

const Layer: React.FC<{ depth: number; className?: string; children: React.ReactNode }> = ({ depth, className = '', children }) => (
  <div className={`md-layer ${className}`} style={{ '--d': depth } as React.CSSProperties}>
    {children}
  </div>
);

/** Bunga kertas kecil. */
const Flower: React.FC<{ x: number; y: number; c: string; s?: number }> = ({ x, y, c, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 0 V14" stroke="#3E5E40" strokeWidth="1.6" />
    {[0, 72, 144, 216, 288].map((a) => (
      <ellipse key={a} cx="0" cy="-4" rx="3.2" ry="4.6" fill={c} transform={`rotate(${a})`} />
    ))}
    <circle r="2.4" fill="#F6D98B" />
  </g>
);

const Tree: React.FC<{ x: number; y: number; s?: number; c?: string }> = ({ x, y, s = 1, c = '#5E8A5C' }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x="-1.6" y="0" width="3.2" height="14" rx="1" fill="#7A5A3E" />
    <path d="M0 -26 C14 -24 16 -4 0 2 C-16 -4 -14 -24 0 -26Z" fill={c} />
    <path d="M0 -26 C6 -24 9 -14 6 -6" stroke="#ffffff55" strokeWidth="1.4" fill="none" />
  </g>
);

export const Diorama: React.FC<{ tone?: DioramaTone; className?: string; withCouple?: boolean }> = ({ tone = 'day', className = '', withCouple = true }) => {
  const c = TONES[tone];
  return (
    <div className={`md-diorama ${className}`} aria-hidden="true">
      {/* langit */}
      <div className="md-sky" style={{ background: `linear-gradient(to bottom, ${c.sky1} 0%, ${c.sky2} 78%)` }} />

      {/* matahari & awan */}
      <Layer depth={0.15} className="md-sun-layer">
        <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
          <circle cx="292" cy="92" r="40" fill={c.sun} opacity=".9" />
          <circle cx="292" cy="92" r="58" fill={c.sun} opacity=".25" />
        </svg>
      </Layer>
      <Layer depth={0.25} className="md-cloud-layer">
        <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
          <g className="md-cloud" fill={c.cloud}>
            <path d="M40 92 a18 18 0 0 1 30 -12 a22 22 0 0 1 40 6 a14 14 0 0 1 12 20 h-90 a12 12 0 0 1 8 -14z" />
          </g>
          <g className="md-cloud md-cloud-slow" fill={c.cloud} opacity=".85">
            <path d="M228 150 a14 14 0 0 1 24 -8 a18 18 0 0 1 32 6 a11 11 0 0 1 9 15 h-72 a10 10 0 0 1 7 -13z" />
          </g>
        </svg>
      </Layer>

      {/* bukit jauh */}
      <Layer depth={0.35}>
        <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice">
          <path d="M-20 200 C40 150 90 160 140 180 S240 140 300 162 S390 150 430 170 V320 H-20Z" fill={c.far} />
          <Tree x={70} y={170} s={0.55} c="#9CBF96" />
          <Tree x={84} y={174} s={0.45} c="#9CBF96" />
          <Tree x={330} y={160} s={0.5} c="#9CBF96" />
        </svg>
      </Layer>

      {/* bukit tengah + pondok */}
      <Layer depth={0.55}>
        <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice">
          <path d="M-20 228 C60 196 120 204 190 222 S310 196 430 214 V320 H-20Z" fill={c.mid} />
          <g transform="translate(300 192)">
            <rect x="0" y="8" width="34" height="22" fill="#FBF5E9" />
            <path d="M-4 10 L17 -8 L38 10Z" fill="#C9866B" />
            <rect x="13" y="16" width="8" height="14" fill="#8C6A4E" />
            <rect x="4" y="13" width="6" height="6" fill="#CFE6EA" />
            <rect x="25" y="13" width="6" height="6" fill="#CFE6EA" />
          </g>
          <Tree x={40} y={210} s={0.8} />
          <Tree x={58} y={214} s={0.65} />
          <Tree x={262} y={206} s={0.7} />
        </svg>
      </Layer>

      {/* padang depan + jalan setapak */}
      <Layer depth={0.8}>
        <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice">
          <path d="M-20 252 C70 232 150 238 210 246 S330 236 430 244 V320 H-20Z" fill={c.near} />
          <path d="M196 300 C190 280 214 266 200 248 C196 244 206 242 212 246 C228 262 214 282 226 300Z" fill={c.path} opacity=".85" />
          {withCouple && (
            <g transform="translate(200 236)">
              {/* gapura bunga */}
              <path d="M-36 20 V-18 A36 36 0 0 1 36 -18 V20" fill="none" stroke="#7A5A3E" strokeWidth="3" />
              {[180, 155, 130, 105, 75, 50, 25, 0].map((deg, i) => {
                const a = (deg * Math.PI) / 180;
                return <circle key={deg} cx={36 * Math.cos(a)} cy={-18 - 36 * Math.sin(a)} r="5" fill={i % 2 ? '#F2B9A0' : '#FFFDF7'} />;
              })}
              <circle cx={-36} cy={2} r="4.4" fill="#F2B9A0" />
              <circle cx={36} cy={2} r="4.4" fill="#FFFDF7" />
              {/* pengantin */}
              <g className="md-sway">
                <circle cx="-9" cy="-6" r="4.2" fill="#E8B996" />
                <path d="M-9 -2 L-17 20 H-1Z" fill="#FFFDF7" />
                <path d="M-13 -9 C-9 -13 -5 -11 -4 -6" stroke="#FFFDF7" strokeWidth="2.4" fill="none" />
              </g>
              <g className="md-sway md-sway-alt">
                <circle cx="9" cy="-7" r="4.2" fill="#D9A27E" />
                <rect x="4.5" y="-3" width="9" height="15" rx="2" fill="#2F4A36" />
                <rect x="5" y="12" width="3.4" height="8" fill="#2F4A36" />
                <rect x="9.6" y="12" width="3.4" height="8" fill="#2F4A36" />
              </g>
            </g>
          )}
        </svg>
      </Layer>

      {/* rumput & bunga paling depan */}
      <Layer depth={1.1} className="md-front">
        <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice">
          <path d="M-20 274 C60 262 140 268 200 272 S330 262 430 268 V320 H-20Z" fill={c.front} />
          <Flower x={36} y={262} c="#F2B9A0" s={1.1} />
          <Flower x={64} y={268} c="#FFFDF7" />
          <Flower x={92} y={264} c="#F6D98B" s={0.9} />
          <Flower x={312} y={262} c="#FFFDF7" s={1.1} />
          <Flower x={340} y={268} c="#F2B9A0" />
          <Flower x={368} y={262} c="#F6D98B" s={0.9} />
        </svg>
      </Layer>
    </div>
  );
};

/** Ikon kecil untuk tiap babak kisah cinta. */
export const StoryIcon: React.FC<{ i: number }> = ({ i }) => {
  const k = i % 4;
  return (
    <svg viewBox="0 0 40 40" className="md-story-icon" aria-hidden="true">
      {k === 0 && (
        <g fill="none" stroke="#2F4A36" strokeWidth="2" strokeLinecap="round">
          <path d="M12 28 C10 18 18 10 28 10 C28 20 22 28 12 28Z" fill="#B9D3B4" />
          <path d="M12 28 L22 18" />
        </g>
      )}
      {k === 1 && (
        <g fill="none" stroke="#2F4A36" strokeWidth="2" strokeLinejoin="round">
          <rect x="9" y="12" width="22" height="16" rx="2" fill="#FBF5E9" />
          <path d="M9 13 L20 22 L31 13" />
        </g>
      )}
      {k === 2 && (
        <g fill="none" stroke="#2F4A36" strokeWidth="2">
          <circle cx="20" cy="23" r="8" />
          <path d="M16 12 L20 8 L24 12 L20 15Z" fill="#F6D98B" />
        </g>
      )}
      {k === 3 && <path d="M20 30 C8 22 8 12 15 11 C18 11 20 14 20 14 C20 14 22 11 25 11 C32 12 32 22 20 30Z" fill="#F2B9A0" stroke="#2F4A36" strokeWidth="2" />}
    </svg>
  );
};
