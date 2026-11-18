/**
 * Desa isometrik low-poly untuk template "Desa Bahagia 3D".
 * Semua bentuk dibangun dari primitif three.js (tanpa aset gambar),
 * dengan shading datar supaya terasa seperti diorama mainan.
 */
import React, { MutableRefObject, useMemo, useRef } from 'react';
import { Canvas, ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import {
  BRIDGE,
  HALF,
  HOUSES,
  HouseDef,
  RIVER,
  SPAWN,
  STATIONS,
  StationDef,
  StationId,
  TREES,
  TreeDef,
  seeded,
  walkable,
} from './world';

/* ------------------------------------------------------------------ */
/* Palet                                                               */
/* ------------------------------------------------------------------ */
const C = {
  grass: '#8BC45A',
  grassDark: '#6FA845',
  dirt: '#9B6A3C',
  dirtDark: '#7A4F2B',
  sand: '#E8D39C',
  sandDark: '#D9BF83',
  stone: '#D8C9A8',
  stoneDark: '#B8A684',
  water: '#38C1D3',
  wood: '#8A5A33',
  woodDark: '#5E3A1E',
  leaf: '#4FA046',
  leafLight: '#6CBF4F',
  trunk: '#8C6239',
  gold: '#E8B954',
  cream: '#F8EFD6',
  white: '#FFFDF6',
};

/** Material datar bersama (di-cache per warna). */
const matCache = new Map<string, THREE.MeshStandardMaterial>();
function mat(color: string, opts: Partial<THREE.MeshStandardMaterialParameters> = {}) {
  const key = color + JSON.stringify(opts);
  let m = matCache.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.92, metalness: 0, ...opts });
    matCache.set(key, m);
  }
  return m;
}

type V3 = [number, number, number];

const Box: React.FC<{ p?: V3; s: V3; c: string; r?: V3; shadow?: boolean }> = ({ p = [0, 0, 0], s, c, r, shadow = true }) => (
  <mesh position={p} rotation={r} material={mat(c)} castShadow={shadow} receiveShadow>
    <boxGeometry args={s} />
  </mesh>
);

/* ------------------------------------------------------------------ */
/* Tanah, alun-alun, sungai, jembatan                                  */
/* ------------------------------------------------------------------ */
const Ground: React.FC<{ onGround: (x: number, z: number) => void }> = ({ onGround }) => {
  const tiles = useMemo(() => {
    const rnd = seeded(7);
    const out: { x: number; z: number; w: number; d: number; c: string }[] = [];
    for (let i = 0; i < 70; i++) {
      const x = (rnd() * 2 - 1) * 8.4;
      const z = (rnd() * 2 - 1) * 6.4;
      out.push({ x, z, w: 0.5 + rnd() * 0.7, d: 0.5 + rnd() * 0.7, c: rnd() > 0.5 ? C.sandDark : C.stone });
    }
    return out;
  }, []);
  const grassTufts = useMemo(() => {
    const rnd = seeded(99);
    const out: [number, number, number][] = [];
    for (let i = 0; i < 120; i++) {
      const x = (rnd() * 2 - 1) * (HALF - 0.6);
      const z = (rnd() * 2 - 1) * (HALF - 0.6);
      if (Math.abs(x) < 9.5 && Math.abs(z) < 7.5) continue;
      if (x > RIVER.x0 - 0.3 && x < RIVER.x1 + 0.3) continue;
      out.push([x, z, 0.5 + rnd() * 0.6]);
    }
    return out;
  }, []);

  const click = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onGround(e.point.x, e.point.z);
  };

  const riverW = RIVER.x1 - RIVER.x0;
  const riverX = (RIVER.x0 + RIVER.x1) / 2;
  return (
    <group>
      {/* pulau: rumput + tebing tanah */}
      <mesh position={[0, -0.5, 0]} receiveShadow material={mat(C.grass)} onClick={click}>
        <boxGeometry args={[HALF * 2, 1, HALF * 2]} />
      </mesh>
      <Box p={[0, -1.6, 0]} s={[HALF * 2 - 0.4, 1.2, HALF * 2 - 0.4]} c={C.dirt} shadow={false} />
      <Box p={[0, -2.6, 0]} s={[HALF * 2 - 1.4, 0.9, HALF * 2 - 1.4]} c={C.dirtDark} shadow={false} />

      {/* alun-alun berpasir */}
      <mesh position={[0, 0.01, 0]} receiveShadow material={mat(C.sand)} onClick={click}>
        <boxGeometry args={[19, 0.04, 15]} />
      </mesh>
      {tiles.map((t, i) => (
        <Box key={i} p={[t.x, 0.04, t.z]} s={[t.w, 0.03, t.d]} c={t.c} shadow={false} />
      ))}
      {/* jalan setapak ke tiap stasiun */}
      {[
        { p: [0, -8.2] as [number, number], s: [3, 3.2] as [number, number] },
        { p: [-4.2, 7.6], s: [3, 2] },
        { p: [-1.5, 8.5], s: [2.4, 2.4] },
        { p: [4.6, 7.3], s: [2.6, 1.8] },
        { p: [10, 7.4], s: [3, 2] },
        { p: [7.8, 7.4], s: [3.4, 1.6] },
        { p: [-11.2, 0], s: [4.4, 3.2] },
        { p: [-18.8, 0], s: [4, 3.2] },
      ].map((r, i) => (
        <mesh key={i} position={[r.p[0], 0.012, r.p[1]]} receiveShadow material={mat(C.sand)} onClick={click}>
          <boxGeometry args={[r.s[0], 0.04, r.s[1]]} />
        </mesh>
      ))}

      {/* rumput kecil */}
      {grassTufts.map(([x, z, s], i) => (
        <mesh key={i} position={[x, 0.12 * s, z]} material={mat(i % 3 ? C.grassDark : C.leafLight)} scale={s}>
          <coneGeometry args={[0.16, 0.34, 4]} />
        </mesh>
      ))}

      {/* sungai */}
      <Box p={[riverX, -0.35, 0]} s={[riverW, 0.7, HALF * 2 + 0.02]} c={C.stoneDark} shadow={false} />
      <mesh position={[riverX, -0.22, 0]} receiveShadow>
        <boxGeometry args={[riverW - 0.2, 0.06, HALF * 2 + 0.04]} />
        <meshStandardMaterial color={C.water} roughness={0.25} metalness={0.05} transparent opacity={0.92} />
      </mesh>
      {/* tepian batu */}
      {[RIVER.x0 - 0.15, RIVER.x1 + 0.15].map((x, i) => (
        <Box key={i} p={[x, 0.08, 0]} s={[0.3, 0.2, HALF * 2]} c={C.stone} shadow={false} />
      ))}
      <Ripples />

      {/* jembatan batu melengkung */}
      <group position={[riverX, 0, 0]}>
        {[-1.7, -0.85, 0, 0.85, 1.7].map((x, i) => {
          const y = 0.18 + (1 - Math.abs(x) / 2.2) * 0.32;
          return <Box key={i} p={[x, y, 0]} s={[0.92, 0.22, BRIDGE.z1 - BRIDGE.z0]} c={i % 2 ? C.stone : '#E3D6B6'} />;
        })}
        {[BRIDGE.z0 - 0.08, BRIDGE.z1 + 0.08].map((z, i) => (
          <group key={i}>
            {[-2.1, 0, 2.1].map(x => (
              <Box key={x} p={[x, 0.55 + (x === 0 ? 0.3 : 0), z]} s={[0.36, 0.7 + (x === 0 ? 0.3 : 0), 0.36]} c={C.stoneDark} />
            ))}
            <Box p={[-1.05, 0.72, z]} s={[2.1, 0.16, 0.2]} c={C.stone} r={[0, 0, 0.12]} />
            <Box p={[1.05, 0.72, z]} s={[2.1, 0.16, 0.2]} c={C.stone} r={[0, 0, -0.12]} />
          </group>
        ))}
      </group>
    </group>
  );
};

/** Riak air berkilau yang mengalir. */
const Ripples: React.FC = () => {
  const ref = useRef<THREE.Group>(null);
  const items = useMemo(() => {
    const rnd = seeded(3);
    return Array.from({ length: 22 }, () => ({
      x: RIVER.x0 + 0.5 + rnd() * (RIVER.x1 - RIVER.x0 - 1),
      z: (rnd() * 2 - 1) * HALF,
      w: 0.4 + rnd() * 0.6,
    }));
  }, []);
  useFrame((_, dt) => {
    const g = ref.current;
    if (!g) return;
    g.children.forEach(c => {
      c.position.z += dt * 0.9;
      if (c.position.z > HALF) c.position.z = -HALF;
    });
  });
  return (
    <group ref={ref}>
      {items.map((r, i) => (
        <mesh key={i} position={[r.x, -0.18, r.z]} material={mat('#BFF3F7', { roughness: 0.3 })}>
          <boxGeometry args={[0.06, 0.02, r.w]} />
        </mesh>
      ))}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Rumah                                                               */
/* ------------------------------------------------------------------ */
const House: React.FC<{ h: HouseDef }> = ({ h }) => {
  const { w, d } = h;
  const wallH = 1.7;
  return (
    <group position={[h.pos[0], 0, h.pos[1]]} rotation={[0, h.rot, 0]}>
      {/* umpak batu */}
      <Box p={[0, 0.25, 0]} s={[w + 0.3, 0.5, d + 0.3]} c={C.stone} />
      {/* dinding kayu */}
      <Box p={[0, 0.5 + wallH / 2, 0]} s={[w, wallH, d]} c={h.wall} />
      {/* tiang sudut */}
      {[
        [-w / 2, -d / 2],
        [w / 2, -d / 2],
        [-w / 2, d / 2],
        [w / 2, d / 2],
      ].map(([x, z], i) => (
        <Box key={i} p={[x, 0.5 + wallH / 2, z]} s={[0.22, wallH + 0.05, 0.22]} c={C.woodDark} />
      ))}
      {/* pintu & jendela di sisi depan (+z) */}
      <Box p={[0, 1.15, d / 2 + 0.02]} s={[0.8, 1.3, 0.06]} c={C.woodDark} />
      <Box p={[-w / 2 + 0.85, 1.35, d / 2 + 0.02]} s={[0.8, 0.6, 0.06]} c="#F3D27A" />
      <Box p={[w / 2 - 0.85, 1.35, d / 2 + 0.02]} s={[0.8, 0.6, 0.06]} c="#F3D27A" />
      {[-w / 2 + 0.85, w / 2 - 0.85].map(x => (
        <Box key={x} p={[x, 1.35, d / 2 + 0.05]} s={[0.06, 0.6, 0.04]} c={C.woodDark} />
      ))}
      {/* anak tangga */}
      <Box p={[0, 0.12, d / 2 + 0.45]} s={[1.2, 0.24, 0.5]} c={C.stoneDark} />
      <Roof h={h} y={0.5 + wallH} />
    </group>
  );
};

const Roof: React.FC<{ h: HouseDef; y: number }> = ({ h, y }) => {
  const { w, d, roof } = h;
  // atap pelana: prisma segitiga (dibuat selalu agar urutan hook stabil)
  const shape = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-(d / 2 + 0.5), 0);
    s.lineTo(d / 2 + 0.5, 0);
    s.lineTo(0, 1.6);
    s.closePath();
    return s;
  }, [d]);
  if (h.kind === 'gable') {
    return (
      <group position={[-(w / 2 + 0.35), y, 0]} rotation={[0, Math.PI / 2, 0]}>
        <mesh material={mat(roof)} castShadow receiveShadow>
          <extrudeGeometry args={[shape, { depth: w + 0.7, bevelEnabled: false }]} />
        </mesh>
        {/* lis bubungan */}
        <Box p={[0, 1.6, (w + 0.7) / 2]} s={[0.18, 0.14, w + 0.8]} c="#8E3A1F" />
      </group>
    );
  }
  const base = Math.max(w, d) * 0.82 + 0.5;
  if (h.kind === 'joglo') {
    return (
      <group position={[0, y, 0]}>
        <group position={[0, 0.55, 0]} scale={[1, 1, d / w]}>
          <mesh rotation={[0, Math.PI / 4, 0]} material={mat(roof)} castShadow>
            <coneGeometry args={[base, 1.1, 4, 1, true]} />
          </mesh>
        </group>
        <group position={[0, 1.6, 0]} scale={[1, 1, d / w]}>
          <mesh rotation={[0, Math.PI / 4, 0]} material={mat(roof)} castShadow>
            <coneGeometry args={[base * 0.55, 1.6, 4]} />
          </mesh>
        </group>
      </group>
    );
  }
  // limasan: limas dengan bubungan
  return (
    <group position={[0, y, 0]}>
      <group position={[0, 0.8, 0]} scale={[w / d, 1, 1]}>
        <mesh rotation={[0, Math.PI / 4, 0]} material={mat(roof)} castShadow receiveShadow>
          <coneGeometry args={[(d / 2 + 0.5) * Math.SQRT2, 1.6, 4]} />
        </mesh>
      </group>
      <Box p={[0, 1.55, 0]} s={[w * 0.35, 0.14, 0.16]} c="#8E3A1F" />
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Pohon & semak                                                       */
/* ------------------------------------------------------------------ */
const Palm: React.FC<{ s?: number; rot?: number }> = ({ s = 1, rot = 0 }) => {
  const ref = useRef<THREE.Group>(null);
  const phase = useMemo(() => Math.random() * 10, []);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.z = Math.sin(clock.elapsedTime * 1.1 + phase) * 0.05;
  });
  return (
    <group scale={s} rotation={[0, rot, 0]}>
      {[0, 1, 2, 3, 4].map(i => (
        <mesh key={i} position={[i * 0.06, 0.35 + i * 0.62, 0]} rotation={[0, 0, -0.05]} material={mat(i % 2 ? C.trunk : '#7A5530')} castShadow>
          <cylinderGeometry args={[0.15 - i * 0.012, 0.18 - i * 0.012, 0.64, 6]} />
        </mesh>
      ))}
      <group ref={ref} position={[0.3, 3.3, 0]}>
        {Array.from({ length: 7 }, (_, i) => {
          const a = (i / 7) * Math.PI * 2;
          return (
            <group key={i} rotation={[0, a, 0]}>
              <mesh position={[0.75, -0.18, 0]} rotation={[0, 0, -0.45]} material={mat(i % 2 ? C.leaf : C.leafLight)} castShadow>
                <boxGeometry args={[1.6, 0.06, 0.42]} />
              </mesh>
            </group>
          );
        })}
        <mesh material={mat('#6B4A2A')}>
          <sphereGeometry args={[0.2, 6, 5]} />
        </mesh>
      </group>
    </group>
  );
};

const RoundTree: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <group scale={s}>
    <mesh position={[0, 0.7, 0]} material={mat(C.trunk)} castShadow>
      <cylinderGeometry args={[0.16, 0.22, 1.4, 6]} />
    </mesh>
    <mesh position={[0, 1.9, 0]} material={mat(C.leaf)} castShadow>
      <icosahedronGeometry args={[1.05, 0]} />
    </mesh>
    <mesh position={[0.35, 2.5, 0.2]} material={mat(C.leafLight)} castShadow>
      <icosahedronGeometry args={[0.6, 0]} />
    </mesh>
  </group>
);

const FLOWER = ['#FFFFFF', '#F2A7C3', '#F6D55C', '#E86A6A'];
const Bush: React.FC<{ s?: number; seed?: number }> = ({ s = 1, seed = 1 }) => {
  const flowers = useMemo(() => {
    const rnd = seeded(seed);
    return Array.from({ length: 5 }, () => ({
      p: [(rnd() - 0.5) * 1.1, 0.45 + rnd() * 0.45, (rnd() - 0.5) * 1.1] as V3,
      c: FLOWER[Math.floor(rnd() * FLOWER.length)],
    }));
  }, [seed]);
  return (
    <group scale={s}>
      <mesh position={[0, 0.4, 0]} material={mat(C.leaf)} castShadow>
        <icosahedronGeometry args={[0.6, 0]} />
      </mesh>
      <mesh position={[0.45, 0.3, 0.2]} material={mat(C.leafLight)} castShadow>
        <icosahedronGeometry args={[0.42, 0]} />
      </mesh>
      {flowers.map((f, i) => (
        <mesh key={i} position={f.p} material={mat(f.c)}>
          <octahedronGeometry args={[0.1, 0]} />
        </mesh>
      ))}
    </group>
  );
};

const Tree: React.FC<{ t: TreeDef; i: number }> = ({ t, i }) => (
  <group position={[t.pos[0], 0, t.pos[1]]}>
    {t.kind === 'palm' && <Palm s={t.s} rot={t.rot} />}
    {t.kind === 'round' && <RoundTree s={t.s} />}
    {t.kind === 'bush' && <Bush s={t.s} seed={i + 11} />}
  </group>
);

/* ------------------------------------------------------------------ */
/* Pagar                                                               */
/* ------------------------------------------------------------------ */
const Fence: React.FC<{ from: [number, number]; to: [number, number] }> = ({ from, to }) => {
  const dx = to[0] - from[0];
  const dz = to[1] - from[1];
  const len = Math.hypot(dx, dz);
  const n = Math.max(2, Math.round(len / 0.9));
  const ang = Math.atan2(dz, dx);
  return (
    <group position={[from[0], 0, from[1]]} rotation={[0, -ang, 0]}>
      {Array.from({ length: n + 1 }, (_, i) => (
        <Box key={i} p={[(i / n) * len, 0.4, 0]} s={[0.14, 0.8, 0.14]} c={C.wood} />
      ))}
      <Box p={[len / 2, 0.55, 0]} s={[len, 0.09, 0.07]} c={C.trunk} />
      <Box p={[len / 2, 0.3, 0]} s={[len, 0.09, 0.07]} c={C.trunk} />
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Karakter chibi                                                      */
/* ------------------------------------------------------------------ */
export interface Outfit {
  shirt: string;
  pants: string;
  hair: string;
  skin: string;
  /** Rok panjang (kebaya) alih-alih celana. */
  skirt?: boolean;
  hat?: string;
  veil?: boolean;
}

export const OUTFITS: Record<'pria' | 'wanita', Outfit> = {
  pria: { shirt: '#2F6DB5', pants: '#3A2B22', hair: '#2A1B12', skin: '#E9B98D' },
  wanita: { shirt: '#E46F8E', pants: '#7A3550', hair: '#2A1B12', skin: '#F0C29A', skirt: true },
};

const Chibi = React.forwardRef<THREE.Group, { o: Outfit; legL?: MutableRefObject<THREE.Mesh | null>; legR?: MutableRefObject<THREE.Mesh | null> }>(
  ({ o, legL, legR }, ref) => (
    <group ref={ref}>
      {o.skirt ? (
        <mesh position={[0, 0.36, 0]} material={mat(o.pants)} castShadow>
          <cylinderGeometry args={[0.2, 0.32, 0.72, 8]} />
        </mesh>
      ) : (
        <>
          <mesh ref={legL} position={[-0.11, 0.38, 0]} material={mat(o.pants)} castShadow>
            <boxGeometry args={[0.16, 0.5, 0.18]} />
          </mesh>
          <mesh ref={legR} position={[0.11, 0.38, 0]} material={mat(o.pants)} castShadow>
            <boxGeometry args={[0.16, 0.5, 0.18]} />
          </mesh>
          <Box p={[-0.11, 0.08, 0.04]} s={[0.18, 0.12, 0.26]} c="#2A1B12" />
          <Box p={[0.11, 0.08, 0.04]} s={[0.18, 0.12, 0.26]} c="#2A1B12" />
        </>
      )}
      <mesh position={[0, 0.86, 0]} material={mat(o.shirt)} castShadow>
        <cylinderGeometry args={[0.22, 0.27, 0.56, 8]} />
      </mesh>
      {/* lengan */}
      {[-0.31, 0.31].map(x => (
        <mesh key={x} position={[x, 0.86, 0]} rotation={[0, 0, x > 0 ? 0.2 : -0.2]} material={mat(o.shirt)} castShadow>
          <capsuleGeometry args={[0.07, 0.34, 2, 6]} />
        </mesh>
      ))}
      {/* kepala */}
      <mesh position={[0, 1.42, 0]} material={mat(o.skin)} castShadow>
        <sphereGeometry args={[0.36, 12, 10]} />
      </mesh>
      {/* rambut */}
      <mesh position={[0, 1.52, -0.05]} material={mat(o.hair)} castShadow>
        <sphereGeometry args={[0.38, 12, 8, 0, Math.PI * 2, 0, Math.PI / 1.9]} />
      </mesh>
      {o.skirt && (
        <mesh position={[0, 1.38, -0.3]} material={mat(o.hair)}>
          <sphereGeometry args={[0.18, 8, 6]} />
        </mesh>
      )}
      {o.hat && (
        <mesh position={[0, 1.74, 0]} material={mat(o.hat)} castShadow>
          <cylinderGeometry args={[0.3, 0.38, 0.18, 10]} />
        </mesh>
      )}
      {o.veil && (
        <mesh position={[0, 1.55, -0.12]} material={mat('#FFFFFF', { transparent: true, opacity: 0.75 })}>
          <coneGeometry args={[0.46, 1.2, 10, 1, true]} />
        </mesh>
      )}
      {/* mata & pipi */}
      {[-0.12, 0.12].map(x => (
        <mesh key={x} position={[x, 1.43, 0.33]} material={mat('#2A1B12')}>
          <sphereGeometry args={[0.045, 6, 6]} />
        </mesh>
      ))}
      {[-0.2, 0.2].map(x => (
        <mesh key={x} position={[x, 1.34, 0.29]} material={mat('#F29A8E')}>
          <sphereGeometry args={[0.05, 6, 6]} />
        </mesh>
      ))}
    </group>
  )
);
Chibi.displayName = 'Chibi';

/** Chibi berputar pelan; yang sedang dipilih melompat kecil dan menghadap pemain. */
const PreviewSpin: React.FC<{ o: Outfit; on: boolean; still: boolean }> = ({ o, on, still }) => {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }, dt) => {
    const g = ref.current;
    if (!g || still) return;
    const t = clock.elapsedTime;
    const target = on ? Math.sin(t * 1.4) * 0.35 : 0.55;
    g.rotation.y += (target - g.rotation.y) * Math.min(1, dt * 4);
    g.position.y = on ? Math.abs(Math.sin(t * 4)) * 0.12 : 0;
  });
  return (
    <group ref={ref} rotation={[0, still ? 0.3 : 0.55, 0]}>
      <Chibi o={o} />
    </group>
  );
};

/** Pratinjau satu karakter untuk layar pilih karakter (kanvas kecil transparan). */
export const CharacterPreview: React.FC<{ outfit: Outfit; selected: boolean; reducedMotion?: boolean }> = ({ outfit, selected, reducedMotion }) => (
  <Canvas
    orthographic
    dpr={[1, 2]}
    // kamera menatap titik asal; karakter digeser turun supaya badannya di tengah bingkai
    camera={{ position: [0, 1.4, 6], zoom: 58, near: 0.1, far: 20 }}
    gl={{ antialias: true, alpha: true }}
    frameloop={reducedMotion ? 'demand' : 'always'}
    style={{ pointerEvents: 'none' }}
  >
    <hemisphereLight args={['#FFF4D6', '#8A6A4A', 1.1]} />
    <directionalLight position={[3, 6, 5]} intensity={1.7} color="#FFF1D0" />
    <group position={[0, -0.98, 0]}>
      <PreviewSpin o={outfit} on={selected} still={!!reducedMotion} />
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.55, 24]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.14} />
      </mesh>
    </group>
  </Canvas>
);

/* ------------------------------------------------------------------ */
/* Stasiun interaktif                                                  */
/* ------------------------------------------------------------------ */
const Pad: React.FC<{ x: number; z: number; active: boolean }> = ({ x, z, active }) => {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const m = ref.current;
    if (!m) return;
    const k = 1 + Math.sin(clock.elapsedTime * 3) * 0.08;
    m.scale.set(k, k, 1);
  });
  return (
    <group position={[x, 0.06, z]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={mat(C.gold, { emissive: C.gold, emissiveIntensity: active ? 0.6 : 0.25 })}>
        <ringGeometry args={[0.7, 0.86, 28]} />
      </mesh>
      <mesh ref={ref} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.95, 1.02, 28]} />
        <meshBasicMaterial color={C.gold} transparent opacity={0.55} />
      </mesh>
    </group>
  );
};

const Label: React.FC<{ text: string; y: number; near: boolean; hidden: boolean }> = ({ text, y, near, hidden }) => (
  <Html position={[0, y, 0]} center zIndexRange={[20, 0]} style={{ pointerEvents: 'none', display: hidden ? 'none' : undefined }}>
    <div className={`dbv-label ${near ? 'is-near' : ''}`}>{text}</div>
  </Html>
);

const Pelaminan: React.FC = () => (
  <group>
    {/* panggung */}
    <Box p={[0, 0.25, 0]} s={[7, 0.5, 4.2]} c="#F2E4BF" />
    <Box p={[0, 0.52, 0]} s={[6.4, 0.06, 3.6]} c="#C4562F" />
    {[1.4, 0.9].map((z, i) => (
      <Box key={z} p={[0, 0.12 + i * 0.12, z + 1.1]} s={[2.2, 0.24 + i * 0.24, 0.5]} c={C.stone} />
    ))}
    {/* dinding belakang & gapura */}
    <Box p={[0, 2.1, -1.8]} s={[6.6, 3.2, 0.3]} c={C.cream} />
    <Box p={[0, 3.85, -1.8]} s={[7, 0.4, 0.45]} c={C.gold} />
    {[-3.1, 3.1].map(x => (
      <Box key={x} p={[x, 2.2, -1.6]} s={[0.4, 3.4, 0.4]} c={C.gold} />
    ))}
    <mesh position={[0, 2.4, -1.6]} material={mat(C.gold)} castShadow>
      <torusGeometry args={[1.7, 0.14, 6, 18, Math.PI]} />
    </mesh>
    {/* rangkaian bunga */}
    {Array.from({ length: 13 }, (_, i) => {
      const a = (i / 12) * Math.PI;
      return (
        <mesh key={i} position={[Math.cos(a) * 1.7, 2.4 + Math.sin(a) * 1.7, -1.45]} material={mat(FLOWER[i % 4])}>
          <icosahedronGeometry args={[0.2, 0]} />
        </mesh>
      );
    })}
    {/* kursi pengantin */}
    {[-0.75, 0.75].map(x => (
      <group key={x} position={[x, 0.55, -0.7]}>
        <Box p={[0, 0.3, 0]} s={[0.9, 0.12, 0.8]} c={C.gold} />
        <Box p={[0, 0.85, -0.38]} s={[0.9, 1, 0.12]} c={C.gold} />
      </group>
    ))}
    {/* pasangan */}
    <group position={[-0.75, 0.72, -0.5]}>
      <Chibi o={{ shirt: '#FFFFFF', pants: '#C9A66B', hair: '#2A1B12', skin: '#F0C29A', skirt: true, veil: true }} />
    </group>
    <group position={[0.75, 0.72, -0.5]}>
      <Chibi o={{ shirt: '#2B2B33', pants: '#C9A66B', hair: '#2A1B12', skin: '#E9B98D', hat: '#3A2B22' }} />
    </group>
    {/* pot bunga & lampion */}
    {[-3.2, 3.2].map(x => (
      <group key={x} position={[x, 0.5, 1.6]}>
        <Bush s={0.8} seed={x > 0 ? 4 : 5} />
      </group>
    ))}
    {[-2.4, 2.4].map(x => (
      <group key={x} position={[x, 0.5, 1.5]}>
        <Box p={[0, 0.8, 0]} s={[0.1, 1.6, 0.1]} c={C.woodDark} />
        <mesh position={[0, 1.75, 0]} material={mat('#FFD27A', { emissive: '#FFB347', emissiveIntensity: 0.6 })}>
          <octahedronGeometry args={[0.24, 0]} />
        </mesh>
      </group>
    ))}
  </group>
);

const Balai: React.FC = () => (
  <group>
    <Box p={[0, 0.2, 0]} s={[5, 0.4, 4.4]} c={C.stone} />
    {[
      [-2, -1.7],
      [2, -1.7],
      [-2, 1.7],
      [2, 1.7],
      [-0.7, -0.6],
      [0.7, -0.6],
      [-0.7, 0.6],
      [0.7, 0.6],
    ].map(([x, z], i) => (
      <Box key={i} p={[x, 1.4, z]} s={[0.24, 2.2, 0.24]} c={i < 4 ? C.wood : C.woodDark} />
    ))}
    <Roof h={{ pos: [0, 0], rot: 0, kind: 'joglo', w: 5, d: 4.4, wall: C.wood, roof: '#C9572E' }} y={2.5} />
    {/* papan jadwal */}
    <group position={[-2.6, 0, 1.9]} rotation={[0, -0.5, 0]}>
      <Box p={[-0.5, 0.7, 0]} s={[0.1, 1.4, 0.1]} c={C.woodDark} />
      <Box p={[0.5, 0.7, 0]} s={[0.1, 1.4, 0.1]} c={C.woodDark} />
      <Box p={[0, 1.25, 0.04]} s={[1.3, 0.8, 0.08]} c={C.wood} />
      <Box p={[0, 1.25, 0.09]} s={[1.1, 0.6, 0.02]} c={C.cream} />
    </group>
    {/* tikar & meja rendah */}
    <Box p={[0, 0.42, 0]} s={[2.4, 0.04, 2]} c="#C9A66B" shadow={false} />
    <Box p={[0, 0.62, 0]} s={[1, 0.3, 0.7]} c={C.woodDark} />
  </group>
);

const GaleriEasel: React.FC = () => (
  <group>
    {[-0.9, 0.9].map((x, i) => (
      <group key={x} position={[x, 0, 0]} rotation={[0, i ? -0.25 : 0.25, 0]}>
        <Box p={[-0.45, 0.9, 0.1]} s={[0.08, 1.8, 0.08]} c={C.woodDark} r={[-0.12, 0, 0]} />
        <Box p={[0.45, 0.9, 0.1]} s={[0.08, 1.8, 0.08]} c={C.woodDark} r={[-0.12, 0, 0]} />
        <Box p={[0, 1.35, 0.06]} s={[1.2, 1, 0.08]} c={C.gold} r={[-0.12, 0, 0]} />
        <Box p={[0, 1.35, 0.11]} s={[1, 0.8, 0.02]} c={i ? '#9FD3E8' : '#F2A7C3'} r={[-0.12, 0, 0]} />
        <mesh position={[0, 1.25, 0.13]} rotation={[-0.12, 0, 0]} material={mat(i ? '#5DA14A' : '#E86A6A')}>
          <sphereGeometry args={[0.18, 8, 6]} />
        </mesh>
      </group>
    ))}
    {/* tali lampu */}
    {Array.from({ length: 7 }, (_, i) => (
      <mesh key={i} position={[-1.5 + i * 0.5, 2.3 - Math.sin((i / 6) * Math.PI) * 0.3, -0.3]} material={mat(FLOWER[i % 4], { emissive: FLOWER[i % 4], emissiveIntensity: 0.3 })}>
        <octahedronGeometry args={[0.09, 0]} />
      </mesh>
    ))}
    <Box p={[-1.55, 1.2, -0.3]} s={[0.08, 2.4, 0.08]} c={C.woodDark} />
    <Box p={[1.55, 1.2, -0.3]} s={[0.08, 2.4, 0.08]} c={C.woodDark} />
  </group>
);

const RsvpDesk: React.FC = () => (
  <group>
    <Box p={[0, 0.45, 0]} s={[1.8, 0.1, 0.9]} c={C.wood} />
    {[
      [-0.8, -0.35],
      [0.8, -0.35],
      [-0.8, 0.35],
      [0.8, 0.35],
    ].map(([x, z], i) => (
      <Box key={i} p={[x, 0.22, z]} s={[0.1, 0.44, 0.1]} c={C.woodDark} />
    ))}
    <Box p={[0, 0.25, 0.44]} s={[1.8, 0.4, 0.04]} c={C.cream} />
    {/* buku tamu & pena */}
    <Box p={[-0.2, 0.53, 0]} s={[0.7, 0.06, 0.5]} c={C.white} />
    <Box p={[-0.2, 0.565, 0]} s={[0.02, 0.01, 0.5]} c={C.stoneDark} />
    <Box p={[0.45, 0.56, 0.05]} s={[0.5, 0.03, 0.04]} c="#2A1B12" r={[0, 0.6, 0]} />
    {/* payung */}
    <Box p={[0.7, 1.2, -0.2]} s={[0.06, 2.4, 0.06]} c={C.woodDark} />
    <mesh position={[0.7, 2.35, -0.2]} material={mat('#E46F5A')} castShadow>
      <coneGeometry args={[1.3, 0.6, 8, 1, true]} />
    </mesh>
    <mesh position={[0.7, 2.355, -0.2]} rotation={[0, Math.PI / 8, 0]} material={mat(C.cream)}>
      <coneGeometry args={[1.3, 0.6, 8, 1, true, 0, Math.PI / 4]} />
    </mesh>
  </group>
);

const Mailbox: React.FC = () => {
  const flag = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (flag.current) flag.current.rotation.z = -0.3 + Math.sin(clock.elapsedTime * 2) * 0.25;
  });
  return (
    <group>
      <Box p={[0, 0.55, 0]} s={[0.14, 1.1, 0.14]} c={C.woodDark} />
      <Box p={[0, 1.25, 0]} s={[0.55, 0.42, 0.75]} c="#D2453A" />
      <mesh position={[0, 1.46, 0]} rotation={[Math.PI / 2, 0, 0]} material={mat('#D2453A')} castShadow>
        <cylinderGeometry args={[0.275, 0.275, 0.75, 10, 1, false, -Math.PI / 2, Math.PI]} />
      </mesh>
      <Box p={[0, 1.3, 0.38]} s={[0.36, 0.08, 0.02]} c="#2A1B12" />
      <mesh ref={flag} position={[0.3, 1.45, -0.15]} material={mat(C.gold)}>
        <boxGeometry args={[0.04, 0.5, 0.1]} />
      </mesh>
      {/* amplop beterbangan */}
      <FloatingEnvelope />
    </group>
  );
};

const FloatingEnvelope: React.FC = () => {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const g = ref.current;
    if (!g) return;
    const t = clock.elapsedTime;
    g.position.y = 2.2 + Math.sin(t * 1.6) * 0.15;
    g.rotation.y = t * 0.8;
  });
  return (
    <group ref={ref}>
      <Box s={[0.5, 0.32, 0.04]} c={C.white} />
      <mesh position={[0, 0.02, 0.025]} rotation={[0, 0, Math.PI / 4]} material={mat('#E86A6A')}>
        <boxGeometry args={[0.1, 0.1, 0.02]} />
      </mesh>
    </group>
  );
};

const GiftPile: React.FC = () => {
  const gifts: { p: V3; s: number; c: string; r: string }[] = [
    { p: [0, 0.4, 0], s: 0.8, c: '#E46F8E', r: C.gold },
    { p: [0.7, 0.3, 0.35], s: 0.6, c: '#4FA0D8', r: C.white },
    { p: [-0.6, 0.27, 0.4], s: 0.54, c: C.gold, r: '#C4562F' },
    { p: [0.1, 1.05, 0.05], s: 0.5, c: '#6CBF4F', r: '#E46F8E' },
    { p: [-0.5, 0.3, -0.5], s: 0.6, c: '#F6D55C', r: '#4FA0D8' },
  ];
  return (
    <group>
      {gifts.map((g, i) => (
        <group key={i} position={g.p} rotation={[0, i * 0.5, 0]}>
          <Box s={[g.s, g.s, g.s]} c={g.c} />
          <Box s={[g.s + 0.02, g.s + 0.02, 0.1]} c={g.r} />
          <Box s={[0.1, g.s + 0.02, g.s + 0.02]} c={g.r} />
          <mesh position={[0, g.s / 2 + 0.08, 0]} rotation={[0, 0, Math.PI / 2]} material={mat(g.r)}>
            <torusGeometry args={[0.1, 0.035, 4, 8]} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

const Signboard: React.FC = () => (
  <group rotation={[0, 0.5, 0]}>
    <Box p={[-0.7, 0.75, 0]} s={[0.14, 1.5, 0.14]} c={C.woodDark} />
    <Box p={[0.7, 0.75, 0]} s={[0.14, 1.5, 0.14]} c={C.woodDark} />
    <Box p={[0, 1.4, 0.06]} s={[1.8, 0.95, 0.12]} c={C.wood} />
    <Box p={[0, 1.4, 0.13]} s={[1.56, 0.72, 0.02]} c={C.cream} />
    <mesh position={[0, 1.45, 0.16]} material={mat('#E86A6A')}>
      <octahedronGeometry args={[0.16, 0]} />
    </mesh>
    <Box p={[0, 2, 0.06]} s={[2, 0.12, 0.2]} c="#C4562F" />
  </group>
);

const STATION_ART: Record<StationId, { el: React.ReactNode; labelY: number; rot?: number }> = {
  sambutan: { el: <Signboard />, labelY: 2.7 },
  pelaminan: { el: <Pelaminan />, labelY: 4.8 },
  acara: { el: <Balai />, labelY: 5.4 },
  galeri: { el: <GaleriEasel />, labelY: 3, rot: 0.6 },
  rsvp: { el: <RsvpDesk />, labelY: 3.2, rot: 0.3 },
  ucapan: { el: <Mailbox />, labelY: 2.9 },
  kado: { el: <GiftPile />, labelY: 2.2 },
};

/* ------------------------------------------------------------------ */
/* Hewan & awan                                                        */
/* ------------------------------------------------------------------ */
const Chicken: React.FC<{ cx: number; cz: number; r: number; speed: number; phase: number; color?: string }> = ({ cx, cz, r, speed, phase, color = '#FFFFFF' }) => {
  const ref = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const g = ref.current;
    if (!g) return;
    const t = clock.elapsedTime * speed + phase;
    // berjalan berputar dengan jeda mematuk
    const walk = Math.sin(t * 0.7) > -0.2;
    const a = t * 0.6;
    if (walk) {
      g.position.x = cx + Math.cos(a) * r;
      g.position.z = cz + Math.sin(a * 1.3) * r;
      const nx = cx + Math.cos(a + 0.05) * r;
      const nz = cz + Math.sin((a + 0.05) * 1.3) * r;
      g.rotation.y = Math.atan2(nx - g.position.x, nz - g.position.z);
      g.position.y = Math.abs(Math.sin(t * 9)) * 0.05;
    }
    if (head.current) head.current.rotation.x = walk ? 0 : Math.max(0, Math.sin(t * 8)) * 0.9;
  });
  return (
    <group ref={ref} scale={0.75}>
      <mesh position={[0, 0.38, 0]} material={mat(color)} castShadow>
        <icosahedronGeometry args={[0.28, 0]} />
      </mesh>
      <mesh position={[0, 0.48, -0.26]} rotation={[0.6, 0, 0]} material={mat(color)}>
        <coneGeometry args={[0.13, 0.3, 4]} />
      </mesh>
      <group ref={head} position={[0, 0.55, 0.18]}>
        <mesh position={[0, 0.12, 0.05]} material={mat(color)}>
          <icosahedronGeometry args={[0.15, 0]} />
        </mesh>
        <mesh position={[0, 0.25, 0.05]} material={mat('#D2453A')}>
          <boxGeometry args={[0.05, 0.1, 0.14]} />
        </mesh>
        <mesh position={[0, 0.1, 0.22]} rotation={[Math.PI / 2, 0, 0]} material={mat('#F2A23A')}>
          <coneGeometry args={[0.05, 0.12, 4]} />
        </mesh>
      </group>
      {[-0.08, 0.08].map(x => (
        <Box key={x} p={[x, 0.08, 0]} s={[0.04, 0.18, 0.04]} c="#F2A23A" shadow={false} />
      ))}
    </group>
  );
};

const Duck: React.FC<{ z0: number; speed: number }> = ({ z0, speed }) => {
  const ref = useRef<THREE.Group>(null);
  const x = (RIVER.x0 + RIVER.x1) / 2;
  useFrame(({ clock }) => {
    const g = ref.current;
    if (!g) return;
    const t = clock.elapsedTime * speed;
    const z = z0 + Math.sin(t) * 6;
    const dir = Math.cos(t) >= 0 ? 0 : Math.PI;
    g.position.set(x + Math.sin(t * 2.3) * 0.6, -0.15 + Math.sin(t * 6) * 0.02, z);
    g.rotation.y = dir;
  });
  return (
    <group ref={ref} scale={0.8}>
      <mesh position={[0, 0.12, 0]} scale={[0.8, 0.6, 1.2]} material={mat('#F6F1E4')} castShadow>
        <icosahedronGeometry args={[0.3, 0]} />
      </mesh>
      <mesh position={[0, 0.38, 0.22]} material={mat('#3E8E4E')}>
        <icosahedronGeometry args={[0.15, 0]} />
      </mesh>
      <mesh position={[0, 0.35, 0.4]} rotation={[Math.PI / 2, 0, 0]} material={mat('#F2A23A')}>
        <coneGeometry args={[0.06, 0.14, 4]} />
      </mesh>
    </group>
  );
};

const Bird: React.FC<{ r: number; y: number; speed: number; phase: number }> = ({ r, y, speed, phase }) => {
  const ref = useRef<THREE.Group>(null);
  const wl = useRef<THREE.Mesh>(null);
  const wr = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const g = ref.current;
    if (!g) return;
    const t = clock.elapsedTime * speed + phase;
    g.position.set(Math.cos(t) * r, y + Math.sin(t * 2) * 0.4, Math.sin(t) * r);
    g.rotation.y = -t;
    const f = Math.sin(clock.elapsedTime * 12 + phase) * 0.6;
    if (wl.current) wl.current.rotation.z = f;
    if (wr.current) wr.current.rotation.z = -f;
  });
  return (
    <group ref={ref}>
      <mesh material={mat('#3A2B22')}>
        <boxGeometry args={[0.12, 0.1, 0.34]} />
      </mesh>
      <mesh ref={wl} position={[-0.18, 0, 0]} material={mat('#5A4636')}>
        <boxGeometry args={[0.34, 0.02, 0.16]} />
      </mesh>
      <mesh ref={wr} position={[0.18, 0, 0]} material={mat('#5A4636')}>
        <boxGeometry args={[0.34, 0.02, 0.16]} />
      </mesh>
    </group>
  );
};

const Cloud: React.FC<{ x: number; z: number; y: number; speed: number; s: number }> = ({ x, z, y, speed, s }) => {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    const g = ref.current;
    if (!g) return;
    g.position.x += dt * speed;
    if (g.position.x > HALF + 12) g.position.x = -HALF - 12;
  });
  return (
    <group ref={ref} position={[x, y, z]} scale={s}>
      {[
        [0, 0, 0, 1.2],
        [1.2, -0.2, 0.3, 0.9],
        [-1.1, -0.25, -0.2, 0.85],
        [0.3, 0.5, -0.1, 0.8],
      ].map(([px, py, pz, r], i) => (
        // Awan tak terlihat (proyeksi isometrik membuatnya tampak menempel
        // di tanah) — hanya bayangannya yang melayang di atas desa.
        <mesh key={i} position={[px, py, pz]} material={mat('#FFFFFF', { colorWrite: false, depthWrite: false })} castShadow>
          <icosahedronGeometry args={[r, 0]} />
        </mesh>
      ))}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Pemain + kamera                                                     */
/* ------------------------------------------------------------------ */
export interface VillageControls {
  /** Vektor joystick/keyboard di ruang layar: x kanan, y atas (−1..1). */
  input: { x: number; y: number };
  /** Tujuan otomatis (ketuk tanah / navigasi cepat). */
  target: { x: number; z: number; station?: StationId } | null;
}

// Arah layar → dunia untuk kamera isometrik dari (+,+,+).
const SCREEN_UP = new THREE.Vector3(-1, 0, -1).normalize();
const SCREEN_RIGHT = new THREE.Vector3(1, 0, -1).normalize();
const CAM_OFFSET = new THREE.Vector3(20, 22, 20);

const Player: React.FC<{
  controls: MutableRefObject<VillageControls>;
  outfit: Outfit;
  stations: StationDef[];
  active: boolean;
  reducedMotion: boolean;
  onNear: (id: StationId | null) => void;
  onArrive: (id: StationId) => void;
}> = ({ controls, outfit, stations, active, reducedMotion, onNear, onArrive }) => {
  const body = useRef<THREE.Group>(null);
  const root = useRef<THREE.Group>(null);
  const legL = useRef<THREE.Mesh | null>(null);
  const legR = useRef<THREE.Mesh | null>(null);
  const pos = useRef(new THREE.Vector3(SPAWN[0], 0, SPAWN[1]));
  const heading = useRef(Math.PI * 0.75);
  const nearRef = useRef<StationId | null>(null);
  const walkT = useRef(0);
  const { camera, size } = useThree();
  const camTarget = useRef(new THREE.Vector3(SPAWN[0], 0, SPAWN[1]));
  const intro = useRef(0);

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const c = controls.current;
    const p = pos.current;
    let mx = 0;
    let mz = 0;
    let speed = 0;

    if (active) {
      const ix = c.input.x;
      const iy = c.input.y;
      const mag = Math.min(1, Math.hypot(ix, iy));
      if (mag > 0.08) {
        c.target = null; // kendali manual membatalkan tujuan otomatis
        const dir = SCREEN_RIGHT.clone().multiplyScalar(ix).add(SCREEN_UP.clone().multiplyScalar(iy)).normalize();
        mx = dir.x;
        mz = dir.z;
        speed = 5.2 * mag;
      } else if (c.target) {
        const dx = c.target.x - p.x;
        const dz = c.target.z - p.z;
        const d = Math.hypot(dx, dz);
        if (d < 0.15) {
          const st = c.target.station;
          c.target = null;
          if (st) {
            const s = stations.find(x => x.id === st);
            if (s) heading.current = Math.atan2(s.pos[0] - p.x, s.pos[1] - p.z);
            onArrive(st);
          }
        } else {
          mx = dx / d;
          mz = dz / d;
          speed = Math.min(6, d * 4 + 1);
        }
      }
    }

    if (speed > 0) {
      const step = speed * dt;
      const auto = !!c.target;
      const nx = p.x + mx * step;
      const nz = p.z + mz * step;
      if (auto || walkable(nx, nz)) {
        p.x = nx;
        p.z = nz;
      } else if (walkable(nx, p.z)) {
        p.x = nx; // meluncur di sepanjang penghalang
      } else if (walkable(p.x, nz)) {
        p.z = nz;
      }
      const want = Math.atan2(mx, mz);
      let diff = want - heading.current;
      diff = Math.atan2(Math.sin(diff), Math.cos(diff));
      heading.current += diff * Math.min(1, dt * 12);
      walkT.current += dt * speed * 2.2;
    } else {
      walkT.current *= 0.85;
    }

    // tinggi di atas jembatan
    const riverMid = (RIVER.x0 + RIVER.x1) / 2;
    const onBridge = p.z > BRIDGE.z0 && p.z < BRIDGE.z1 && Math.abs(p.x - riverMid) < 2.4;
    const groundY = onBridge ? 0.3 + Math.max(0, 1 - Math.abs(p.x - riverMid) / 2.2) * 0.32 : 0;
    p.y += (groundY - p.y) * Math.min(1, dt * 12);

    if (root.current) {
      root.current.position.copy(p);
      root.current.rotation.y = heading.current;
    }
    const swing = Math.sin(walkT.current * 2.4) * (speed > 0 ? 0.7 : 0);
    if (legL.current) legL.current.rotation.x = swing;
    if (legR.current) legR.current.rotation.x = -swing;
    if (body.current) body.current.position.y = speed > 0 ? Math.abs(Math.sin(walkT.current * 2.4)) * 0.08 : Math.sin(state.clock.elapsedTime * 2) * 0.015;

    // stasiun terdekat
    let near: StationId | null = null;
    let best = 2.4;
    for (const s of stations) {
      const d = Math.hypot(p.x - s.pad[0], p.z - s.pad[1]);
      if (d < best) {
        best = d;
        near = s.id;
      }
    }
    if (near !== nearRef.current) {
      nearRef.current = near;
      onNear(near);
    }

    // kamera mengikuti (dengan intro zoom saat undangan dibuka)
    const ortho = camera as THREE.OrthographicCamera;
    const baseZoom = Math.max(26, Math.min(56, Math.min(size.width, size.height * 1.25) / 15));
    if (active) intro.current = Math.min(1, intro.current + dt * 0.6);
    const ease = 1 - Math.pow(1 - intro.current, 3);
    const zoom = THREE.MathUtils.lerp(baseZoom * 0.55, baseZoom, ease);
    if (Math.abs(ortho.zoom - zoom) > 0.01) {
      ortho.zoom = zoom;
      ortho.updateProjectionMatrix();
    }
    const focus = active ? p : new THREE.Vector3(Math.sin(state.clock.elapsedTime * 0.1) * 3, 0, -2);
    if (reducedMotion) camTarget.current.copy(focus);
    else camTarget.current.lerp(focus, Math.min(1, dt * 4));
    camera.position.copy(camTarget.current).add(CAM_OFFSET);
    camera.lookAt(camTarget.current);
  });

  return (
    <group ref={root}>
      <group ref={body}>
        <Chibi o={outfit} legL={legL} legR={legR} />
      </group>
      {active && (
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.42, 0.5, 20]} />
          <meshBasicMaterial color="#FFFFFF" transparent opacity={0.65} />
        </mesh>
      )}
    </group>
  );
};

/** Penanda tujuan saat mengetuk tanah. */
const TargetMarker: React.FC<{ controls: MutableRefObject<VillageControls> }> = ({ controls }) => {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const m = ref.current;
    if (!m) return;
    const t = controls.current.target;
    m.visible = !!t && !t.station;
    if (t) {
      m.position.set(t.x, 0.07, t.z);
      const k = 0.8 + (Math.sin(clock.elapsedTime * 8) + 1) * 0.12;
      m.scale.set(k, k, 1);
    }
  });
  return (
    <mesh ref={ref} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
      <ringGeometry args={[0.25, 0.38, 16]} />
      <meshBasicMaterial color="#FFFFFF" transparent opacity={0.85} />
    </mesh>
  );
};

/* ------------------------------------------------------------------ */
/* Kanvas                                                              */
/* ------------------------------------------------------------------ */
export interface VillageCanvasProps {
  controls: MutableRefObject<VillageControls>;
  stations: StationDef[];
  near: StationId | null;
  outfit: Outfit;
  active: boolean;
  reducedMotion: boolean;
  onNear: (id: StationId | null) => void;
  onArrive: (id: StationId) => void;
  onGoTo: (id: StationId) => void;
}

export const VillageCanvas: React.FC<VillageCanvasProps> = ({ controls, stations, near, outfit, active, reducedMotion, onNear, onArrive, onGoTo }) => {
  const enabled = new Set(stations.map(s => s.id));
  const onGround = (x: number, z: number) => {
    if (!active) return;
    // ketuk tanah: jalan ke sana bila bisa dipijak
    if (walkable(x, z, 0.3)) controls.current.target = { x, z };
  };

  return (
    <Canvas
      shadows
      orthographic
      dpr={[1, 2]}
      camera={{ position: [20, 22, 20], zoom: 30, near: 0.1, far: 200 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      frameloop={reducedMotion && !active ? 'demand' : 'always'}
      style={{ touchAction: 'none' }}
    >
      <color attach="background" args={['#7FD0E6']} />
      <hemisphereLight args={['#FFF4D6', '#5E8A3A', 0.85]} />
      <directionalLight
        position={[14, 26, 8]}
        intensity={1.9}
        color="#FFF1D0"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-30}
        shadow-camera-right={30}
        shadow-camera-top={30}
        shadow-camera-bottom={-30}
        shadow-camera-near={1}
        shadow-camera-far={80}
        shadow-bias={-0.0006}
      />

      <Ground onGround={onGround} />

      {HOUSES.map((h, i) => (
        <House key={i} h={h} />
      ))}
      {TREES.map((t, i) => (
        <Tree key={i} t={t} i={i} />
      ))}

      {/* pagar */}
      <Fence from={[-11, -6]} to={[-11, -16]} />
      <Fence from={[-11, 6]} to={[-11, 14]} />
      <Fence from={[13, 4]} to={[20, 4]} />
      <Fence from={[3, -16]} to={[8, -16]} />
      <Fence from={[-4, 14]} to={[4, 14]} />

      {/* stasiun */}
      {STATIONS.map(s => {
        const art = STATION_ART[s.id];
        const on = enabled.has(s.id);
        return (
          <group key={s.id}>
            <group
              position={[s.pos[0], 0, s.pos[1]]}
              rotation={[0, art.rot ?? 0, 0]}
              onClick={
                on
                  ? (e: ThreeEvent<MouseEvent>) => {
                      e.stopPropagation();
                      if (active) onGoTo(s.id);
                    }
                  : undefined
              }
            >
              {art.el}
            </group>
            {on && active && <Pad x={s.pad[0]} z={s.pad[1]} active={near === s.id} />}
            {/* Html drei tetap terpasang (unmount saat render memicu peringatan React) */}
            <group position={[s.pos[0], 0, s.pos[1]]}>
              <Label text={s.label} y={art.labelY} near={near === s.id} hidden={!on || !active} />
            </group>
          </group>
        );
      })}

      {/* hewan */}
      {!reducedMotion && (
        <>
          <Chicken cx={3.5} cz={-3} r={1.4} speed={0.9} phase={0} />
          <Chicken cx={5} cz={-4.5} r={1} speed={1.1} phase={2} color="#C98A4B" />
          <Chicken cx={-5} cz={-4} r={1.2} speed={0.8} phase={4} />
          <Chicken cx={14} cz={13} r={1.5} speed={1} phase={1} color="#C98A4B" />
          <Duck z0={-9} speed={0.18} />
          <Duck z0={10} speed={0.14} />
          <Bird r={14} y={9} speed={0.25} phase={0} />
          <Bird r={11} y={10} speed={0.3} phase={2.5} />
          <Cloud x={-10} z={-8} y={12} speed={0.5} s={1.4} />
          <Cloud x={8} z={10} y={13} speed={0.4} s={1.1} />
          <Cloud x={20} z={-16} y={14} speed={0.45} s={1.6} />
        </>
      )}

      <TargetMarker controls={controls} />
      <Player
        controls={controls}
        outfit={outfit}
        stations={stations}
        active={active}
        reducedMotion={reducedMotion}
        onNear={onNear}
        onArrive={onArrive}
      />
    </Canvas>
  );
};

export default VillageCanvas;
