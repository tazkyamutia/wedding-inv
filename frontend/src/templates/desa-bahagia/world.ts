/**
 * Tata letak desa (satuan dunia three.js, bidang XZ, Y ke atas).
 * Dipakai bersama oleh scene (penempatan objek) dan logika gerak
 * (tabrakan), supaya keduanya selalu sinkron.
 */
import { SKSectionKey } from '../sekar-kencana/data';

export type StationId = 'sambutan' | 'pelaminan' | 'acara' | 'galeri' | 'rsvp' | 'ucapan' | 'kado';

export interface StationDef {
  id: StationId;
  label: string;
  /** Pusat objek stasiun. */
  pos: [number, number];
  /** Titik pijak tamu (lingkaran emas) — tempat panel terbuka. */
  pad: [number, number];
  /** Section editor yang menyalakan/mematikan stasiun ini. */
  sections: SKSectionKey[];
}

export const STATIONS: StationDef[] = [
  { id: 'sambutan', label: 'Papan Sambutan', pos: [-3, 1], pad: [-1.6, 2.2], sections: [] },
  { id: 'pelaminan', label: 'Pelaminan', pos: [0, -9.5], pad: [0, -6], sections: ['couple'] },
  { id: 'acara', label: 'Balai Acara', pos: [9.5, -2.5], pad: [6.4, -1], sections: ['events', 'countdown'] },
  { id: 'galeri', label: 'Galeri Kenangan', pos: [-8, 6], pad: [-6, 4.4], sections: ['gallery', 'loveStory'] },
  { id: 'rsvp', label: 'Meja RSVP', pos: [5.5, 8.5], pad: [4, 6.6], sections: ['rsvp'] },
  { id: 'ucapan', label: 'Kotak Ucapan', pos: [-1.5, 11], pad: [-1.5, 9.2], sections: ['wishes'] },
  { id: 'kado', label: 'Kado Digital', pos: [12, 9], pad: [10, 7.4], sections: ['gift'] },
];

export const SPAWN: [number, number] = [1.5, 3];

/** Setengah lebar pulau; tamu dibatasi sedikit di dalamnya. */
export const HALF = 22;
export const WALK_LIMIT = HALF - 1.2;

/** Sungai mengalir sepanjang sumbu Z di sisi barat. */
export const RIVER = { x0: -16.5, x1: -12.5 };
export const BRIDGE = { z0: -1.6, z1: 1.6 };

export type HouseKind = 'joglo' | 'gable' | 'limasan';
export interface HouseDef {
  pos: [number, number];
  rot: number;
  kind: HouseKind;
  w: number;
  d: number;
  wall: string;
  roof: string;
}

export const HOUSES: HouseDef[] = [
  { pos: [-7, -13], rot: 0, kind: 'limasan', w: 5, d: 4, wall: '#9A5B32', roof: '#C9572E' },
  { pos: [12, -13], rot: Math.PI / 2, kind: 'gable', w: 5, d: 4, wall: '#A8683A', roof: '#B9492A' },
  { pos: [17, -4], rot: -Math.PI / 2, kind: 'gable', w: 4.4, d: 3.6, wall: '#8F5530', roof: '#C9572E' },
  { pos: [16.5, 16], rot: Math.PI, kind: 'limasan', w: 5, d: 4, wall: '#9A5B32', roof: '#D0663A' },
  { pos: [-9.5, 16.5], rot: Math.PI, kind: 'gable', w: 4.6, d: 3.6, wall: '#A8683A', roof: '#B9492A' },
  { pos: [-19.3, -10], rot: Math.PI / 2, kind: 'limasan', w: 4, d: 3.4, wall: '#8F5530', roof: '#C9572E' },
  { pos: [-19.3, 9], rot: Math.PI / 2, kind: 'gable', w: 4, d: 3.4, wall: '#9A5B32', roof: '#D0663A' },
];

/** Generator acak berbenih, supaya dekorasi selalu di posisi sama. */
export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface TreeDef {
  pos: [number, number];
  kind: 'palm' | 'round' | 'bush';
  s: number;
  rot: number;
}

const blocked = (x: number, z: number, margin: number) => {
  if (x > RIVER.x0 - 0.8 && x < RIVER.x1 + 0.8) return true;
  if (Math.abs(x) < 9 && Math.abs(z) < 7) return true; // alun-alun
  for (const s of STATIONS) {
    if (Math.hypot(x - s.pos[0], z - s.pos[1]) < 3.2 + margin) return true;
    if (Math.hypot(x - s.pad[0], z - s.pad[1]) < 1.8 + margin) return true;
  }
  for (const h of HOUSES) {
    if (Math.hypot(x - h.pos[0], z - h.pos[1]) < Math.max(h.w, h.d) * 0.7 + margin) return true;
  }
  return false;
};

function buildTrees(): TreeDef[] {
  const rnd = seeded(20270214);
  const out: TreeDef[] = [];
  let guard = 0;
  while (out.length < 46 && guard++ < 3000) {
    const x = (rnd() * 2 - 1) * (HALF - 1);
    const z = (rnd() * 2 - 1) * (HALF - 1);
    // lebih rapat di tepi pulau
    const edge = Math.max(Math.abs(x), Math.abs(z)) / HALF;
    if (rnd() > edge * 1.15 + 0.08) continue;
    if (blocked(x, z, 0.4)) continue;
    if (out.some(t => Math.hypot(t.pos[0] - x, t.pos[1] - z) < 2.1)) continue;
    const r = rnd();
    out.push({ pos: [x, z], kind: r < 0.45 ? 'palm' : r < 0.75 ? 'round' : 'bush', s: 0.8 + rnd() * 0.45, rot: rnd() * Math.PI * 2 });
  }
  return out;
}

export const TREES = buildTrees();

export interface Circle {
  x: number;
  z: number;
  r: number;
}

/** Penghalang gerak tamu. */
export const COLLIDERS: Circle[] = [
  ...HOUSES.map(h => ({ x: h.pos[0], z: h.pos[1], r: Math.max(h.w, h.d) * 0.62 })),
  ...TREES.filter(t => t.kind !== 'bush').map(t => ({ x: t.pos[0], z: t.pos[1], r: 0.45 * t.s })),
  { x: 0, z: -10.2, r: 3.1 }, // pelaminan
  { x: 9.5, z: -2.5, r: 2.7 }, // balai
  { x: -8, z: 6.3, r: 1.3 }, // galeri
  { x: 5.5, z: 8.6, r: 1.3 }, // meja rsvp
  { x: -1.5, z: 11.2, r: 0.6 }, // kotak surat
  { x: 12.2, z: 9.2, r: 1.2 }, // kado
  { x: -3, z: 1, r: 0.5 }, // papan sambutan
];

export function walkable(x: number, z: number, r = 0.4): boolean {
  if (Math.abs(x) > WALK_LIMIT || Math.abs(z) > WALK_LIMIT) return false;
  const onBridge = z > BRIDGE.z0 + r && z < BRIDGE.z1 - r;
  if (!onBridge && x > RIVER.x0 - r && x < RIVER.x1 + r) return false;
  for (const c of COLLIDERS) {
    const dx = x - c.x;
    const dz = z - c.z;
    if (dx * dx + dz * dz < (c.r + r) * (c.r + r)) return false;
  }
  return true;
}
