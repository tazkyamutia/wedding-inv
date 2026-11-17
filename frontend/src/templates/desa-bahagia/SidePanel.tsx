/**
 * Panel samping halaman pratinjau Nusa 3D (desktop).
 *
 * Undangan di kanan adalah desa 3D (WebGL di dalam iframe), jadi panel kiri
 * melanjutkan dunianya sebagai ilustrasi isometrik: pulau berpetak rumput di
 * atas air, rumah beratap merah bata, pelaminan dengan pasangan, pohon,
 * pagar, perahu, dan dermaga. Nama & tanggal memakai gaya sampul yang sama.
 * Tidak bergerak mengikuti kursor.
 */
import React, { useMemo } from 'react';
import './desa-side.css';
import type { InvitationConfig } from '../../types';
import { configToSKData } from '../sekar-kencana/adapter';

/* ---------- proyeksi isometrik ---------- */
const VB_W = 1000;
const VB_H = 900;
const CX = 500;
const CY = 590;
const A = 21; // setengah lebar satu petak
const B = 10.5; // setengah tinggi satu petak
const R = 12; // jari-jari pulau dalam petak
const DEPTH = 36; // tebal tebing pulau

type P3 = [number, number, number?];
const iso = (x: number, y: number, z = 0): [number, number] => [CX + (x - y) * A, CY + (x + y) * B - z];
const pts = (list: P3[]) => list.map(([x, y, z]) => iso(x, y, z ?? 0).map((n) => n.toFixed(1)).join(',')).join(' ');
const quad = (x: number, y: number, w: number, d: number, z = 0) => pts([[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]]);

/* ---------- bangunan & benda ---------- */

const House: React.FC<{ x: number; y: number; w: number; d: number; h?: number; wall: string; roof: string; gable?: boolean }> = ({
  x,
  y,
  w,
  d,
  h = 30,
  wall,
  roof,
  gable,
}) => {
  const rh = 24;
  const x2 = x + w;
  const y2 = y + d;
  const o = 0.35; // emperan atap
  return (
    <g>
      {/* bayangan jatuh ke kanan-bawah */}
      <polygon points={pts([[x + 0.4, y2 + 0.2], [x2 + 1.4, y2 + 0.2], [x2 + 1.4, y + 0.8], [x2, y]])} fill="rgba(24,48,18,.3)" />
      {/* tangga depan */}
      <polygon points={quad(x + w * 0.38, y2, w * 0.28, 0.5, 4)} fill="#c9a77a" />
      {/* dinding depan & samping */}
      <polygon points={pts([[x, y2, 0], [x2, y2, 0], [x2, y2, h], [x, y2, h]])} fill={wall} />
      <polygon points={pts([[x2, y, 0], [x2, y2, 0], [x2, y2, h], [x2, y, h]])} fill={wall} style={{ filter: 'brightness(.74)' }} />
      {/* kaki/fondasi */}
      <polygon points={pts([[x, y2, 0], [x2, y2, 0], [x2, y2, 4], [x, y2, 4]])} fill="#6b4226" />
      <polygon points={pts([[x2, y, 0], [x2, y2, 0], [x2, y2, 4], [x2, y, 4]])} fill="#563519" />
      {/* pintu & jendela berbingkai */}
      <polygon points={pts([[x + w * 0.42, y2, 4], [x + w * 0.62, y2, 4], [x + w * 0.62, y2, h * 0.62], [x + w * 0.42, y2, h * 0.62]])} fill="#3a2415" />
      <polygon points={pts([[x + w * 0.12, y2, h * 0.38], [x + w * 0.32, y2, h * 0.38], [x + w * 0.32, y2, h * 0.7], [x + w * 0.12, y2, h * 0.7]])} fill="#f3dfa6" stroke="#5a341b" strokeWidth="1.5" />
      <polygon points={pts([[x2, y + d * 0.28, h * 0.38], [x2, y + d * 0.62, h * 0.38], [x2, y + d * 0.62, h * 0.7], [x2, y + d * 0.28, h * 0.7]])} fill="#e4c98c" stroke="#4a2a14" strokeWidth="1.5" />
      {gable ? (
        <>
          <polygon points={pts([[x - o, y2 + o, h], [x2 + o, y2 + o, h], [x2 + o, y + d / 2, h + rh], [x - o, y + d / 2, h + rh]])} fill={roof} />
          <polygon points={pts([[x2 + o, y - o, h], [x2 + o, y2 + o, h], [x2 + o, y + d / 2, h + rh]])} fill={roof} style={{ filter: 'brightness(.66)' }} />
          {/* bubungan */}
          <polyline points={pts([[x - o, y + d / 2, h + rh], [x2 + o, y + d / 2, h + rh]])} stroke="rgba(255,236,200,.55)" strokeWidth="2.5" fill="none" />
          {/* bayangan emperan */}
          <polyline points={pts([[x, y2 + 0.02, h - 3], [x2, y2 + 0.02, h - 3]])} stroke="rgba(0,0,0,.22)" strokeWidth="4" />
        </>
      ) : (
        <>
          <polygon points={pts([[x - o, y2 + o, h], [x2 + o, y2 + o, h], [x + w / 2, y + d / 2, h + rh]])} fill={roof} />
          <polygon points={pts([[x2 + o, y - o, h], [x2 + o, y2 + o, h], [x + w / 2, y + d / 2, h + rh]])} fill={roof} style={{ filter: 'brightness(.66)' }} />
          <polyline points={pts([[x2 + o, y2 + o, h], [x + w / 2, y + d / 2, h + rh]])} stroke="rgba(255,236,200,.5)" strokeWidth="2" fill="none" />
          <polyline points={pts([[x, y2 + 0.02, h - 3], [x2, y2 + 0.02, h - 3]])} stroke="rgba(0,0,0,.22)" strokeWidth="4" />
        </>
      )}
    </g>
  );
};

const Tree: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const [sx, sy] = iso(x, y);
  return (
    <g transform={`translate(${sx.toFixed(1)} ${sy.toFixed(1)}) scale(${s})`}>
      <ellipse cx="6" cy="2" rx="15" ry="6" fill="rgba(24,48,18,.3)" />
      <rect x="-3" y="-20" width="6" height="20" fill="#6b4226" />
      <circle cx="0" cy="-32" r="16" fill="#2f7a35" />
      <circle cx="-7" cy="-38" r="11" fill="#43944a" />
      <circle cx="6" cy="-42" r="9" fill="#5aab52" />
      <circle cx="-2" cy="-46" r="5" fill="#7cc46a" />
    </g>
  );
};

const Palm: React.FC<{ x: number; y: number; s?: number; flip?: boolean }> = ({ x, y, s = 1, flip }) => {
  const [sx, sy] = iso(x, y);
  return (
    <g transform={`translate(${sx.toFixed(1)} ${sy.toFixed(1)}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx="8" cy="2" rx="14" ry="5" fill="rgba(24,48,18,.26)" />
      <path d="M0 0 C 2 -20 -3 -36 7 -56" stroke="#7a5230" strokeWidth="5" fill="none" strokeLinecap="round" />
      {[-160, -120, -80, -40, 0, 30].map((a, i) => (
        <path
          key={a}
          d="M7 -56 q 15 -7 28 7"
          stroke={i % 2 ? '#3f8a3c' : '#2f7a35'}
          strokeWidth="5"
          fill="none"
          strokeLinecap="round"
          transform={`rotate(${a} 7 -56)`}
        />
      ))}
      <circle cx="7" cy="-54" r="3" fill="#6b4226" />
    </g>
  );
};

const Fence: React.FC<{ x: number; y: number; len: number; axis?: 'x' | 'y' }> = ({ x, y, len, axis = 'x' }) => {
  const at = (t: number, z: number) => (axis === 'x' ? iso(x + t, y, z) : iso(x, y + t, z));
  const [a1, b1] = at(0, 8);
  const [a2, b2] = at(len, 8);
  const [c1, d1] = at(0, 15);
  const [c2, d2] = at(len, 15);
  return (
    <g stroke="#7a4a26" strokeWidth="2.5" strokeLinecap="round">
      <line x1={a1} y1={b1} x2={a2} y2={b2} />
      <line x1={c1} y1={d1} x2={c2} y2={d2} />
      {Array.from({ length: Math.round(len / 0.75) + 1 }, (_, i) => {
        const [px, py] = at(i * 0.75, 0);
        return <line key={i} x1={px} y1={py} x2={px} y2={py - 19} />;
      })}
    </g>
  );
};

/** Pelaminan: karpet, gapura bunga, untaian lampion, dan pasangan. */
const Pelaminan: React.FC = () => {
  const [lx, ly] = iso(-1.5, 1.7);
  const [rx, ry] = iso(1.7, -1.5);
  const H = 58;
  const arc = (t: number): [number, number] => [lx + (rx - lx) * t, ly - H - Math.sin(Math.PI * t) * 26 + (ry - ly) * t];
  const [bx, by] = iso(0.2, 0.6);
  const [gx, gy] = iso(0.6, 0.2);
  return (
    <g>
      <polygon points={quad(-3, -3, 6, 6)} fill="#e2cc9c" />
      <polygon points={quad(-3, -3, 6, 6)} fill="none" stroke="#c9ad74" strokeWidth="2" />
      <polygon points={quad(-1.8, -1.8, 3.6, 3.6, 2)} fill="#b8432a" />
      <polygon points={quad(-1.4, -1.4, 2.8, 2.8, 2.5)} fill="none" stroke="#e8b954" strokeWidth="1.6" />
      {/* tiang & lengkung */}
      <line x1={lx} y1={ly} x2={lx} y2={ly - H} stroke="#8a5a33" strokeWidth="5" />
      <line x1={rx} y1={ry} x2={rx} y2={ry - H} stroke="#8a5a33" strokeWidth="5" />
      <path d={`M${lx} ${ly - H} Q ${(lx + rx) / 2} ${(ly + ry) / 2 - H - 52} ${rx} ${ry - H}`} stroke="#8a5a33" strokeWidth="5" fill="none" />
      {Array.from({ length: 9 }, (_, i) => {
        const [px, py] = arc(i / 8);
        return <circle key={i} cx={px} cy={py} r={i % 3 === 1 ? 7 : 5.5} fill={['#fff4e2', '#f4a6a0', '#ffd27a'][i % 3]} />;
      })}
      {/* pasangan */}
      <g transform={`translate(${bx} ${by})`}>
        <path d="M-7 0 L0 -26 L7 0 Z" fill="#fff8ec" />
        <circle cx="0" cy="-30" r="5" fill="#e3b48c" />
        <path d="M-5 -33 Q0 -40 5 -33" stroke="#fff8ec" strokeWidth="3" fill="none" />
      </g>
      <g transform={`translate(${gx} ${gy})`}>
        <rect x="-5" y="-25" width="10" height="17" rx="2" fill="#2f3b4a" />
        <rect x="-4.5" y="-9" width="4" height="9" fill="#2f3b4a" />
        <rect x="0.5" y="-9" width="4" height="9" fill="#2f3b4a" />
        <circle cx="0" cy="-30" r="5" fill="#cf9c74" />
      </g>
    </g>
  );
};

const Boat: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx="0" cy="6" rx="34" ry="7" fill="rgba(12,40,56,.35)" />
    <path d="M-30 -4 L30 -4 L22 6 L-22 6 Z" fill="#8a5a33" />
    <path d="M-30 -4 L30 -4 L28 -1 L-28 -1 Z" fill="#b07a46" />
    <line x1="2" y1="-4" x2="2" y2="-38" stroke="#6b4226" strokeWidth="3" />
    <path d="M4 -36 L26 -10 L4 -10 Z" fill="#f8efd6" />
  </g>
);

/** Dermaga kayu menjulur dari tepi kanan pulau. */
const Dock: React.FC = () => {
  const planks = Array.from({ length: 6 }, (_, i) => i);
  return (
    <g>
      {planks.map((i) => (
        <polygon key={i} points={quad(R + i * 0.9, 4.2, 0.8, 1.6, -4)} fill={i % 2 ? '#b07a46' : '#a06c3c'} />
      ))}
      {[0, 2.7, 5.4].map((t) => {
        const [px, py] = iso(R + t, 5.8, -4);
        return <line key={t} x1={px} y1={py} x2={px} y2={py + 14} stroke="#5a3a20" strokeWidth="3" />;
      })}
    </g>
  );
};

/* ---------- ilustrasi pulau ---------- */

const FLOWERS: [number, number, string][] = [
  [-9, -4, '#f4a6a0'],
  [-8.4, -3.2, '#fff4e2'],
  [-4, 6.5, '#ffd27a'],
  [-3.4, 7.2, '#f4a6a0'],
  [5.2, -5, '#fff4e2'],
  [6, -4.4, '#ffd27a'],
  [9, 2.5, '#f4a6a0'],
  [-6.5, 10, '#fff4e2'],
  [2.5, -9.5, '#f4a6a0'],
  [10, -8.5, '#ffd27a'],
];

const Village: React.FC = () => {
  const tiles = useMemo(() => {
    const out: React.ReactElement[] = [];
    for (let i = -R; i < R; i++) for (let j = -R; j < R; j++) out.push(<polygon key={`${i}:${j}`} points={quad(i, j, 1, 1)} fill={(i + j) & 1 ? '#66a03f' : '#6ea845'} />);
    return out;
  }, []);
  const [bot] = [iso(R, R)];
  return (
    <svg className="dbs-village" viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id="dbs-water" cx="50%" cy="55%" r="75%">
          <stop offset="0" stopColor="#5aa0b6" />
          <stop offset=".6" stopColor="#4a8ca3" />
          <stop offset="1" stopColor="#2f6276" />
        </radialGradient>
      </defs>
      <rect width={VB_W} height={VB_H} fill="url(#dbs-water)" />
      {/* riak air */}
      {[
        [110, 150],
        [830, 120],
        [70, 470],
        [910, 430],
        [150, 820],
        [860, 830],
        [300, 250],
        [700, 270],
      ].map(([x, y], i) => (
        <path key={i} d={`M${x} ${y} q 12 -7 24 0 q 12 7 24 0`} stroke="#86bfd0" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity=".55" />
      ))}
      {/* bayangan pulau di air & buih tepi */}
      <polygon points={pts([[-R, R + 1.2, -DEPTH - 6], [R + 1.2, R + 1.2, -DEPTH - 6], [R + 1.2, -R, -DEPTH - 6]])} fill="rgba(18,52,66,.45)" />
      <polygon points={pts([[-R - 0.6, -R - 0.6, -DEPTH + 2], [R + 0.6, -R - 0.6, -DEPTH + 2], [R + 0.6, R + 0.6, -DEPTH + 2], [-R - 0.6, R + 0.6, -DEPTH + 2]])} fill="#a7d4df" opacity=".55" />
      {/* tebing berlapis */}
      <polygon points={pts([[-R, R, 0], [R, R, 0], [R, R, -DEPTH], [-R, R, -DEPTH]])} fill="#7a4f2c" />
      <polygon points={pts([[R, -R, 0], [R, R, 0], [R, R, -DEPTH], [R, -R, -DEPTH]])} fill="#5e3c21" />
      <polygon points={pts([[-R, R, -DEPTH * 0.55], [R, R, -DEPTH * 0.55], [R, R, -DEPTH], [-R, R, -DEPTH]])} fill="#8e6239" />
      <polygon points={pts([[R, -R, -DEPTH * 0.55], [R, R, -DEPTH * 0.55], [R, R, -DEPTH], [R, -R, -DEPTH]])} fill="#704a29" />
      <polygon points={pts([[-R, R, 0], [R, R, 0], [R, R, -7], [-R, R, -7]])} fill="#4b8530" />
      <polygon points={pts([[R, -R, 0], [R, R, 0], [R, R, -7], [R, -R, -7]])} fill="#3b6e25" />
      {/* petak rumput */}
      {tiles}
      {/* jalan setapak bersilang */}
      <polygon points={quad(-1, -R, 2, 2 * R)} fill="#c7b38a" />
      <polygon points={quad(-R, -1, 2 * R, 2)} fill="#c7b38a" />
      <polygon points={quad(-1, -R, 2, 2 * R)} fill="none" stroke="#b39b6e" strokeWidth="1.2" />
      <polygon points={quad(-R, -1, 2 * R, 2)} fill="none" stroke="#b39b6e" strokeWidth="1.2" />
      {/* bunga di rumput */}
      {FLOWERS.map(([x, y, c], i) => {
        const [fx, fy] = iso(x, y);
        return <circle key={i} cx={fx} cy={fy} r="3.2" fill={c} />;
      })}
      <Dock />
      <Pelaminan />
      {/* rumah (urut dari belakang ke depan) */}
      <House x={-10} y={-10} w={3.6} d={3} wall="#9a5b32" roof="#c9572e" />
      <House x={4.5} y={-10.5} w={4} d={3.2} wall="#a8683a" roof="#b9492a" gable />
      <House x={-11} y={-4.8} w={3} d={2.8} wall="#8f5530" roof="#d0663a" />
      <House x={8} y={-4.6} w={3.2} d={3} wall="#9a5b32" roof="#c9572e" gable />
      <House x={-10.4} y={4.4} w={3.6} d={3} wall="#a8683a" roof="#b9492a" gable />
      <House x={5} y={5.2} w={4} d={3.4} wall="#9a5b32" roof="#d0663a" />
      <House x={-4.6} y={7.6} w={3.2} d={2.8} wall="#8f5530" roof="#c9572e" />
      {/* pagar */}
      <Fence x={-11.6} y={-1.6} len={4.6} />
      <Fence x={4.4} y={2} len={5.8} />
      <Fence x={2} y={-11.5} len={4.6} axis="y" />
      {/* pohon */}
      <Tree x={-5.5} y={-11} />
      <Tree x={-11.4} y={1.6} s={0.9} />
      <Tree x={11} y={-9.5} s={0.95} />
      <Tree x={2.8} y={9.8} s={0.9} />
      <Tree x={-3.4} y={-6.4} s={0.8} />
      <Tree x={8.6} y={9.6} s={0.85} />
      <Palm x={11} y={11} />
      <Palm x={-11.2} y={10.6} s={0.9} flip />
      <Palm x={11.2} y={1.4} s={0.85} />
      <Palm x={-6.4} y={3} s={0.8} flip />
      {/* perahu */}
      <Boat x={bot[0] - 330} y={bot[1] - 20} />
    </svg>
  );
};

export const DesaSidePanel: React.FC<{ config: InvitationConfig }> = ({ config }) => {
  const data = useMemo(() => configToSKData(config), [config]);
  const [yy, mm, dd] = (data.acara[0]?.tanggal || data.waktuUtama.slice(0, 10)).split('-');

  return (
    <div className="dbs-root">
      <Village />
      <div className="dbs-shade" aria-hidden="true" />
      <div className="dbs-text">
        <h1 className="dbs-names">
          <span>{data.wanita.namaPanggilan}</span>
          <span className="amp">&amp;</span>
          <span>{data.pria.namaPanggilan}</span>
        </h1>
        {dd && (
          <p className="dbs-date">
            {dd} <b>·</b> {mm} <b>·</b> {yy?.slice(2)}
          </p>
        )}
      </div>
    </div>
  );
};

export default DesaSidePanel;
