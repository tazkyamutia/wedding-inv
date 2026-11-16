/**
 * Generator animasi Lottie untuk landing page Undangin.
 *
 * Menulis file JSON ke public/lottie/. Jalankan ulang setelah mengubah desain:
 *   node scripts/build-lottie.mjs
 *
 * Aturan gerak: tenang seperti tinta yang digambar pelan, easing ease-in-out
 * lembut, overshoot maksimal 5%, 60fps, latar transparan, warna lewat slot.
 * Warna diambil dari token @theme di src/index.css.
 */
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'public', 'lottie');
const FPS = 60;
/** Detik → frame. */
const s = (sec) => Math.round(sec * FPS);

/* ------------------------------------------------------------------ */
/* Token warna (src/index.css)                                         */
/* ------------------------------------------------------------------ */

const TOKEN = {
  wine: '#3B2418', // --brand-wine / --color-rose-clay
  rose: '#D9773A', // --brand-rose / --color-gold-soft
  peach: '#F7C9A3', // --brand-peach / --color-rose-light
  lilac: '#EBE0D3', // --brand-lilac / --color-border-warm
  ivory: '#FCF6EE', // --brand-ivory / --color-ivory-dark
};

const rgba = (h) => {
  const n = parseInt(h.replace('#', ''), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255, 1].map((v) => +v.toFixed(4));
};

/* ------------------------------------------------------------------ */
/* Helper struktur Lottie                                              */
/* ------------------------------------------------------------------ */

/**
 * Easing (cubic-bezier x1,y1,x2,y2). Semuanya ease-in-out lembut; tidak ada
 * kurva yang melampaui 1 — overshoot dibuat eksplisit lewat keyframe ≤ 104%.
 */
const EASE = {
  ink: [0.45, 0.0, 0.2, 1.0], // tinta: mulai pelan, mendarat panjang
  inout: [0.42, 0.0, 0.58, 1.0], // ayunan & napas loop
  soft: [0.33, 0.0, 0.25, 1.0], // muncul / memudar
  linear: [0, 0, 1, 1],
};

const st = (k) => ({ a: 0, k });
const arr = (v) => (Array.isArray(v) ? v : [v]);

/** keys = [[frame, value, ease?], ...]; ease milik keyframe awal tiap segmen. */
const anim = (keys) => {
  keys.forEach(([t], idx) => {
    if (idx > 0 && t <= keys[idx - 1][0]) throw new Error(`Keyframe tidak urut: ${keys.map((k) => k[0])}`);
  });
  return {
    a: 1,
    k: keys.map(([t, v, e = 'soft'], idx) => {
      const kf = { t, s: arr(v) };
      if (idx < keys.length - 1) {
        const [x1, y1, x2, y2] = EASE[e];
        const dim = Array.isArray(v) && typeof v[0] === 'number' ? v.length : 1;
        kf.o = { x: Array(dim).fill(x1), y: Array(dim).fill(y1) };
        kf.i = { x: Array(dim).fill(x2), y: Array(dim).fill(y2) };
      }
      return kf;
    }),
  };
};

/** Properti yang nilainya dibaca dari slot. */
const slot = (sid, fallback) => ({ a: 0, k: fallback, sid });

const tr = ({ p = [0, 0], a = [0, 0], s: sc = [100, 100], r = 0, o = 100 } = {}) => ({
  ty: 'tr',
  p: p.a !== undefined ? p : st(p),
  a: st(a),
  s: sc.a !== undefined ? sc : st(sc),
  r: r.a !== undefined ? r : st(r),
  o: o.a !== undefined ? o : st(o),
  sk: st(0),
  sa: st(0),
});

const ks = ({ p = [0, 0], a = [0, 0], s: sc = [100, 100], r = 0, o = 100 } = {}) => ({
  p: p.a !== undefined ? p : st([...p, 0]),
  a: st([...a, 0]),
  s: sc.a !== undefined ? sc : st([...sc, 100]),
  r: r.a !== undefined ? r : st(r),
  o: o.a !== undefined ? o : st(o),
});

const shapeVal = (v, i, o, c = false) => ({ c, v, i: i ?? v.map(() => [0, 0]), o: o ?? v.map(() => [0, 0]) });
const path = (v, i, o, c = false) => ({ ty: 'sh', ks: st(shapeVal(v, i, o, c)) });
const animPath = (keys) => ({ ty: 'sh', ks: anim(keys) });
const ellipse = (size, p = [0, 0]) => ({ ty: 'el', p: st(p), s: st(size) });
const rect = (size, p = [0, 0], r = 0) => ({ ty: 'rc', p: st(p), s: st(size), r: st(r) });
const star4 = (outer, inner) => ({
  ty: 'sr', sy: 1, d: 1, pt: st(4), p: st([0, 0]), r: st(0),
  or: st(outer), ir: st(inner), os: st(0), is: st(0),
});
const fill = (color, o = st(100)) => ({ ty: 'fl', c: color, o, r: 1 });
const stroke = (color, w, { o = st(100), cap = 2 } = {}) => ({ ty: 'st', c: color, o, w: st(w), lc: cap, lj: 2, ml: 4 });
const trim = (e, { start = st(0), offset = 0 } = {}) => ({ ty: 'tm', s: start, e, o: st(offset), m: 1 });
const group = (items, transform = {}) => ({ ty: 'gr', it: [...items, tr(transform)] });

let layerIndex = 0;
const layer = (nm, shapes, transform = {}, { ip = 0, op } = {}) => ({
  ddd: 0, ind: ++layerIndex, ty: 4, nm, sr: 1, ks: ks(transform), ao: 0,
  shapes, ip, op, st: 0, bm: 0,
});

/** Komposisi; `slots` = { sid: nilai } (warna hex atau angka). */
const comp = (nm, w, h, op, layers, slots, markers = []) => {
  layers.forEach((l) => { if (l.op === undefined) l.op = op; });
  const slotData = Object.fromEntries(
    Object.entries(slots).map(([sid, v]) => [sid, { p: { a: 0, k: typeof v === 'string' ? rgba(v) : v } }]),
  );
  return { v: '5.12.2', fr: FPS, ip: 0, op, w, h, nm, ddd: 0, assets: [], layers, slots: slotData, markers };
};

/** Helper untuk membuat referensi slot warna/opasitas dengan fallback dari daftar slot. */
const slotsOf = (defs) => ({
  color: (sid) => slot(sid, rgba(defs[sid])),
  num: (sid) => slot(sid, defs[sid]),
});

/** Daun almond dari pangkal (0,0) ke +x. */
const leafPath = (L, W) =>
  path([[0, 0], [L, 0]], [[L * 0.3, W], [-L * 0.35, -W]], [[L * 0.3, -W], [-L * 0.35, W]], true);

/** Hati berpusat di (0,0), lebar ±10·k. */
const heartPath = (k = 1) =>
  path(
    [[0, 10 * k], [-10 * k, -1 * k], [0, -4 * k], [10 * k, -1 * k]],
    [[4 * k, -4 * k], [0, 5 * k], [-4 * k, -8 * k], [0, -8 * k]],
    [[-4 * k, -4 * k], [0, -8 * k], [4 * k, -8 * k], [0, 5 * k]],
    true,
  );

/** Muncul pelan dengan overshoot 4% lalu menetap (maks 5%). */
const settleIn = (t, dur = s(0.7)) => anim([
  [t, [0, 0], 'ink'],
  [t + Math.round(dur * 0.7), [104, 104], 'inout'],
  [t + dur, [100, 100]],
]);

/* ------------------------------------------------------------------ */
/* 1. Ornamen garis – belah ketupat – garis (judul section)            */
/* ------------------------------------------------------------------ */

function ornament() {
  layerIndex = 0;
  // Meniru Ornament CSS: garis 32px, jarak 10px, belah ketupat 6px, garis 32px.
  // Dipakai ulang di semua judul section (hero, Kenapa Undangin, Pertanyaan Umum, dst.).
  const defs = { lineColor: TOKEN.rose, lineOpacity: 40, dotColor: TOKEN.rose, dotOpacity: 70 };
  const S = slotsOf(defs);
  const W = 90;
  const H = 12;
  const y = H / 2;
  const DIAMOND = s(0.4); // 0–0,4 dtk: belah ketupat
  const OP = s(1.0); // 0,4–1,0 dtk: garis; total 1 detik, tanpa loop
  // Belah ketupat sebagai path (kotak 6px yang diputar 45°), jadi posisi
  // diamnya rotasi 0° dan animasinya bisa berputar dari 45° ke 0°.
  const d = 3 * Math.SQRT2;
  const diamond = path([[0, -d], [d, 0], [0, d], [-d, 0]], undefined, undefined, true);
  const line = (nm, from, to) =>
    layer(nm, [
      group([
        path([[from, y], [to, y]]),
        trim(anim([[DIAMOND, 0, 'ink'], [OP, 100]])),
        stroke(S.color('lineColor'), 1, { o: S.num('lineOpacity'), cap: 1 }),
      ]),
    ]);
  return comp('Ornamen - garis belah ketupat', W, H, OP, [
    layer('belah-ketupat', [group([diamond, fill(S.color('dotColor'), S.num('dotOpacity'))])], {
      p: [W / 2, y],
      s: anim([[0, [0, 0], 'ink'], [DIAMOND, [100, 100]]]),
      r: anim([[0, 45, 'ink'], [DIAMOND, 0]]),
    }),
    // Kedua garis digambar bersamaan dari tengah ke luar.
    line('garis-kiri', 32, 0),
    line('garis-kanan', 58, 90),
  ], defs);
}

/* ------------------------------------------------------------------ */
/* 2a. Hero kiri: sulur botani di sisi kiri mockup ponsel             */
/* ------------------------------------------------------------------ */

function heroVineLeft() {
  layerIndex = 0;
  const defs = {
    vineColor: TOKEN.rose,
    vineOpacity: 45,
    leafColor: TOKEN.peach,
    leafAccent: TOKEN.rose,
    leafSoft: TOKEN.lilac,
    bloomColor: TOKEN.peach,
    bloomCenter: TOKEN.rose,
    sparkleColor: TOKEN.rose,
  };
  const S = slotsOf(defs);
  const W = 480;
  const H = 720;
  const INTRO = s(2.6);
  const OP = INTRO + s(6);
  const LOOP = OP - INTRO;
  const layers = [];

  /** Ayunan halus yang kembali ke nilai awal di akhir loop. */
  const sway = (base, amp, flip) => {
    const a = flip ? -amp : amp;
    return [
      [INTRO, base, 'inout'],
      [INTRO + LOOP * 0.25, base + a, 'inout'],
      [INTRO + LOOP * 0.75, base - a, 'inout'],
      [OP, base],
    ].map(([t, v, e]) => [Math.round(t), v, e]);
  };

  // --- Kelopak melayang turun pelan (loop) ---
  const petals = [
    { x: 38, drift: 18, start: INTRO, tone: 'leafColor' },
    { x: 30, drift: 14, start: INTRO + s(3), tone: 'leafSoft' },
  ];
  petals.forEach((pt, n) => {
    const end = pt.start + s(3) > OP ? OP : pt.start + s(3);
    const dur = end - pt.start;
    layers.push(
      layer(`kelopak-${n + 1}`, [group([leafPath(13, 5), fill(S.color(pt.tone))], { p: [-6.5, 0] })], {
        p: anim([
          [pt.start, [pt.x, 80], 'linear'],
          [pt.start + Math.round(dur / 2), [pt.x + pt.drift, 360], 'linear'],
          [end, [pt.x, 640]],
        ]),
        r: anim([
          [pt.start, -15, 'inout'],
          [pt.start + Math.round(dur / 2), 15, 'inout'],
          [end, -15],
        ]),
        o: anim([[pt.start, 0, 'soft'], [pt.start + s(0.8), 70, 'linear'], [end - s(0.8), 70, 'soft'], [end, 0]]),
      }, { ip: pt.start, op: end }),
    );
  });

  // --- Kilau: muncul saat intro, lalu "bernapas" pelan (loop) ---
  const sparkles = [
    { p: [20, 392], r: 8, at: s(1.0) },
    { p: [112, 706], r: 5, at: s(1.3) },
  ];
  sparkles.forEach((sp, n) => {
    const BREATH = s(2.4);
    const phase = Math.round(INTRO + ((LOOP - BREATH) / (sparkles.length - 1)) * n);
    const breath = [
      [sp.at, 0, 'soft'],
      [sp.at + s(0.6), 100, 'linear'],
      [INTRO, 100, 'inout'],
    ];
    if (phase > INTRO) breath.push([phase, 100, 'inout']);
    breath.push([phase + BREATH / 2, 35, 'inout'], [phase + BREATH, 100, 'linear']);
    if (phase + BREATH < OP) breath.push([OP, 100]);
    layers.push(
      layer(`kilau-${n + 1}`, [group([star4(sp.r, sp.r * 0.28), fill(S.color('sparkleColor'))])], {
        p: sp.p,
        s: settleIn(sp.at, s(0.6)),
        o: anim(breath),
      }),
    );
  });

  // --- Sulur, daun, bunga ---
  const vines = [
    {
      nm: 'sulur-kiri',
      start: 0,
      dur: s(2.0),
      shape: path(
        [[72, 712], [40, 520], [78, 344]],
        [[0, 0], [8, 64], [-18, 52]],
        [[-22, -72], [-8, -64], [0, 0]],
      ),
      leaves: [
        { p: [54, 636], ang: 200, L: 34, f: 0.18, tone: 'leafColor' },
        { p: [44, 578], ang: -25, L: 28, f: 0.32, tone: 'leafSoft' },
        { p: [40, 512], ang: 190, L: 38, f: 0.48, tone: 'leafAccent' },
        { p: [48, 450], ang: -35, L: 30, f: 0.64, tone: 'leafColor' },
        { p: [62, 392], ang: 205, L: 32, f: 0.8, tone: 'leafSoft' },
      ],
      bloom: [78, 344],
    },
  ];

  vines.forEach((vn, vi) => {
    vn.leaves.forEach((lf, li) => {
      const t = Math.round(vn.start + lf.f * vn.dur);
      const grow = s(0.6);
      if (t + grow > INTRO) throw new Error(`Daun ${vn.nm}-${li} melewati intro`);
      layers.push(
        layer(`${vn.nm}-daun-${li + 1}`, [group([leafPath(lf.L, lf.L * 0.36), fill(S.color(lf.tone))])], {
          p: lf.p,
          s: settleIn(t, grow),
          r: anim([[t, lf.ang - 18, 'ink'], [t + grow, lf.ang, 'linear'], ...sway(lf.ang, 3, (li + vi) % 2 === 1)]),
        }),
      );
    });

    layers.push(
      layer(vn.nm, [
        group([
          vn.shape,
          trim(anim([[vn.start, 0, 'ink'], [vn.start + vn.dur, 100]])),
          stroke(S.color('vineColor'), 1.2, { o: S.num('vineOpacity') }),
        ]),
      ]),
    );

    const bt = vn.start + vn.dur - s(0.3);
    const grow = s(0.7);
    if (bt + grow > INTRO) throw new Error(`Bunga ${vn.nm} melewati intro`);
    const petalsOfBloom = [0, 72, 144, 216, 288].map((deg) =>
      group([ellipse([9, 15], [0, -8]), fill(S.color('bloomColor'))], { r: deg }),
    );
    layers.push(
      layer(`${vn.nm}-bunga`, [group([ellipse([7, 7]), fill(S.color('bloomCenter'))]), ...petalsOfBloom], {
        p: vn.bloom,
        s: settleIn(bt, grow),
        r: anim([[bt, -36, 'ink'], [bt + grow, 0, 'linear'], ...sway(0, 4, vi === 1)]),
      }),
    );
  });

  return comp('Hero - sulur kiri', W, H, OP, layers, defs, [
    { tm: 0, cm: 'intro', dr: INTRO },
    { tm: INTRO, cm: 'loop', dr: LOOP },
  ]);
}

/* ------------------------------------------------------------------ */
/* 2b. Hero kanan: sulur tumbuh dari bawah ke atas                     */
/* ------------------------------------------------------------------ */

/** Nilai kurva easing (0..1) pada progres waktu x (0..1). */
function easeAt([x1, y1, x2, y2], x) {
  const bez = (a, b, t) => 3 * a * t * (1 - t) ** 2 + 3 * b * t ** 2 * (1 - t) + t ** 3;
  let lo = 0;
  let hi = 1;
  for (let n = 0; n < 40; n++) {
    const mid = (lo + hi) / 2;
    if (bez(x1, x2, mid) < x) lo = mid;
    else hi = mid;
  }
  return bez(y1, y2, (lo + hi) / 2);
}

/** Waktu (0..1) saat kurva easing mencapai progres p — untuk menyinkronkan daun dengan batang. */
function timeAtProgress(ease, p) {
  let lo = 0;
  let hi = 1;
  for (let n = 0; n < 40; n++) {
    const mid = (lo + hi) / 2;
    if (easeAt(ease, mid) < p) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

function heroVineRight() {
  layerIndex = 0;
  const defs = {
    vineColor: TOKEN.rose,
    vineOpacity: 45,
    leafColor: TOKEN.peach,
    leafAccent: TOKEN.rose,
    leafSoft: TOKEN.lilac,
    bloomColor: TOKEN.peach,
    bloomCenter: TOKEN.rose,
    sparkleColor: TOKEN.rose,
  };
  const S = slotsOf(defs);

  // Kanvas dipangkas mengikuti proporsi sulur kanan (88×448), diambil dari
  // kanvas hero 480×720 pada x 392..480. Geometri sulur sama seperti
  // sebelumnya, tetapi arah path dibalik agar tumbuh dari bawah ke atas dan
  // digeser 24px ke bawah supaya bunga di ujung atas tidak terpotong.
  const X0 = 392;
  const DY = 24;
  const at = ([x, y]) => [x - X0, y + DY];
  const W = 88;
  const H = 448;

  const INTRO = 120; // frame 0–120 (2 detik)
  const OP = 480; // idle loop 120–480 (6 detik)
  const STEM = s(1.6); // batang 96 frame
  const STAGGER = s(0.08); // 80ms antar daun
  const LEAF_GROW = s(0.45);
  const layers = [];

  // Daun berurutan dari bawah ke atas; f = posisi di sepanjang batang (0 = pangkal bawah).
  const leaves = [
    { p: [438, 338], ang: -8, L: 32, f: 0.16, tone: 'leafColor' },
    { p: [432, 276], ang: 170, L: 28, f: 0.32, tone: 'leafSoft' },
    { p: [430, 206], ang: 8, L: 38, f: 0.5, tone: 'leafAccent' },
    { p: [434, 138], ang: 165, L: 26, f: 0.68, tone: 'leafColor' },
    { p: [440, 70], ang: -20, L: 30, f: 0.84, tone: 'leafSoft' },
  ];

  // Bintang kecil: berkelip sekali di akhir intro, lalu diam.
  const SPARK = 102;
  layers.push(
    layer('kilau', [group([star4(6, 1.7), fill(S.color('sparkleColor'))])], {
      p: at([470, 66]),
      s: anim([[SPARK, [0, 0], 'ink'], [SPARK + 10, [104, 104], 'inout'], [INTRO, [100, 100]]]),
      r: anim([[SPARK, 45, 'ink'], [INTRO, 0]]),
      o: anim([[SPARK, 0, 'soft'], [SPARK + 6, 100, 'linear'], [INTRO, 100]]),
    }),
  );

  // Bunga mekar setelah batang selesai.
  const BLOOM = STEM - 4;
  const petalsOfBloom = [0, 72, 144, 216, 288].map((deg) =>
    group([ellipse([9, 15], [0, -8]), fill(S.color('bloomColor'))], { r: deg }),
  );
  layers.push(
    layer('bunga', [group([ellipse([7, 7]), fill(S.color('bloomCenter'))]), ...petalsOfBloom], {
      p: at([446, 6]),
      s: anim([[BLOOM, [0, 0], 'ink'], [BLOOM + 14, [103, 103], 'inout'], [BLOOM + 22, [100, 100]]]),
      r: anim([[BLOOM, -30, 'ink'], [BLOOM + 22, 0]]),
    }),
  );

  // Daun: muncul saat batang mencapai posisinya (minimal berjarak 80ms),
  // skala 0→100% dari pangkal, rotasi 8°, lalu bergoyang ±2° di idle loop.
  let prev = -Infinity;
  leaves.forEach((lf, li) => {
    const reach = Math.round(timeAtProgress(EASE.ink, lf.f) * STEM);
    const t = Math.max(reach, prev + STAGGER);
    prev = t;
    if (t + LEAF_GROW > INTRO) throw new Error(`Daun kanan ${li + 1} melewati intro`);
    const dir = li % 2 === 0 ? 1 : -1;
    const q = (OP - INTRO) / 4;
    layers.push(
      layer(`daun-${li + 1}`, [group([leafPath(lf.L, lf.L * 0.36), fill(S.color(lf.tone))])], {
        p: at(lf.p),
        s: anim([[t, [0, 0], 'ink'], [t + LEAF_GROW, [100, 100]]]),
        r: anim([
          [t, lf.ang - 8 * dir, 'ink'],
          [t + LEAF_GROW, lf.ang, 'linear'],
          [INTRO, lf.ang, 'inout'],
          [INTRO + q, lf.ang + 2 * dir, 'inout'],
          [INTRO + 3 * q, lf.ang - 2 * dir, 'inout'],
          [OP, lf.ang],
        ]),
      }),
    );
  });

  // Batang: path dari pangkal bawah ke ujung atas, tergambar 1,6 detik.
  layers.push(
    layer('batang', [
      group([
        path(
          [at([440, 404]), at([430, 196]), at([446, 6])],
          [[0, 0], [-10, 60], [-12, 62]],
          [[-14, -62], [10, -60], [0, 0]],
        ),
        trim(anim([[0, 0, 'ink'], [STEM, 100]])),
        stroke(S.color('vineColor'), 1.2, { o: S.num('vineOpacity') }),
      ]),
    ]),
  );

  return comp('Hero - sulur kanan', W, H, OP, layers, defs, [
    { tm: 0, cm: 'intro', dr: INTRO },
    { tm: INTRO, cm: 'loop', dr: OP - INTRO },
  ]);
}

/* ------------------------------------------------------------------ */
/* 3. Ikon keunggulan — geometri lucide (24 unit) diperbesar 4× ke 96×96 */
/* ------------------------------------------------------------------ */

// Satu keluarga: kanvas, durasi, easing, ketebalan garis, dan ketukan sama.
const ICON = 96;
const K = 4; // skala lucide 24 → 96
const ICON_STROKE = 1.5 * K; // = stroke 1.5 lucide; tampil 1.5px pada ukuran 24px
const ICON_OP = s(1.2); // 72 frame, diputar sekali
const BEAT = {
  outline: [0, s(0.6)], // garis utama tergambar
  accent: [s(0.5), s(0.9)], // aksen terakota masuk
  finish: [s(0.9), s(1.2) - 1], // gestur penutup (overshoot/tekan/denyut)
};
const iconDefs = { strokeColor: TOKEN.wine, accentColor: TOKEN.rose };

/** Skalakan titik/tangen lucide ke kanvas 96. */
const k4 = (pts) => pts.map(([x, y]) => [x * K, y * K]);
const lpath = (v, i, o, c = false) => path(k4(v), i && k4(i), o && k4(o), c);
const lshape = (v, i, o, c = false) => shapeVal(k4(v), i && k4(i), o && k4(o), c);

/** Garis utama ikon yang tergambar pada ketukan "outline". */
const outlineGroup = (S, shape) =>
  group([shape, trim(anim([[BEAT.outline[0], 0, 'ink'], [BEAT.outline[1], 100]])), stroke(S.color('strokeColor'), ICON_STROKE)]);

function iconShield() {
  layerIndex = 0;
  const S = slotsOf(iconDefs);
  // lucide shield-check, dimulai dari puncak tengah agar tergambar simetris.
  const shield = lpath(
    [[12, 2.3], [19, 5], [20, 6], [20, 13], [12, 22], [4, 13], [4, 6], [5, 5]],
    [[-1.6, 1.4], [-2, 0], [0, -0.55], [0, 0], [4.5, -1.5], [0, 5], [0, 0], [-0.55, 0]],
    [[1.6, 1.4], [0.55, 0], [0, 0], [0, 5], [-4.5, -1.5], [0, 0], [0, -0.55], [2, 0]],
    true,
  );
  // Centang kiri → kanan; ujungnya melewati target ~5% lalu kembali.
  const tick = (tip) => lshape([[9, 12], [11, 14], tip]);
  const [a0, a1] = BEAT.accent;
  return comp('Ikon - bebas iklan', ICON, ICON, ICON_OP, [
    layer('centang', [
      group([
        { ty: 'sh', ks: anim([[a0, tick([15.2, 9.8]), 'inout'], [a1, tick([15.2, 9.8]), 'inout'], [BEAT.finish[1], tick([15, 10])]]) },
        trim(anim([[a0, 0, 'ink'], [a1, 100]])),
        stroke(S.color('accentColor'), ICON_STROKE),
      ]),
    ]),
    layer('perisai', [outlineGroup(S, shield)]),
  ], iconDefs);
}

function iconEnvelope() {
  layerIndex = 0;
  const S = slotsOf(iconDefs);
  // lucide mail: badan 20×16 r2. Tutup mulai terbuka ke atas lalu menutup.
  const flap = (apexY) => lshape([[22, 7], [12, apexY], [2, 7]], [[0, 0], [1.2, 0], [0, 0]], [[0, 0], [-1.2, 0], [0, 0]]);
  const [a0, a1] = BEAT.accent;
  const [f0, f1] = BEAT.finish;
  return comp('Ikon - amplop utuh', ICON, ICON, ICON_OP, [
    // Segel bulat terakota "menekan": 120% → 100% di ujung tutup.
    layer('segel', [group([ellipse([4.4 * K, 4.4 * K]), fill(S.color('accentColor'))])], {
      p: [12 * K, 13.3 * K],
      s: anim([[f0, [120, 120], 'ink'], [f1, [100, 100]]]),
      o: anim([[f0, 0, 'soft'], [f0 + s(0.08), 100]]),
    }),
    layer('tutup', [
      group([
        // Tutup tergambar dalam posisi terbuka (menunjuk ke atas), lalu menutup.
        { ty: 'sh', ks: anim([[a0, flap(1.5), 'inout'], [a1, flap(13.3)]]) },
        trim(anim([[s(0.2), 0, 'ink'], [a0, 100]])),
        stroke(S.color('strokeColor'), ICON_STROKE),
      ]),
    ]),
    layer('badan', [outlineGroup(S, rect([20 * K, 16 * K], [12 * K, 12 * K], 2 * K))]),
  ], iconDefs);
}

function iconChat() {
  layerIndex = 0;
  const S = slotsOf(iconDefs);
  // lucide message-square-heart.
  const bubble = lpath(
    [[3, 5], [5, 3], [19, 3], [21, 5], [21, 15], [19, 17], [7, 17], [3, 21]],
    [[0, 0], [-1.1, 0], [0, 0], [0, -1.1], [0, 0], [1.1, 0], [0, 0], [0, 0]],
    [[0, -1.1], [0, 0], [1.1, 0], [0, 0], [0, 1.1], [0, 0], [0, 0], [0, 0]],
    true,
  );
  const [a0, a1] = BEAT.accent;
  const [f0, f1] = BEAT.finish;
  const peak = f0 + Math.round((f1 - f0) * 0.35);
  return comp('Ikon - link personal', ICON, ICON, ICON_OP, [
    // Hati muncul, lalu satu denyut seperti detak jantung (cepat naik, turun pelan).
    layer('hati', [group([heartPath(0.3 * K), stroke(S.color('accentColor'), ICON_STROKE)])], {
      p: [12 * K, 10.2 * K],
      s: anim([
        [a0, [0, 0], 'ink'],
        [a1, [100, 100], 'soft'],
        [peak, [115, 115], 'inout'],
        [f1, [100, 100]],
      ]),
    }),
    layer('gelembung', [outlineGroup(S, bubble)]),
  ], iconDefs);
}

/* ------------------------------------------------------------------ */
/* 4. CTA: dua cincin bertaut + bintang (di atas latar cokelat tua)    */
/* ------------------------------------------------------------------ */

function ctaRings() {
  layerIndex = 0;
  // Warna terang agar kontras di latar --brand-wine (#3B2418).
  const defs = { ringLeft: TOKEN.peach, ringRight: TOKEN.ivory, gemColor: TOKEN.ivory, sparkleColor: TOKEN.peach };
  const S = slotsOf(defs);
  const W = 200;
  const H = 100;
  const INTRO = s(1.8); // 108 frame, sekali
  const OP = INTRO + s(4); // idle loop 108–348
  const LOOP = OP - INTRO;
  const R = 26; // jari-jari cincin
  const CY = 56;
  const LX = 83;
  const RX = 117;
  const SLIDE = s(0.9); // cincin meluncur & bertaut
  const TRAVEL = 50;
  const DECEL = [0.16, 0.84, 0.3, 1]; // melambat di akhir
  EASE.decel = DECEL;

  const ringLayer = (nm, cx, from, color) =>
    layer(nm, [group([ellipse([R * 2, R * 2]), stroke(S.color(color), 1.5)])], {
      p: anim([[0, [from, CY], 'decel'], [SLIDE, [cx, CY]]]),
      o: anim([[0, 0, 'soft'], [s(0.3), 100]]),
    });

  // Lapisan paling bawah dulu (urutan array Lottie: elemen pertama = paling atas).
  const left = ringLayer('cincin-kiri', LX, LX - TRAVEL, 'ringLeft');
  const right = ringLayer('cincin-kanan', RX, RX + TRAVEL, 'ringRight');

  // Efek bertaut: potongan busur cincin kiri digambar ulang DI ATAS cincin
  // kanan pada titik potong atas, jadi cincin kanan tampak lewat di bawahnya
  // di atas dan di atasnya di bawah. Busur menempel ke cincin kiri (parent).
  const dx = (RX - LX) / 2;
  const angleFromTop = (Math.atan2(dx, Math.sqrt(R * R - dx * dx)) * 180) / Math.PI; // searah jarum jam dari atas
  const centerPct = (angleFromTop / 360) * 100;
  const arc = layer('cincin-kiri-busur', [
    group([
      ellipse([R * 2, R * 2]),
      trim(st(centerPct + 4), { start: st(centerPct - 4) }),
      stroke(S.color('ringLeft'), 1.5, { cap: 1 }),
    ]),
  ], { p: [0, 0] });
  arc.parent = left.ind;
  arc.ks.o = anim([[0, 0, 'soft'], [s(0.3), 100]]);

  // Bintang besar di atas titik taut: 0 → 110% → 100%, berputar 90°.
  const GEM = SLIDE - s(0.05);
  const gem = layer('bintang-besar', [group([star4(8, 2.4), fill(S.color('gemColor'))])], {
    p: [(LX + RX) / 2, 20],
    s: anim([[GEM, [0, 0], 'ink'], [GEM + s(0.25), [110, 110], 'inout'], [GEM + s(0.45), [100, 100]]]),
    r: anim([[GEM, -90, 'ink'], [GEM + s(0.45), 0]]),
  });

  // Bintang kecil: muncul bergantian saat intro, lalu berkelip pelan (40%↔100%).
  const sparkles = [
    { p: [38, 30], r: 5 },
    { p: [164, 24], r: 6 },
    { p: [176, 80], r: 4 },
    { p: [26, 76], r: 5 },
  ];
  const BREATH = s(2.0);
  const sparkLayers = sparkles.map((sp, n) => {
    const at = s(1.05) + n * s(0.12);
    if (at + s(0.35) > INTRO) throw new Error('Bintang kecil melewati intro');
    const phase = Math.round(INTRO + ((LOOP - BREATH) / (sparkles.length - 1)) * n);
    const op = [[at, 0, 'soft'], [at + s(0.35), 100, 'linear'], [INTRO, 100, 'inout']];
    if (phase > INTRO) op.push([phase, 100, 'inout']);
    op.push([phase + BREATH / 2, 40, 'inout'], [phase + BREATH, 100, 'linear']);
    if (phase + BREATH < OP) op.push([OP, 100]);
    return layer(`bintang-kecil-${n + 1}`, [group([star4(sp.r, sp.r * 0.28), fill(S.color('sparkleColor'))])], {
      p: sp.p,
      s: anim([[at, [0, 0], 'ink'], [at + s(0.35), [100, 100]]]),
      o: anim(op),
    });
  });

  return comp('CTA - cincin bertaut', W, H, OP, [...sparkLayers, gem, arc, right, left], defs, [
    { tm: 0, cm: 'intro', dr: INTRO },
    { tm: INTRO, cm: 'loop', dr: LOOP },
  ]);
}

/* ------------------------------------------------------------------ */

/* ------------------------------------------------------------------ */
/* 5. Loading tombol: dua cincin kecil (latar tombol cokelat tua)       */
/* ------------------------------------------------------------------ */

function loadingRings() {
  layerIndex = 0;
  const defs = { ringA: TOKEN.ivory, ringB: TOKEN.peach };
  const S = slotsOf(defs);
  const W = 24;
  const C = W / 2;
  const OP = s(1.2); // 72 frame, loop mulus
  const ORBIT = 3; // jarak pusat cincin ke titik tengah bersama → bertumpuk seperti ikon CTA
  const R = 5; // jari-jari cincin

  // Tiap cincin berada di grup yang berporos di titik tengah; memutar grup
  // membuat cincin mengorbit. Cincin A searah jarum jam, B berlawanan, satu
  // putaran penuh dengan ease-in-out: diam sejenak saat bertaut (awal/akhir),
  // menyatu di atas & bawah, lalu kembali bertaut. Frame 0 = frame 72 (0° = 360°).
  const orbit = (nm, side, dir, color) =>
    layer(nm, [
      group(
        [group([ellipse([R * 2, R * 2], [side * ORBIT, 0]), stroke(S.color(color), 1.5)])],
        { p: [C, C], r: anim([[0, 0, 'inout'], [OP, 360 * dir]]) },
      ),
    ]);

  return comp('Loading - cincin', W, W, OP, [
    orbit('cincin-a', -1, 1, 'ringA'),
    orbit('cincin-b', 1, -1, 'ringB'),
  ], defs, [{ tm: 0, cm: 'loop', dr: OP }]);
}

/* ------------------------------------------------------------------ */
/* 6. Login berhasil: segel lilin + centang + dua bintang               */
/* ------------------------------------------------------------------ */

/**
 * Tepi segel lilin: lingkaran dengan gelombang lembut yang tingginya tidak
 * seragam (lilin yang meluber tidak pernah rapi). Pola tinggi tetap
 * (deterministik), jadi hasil generator selalu sama.
 */
function waxSealPath(cx, cy, radius, amps) {
  const n = amps.length * 2;
  const v = [];
  const i = [];
  const o = [];
  for (let k = 0; k < n; k++) {
    const ang = (Math.PI * 2 * k) / n - Math.PI / 2;
    const a = amps[Math.floor(k / 2)];
    const rad = k % 2 === 0 ? radius + a : radius - a * 0.35;
    const [x, y] = [cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad];
    // Tangen searah keliling → tepi membulat, bukan bergerigi.
    const len = ((Math.PI * 2 * rad) / n) * 0.42;
    const [tx, ty] = [-Math.sin(ang) * len, Math.cos(ang) * len];
    v.push([x, y]);
    i.push([-tx, -ty]);
    o.push([tx, ty]);
  }
  return path(v, i, o, true);
}

function loginSuccess() {
  layerIndex = 0;
  const defs = {
    sealColor: TOKEN.rose,
    rimColor: TOKEN.ivory,
    rimOpacity: 35,
    checkColor: TOKEN.ivory,
    sparkleColor: TOKEN.rose,
  };
  const S = slotsOf(defs);
  const W = 72;
  const C = W / 2;
  const OP = s(1.0); // 60 frame, sekali

  // 1) Segel: 0 → 105% → 100%, sedikit berputar seolah ditekan.
  const SEAL_IN = s(0.4);
  const SEAL_SETTLE = s(0.55);
  const seal = layer('segel', [
    // Lingkar cetakan di dalam segel, seperti bekas stempel.
    group([ellipse([34, 34], [0, 0]), stroke(S.color('rimColor'), 1.2, { o: S.num('rimOpacity') })]),
    group([waxSealPath(0, 0, 22.5, [1.1, 1.9, 0.7, 1.5, 2.1, 0.9, 1.6, 0.6, 1.3]), fill(S.color('sealColor'))]),
  ], {
    p: [C, C],
    s: anim([[0, [0, 0], 'ink'], [SEAL_IN, [105, 105], 'inout'], [SEAL_SETTLE, [100, 100]]]),
    r: anim([[0, -12, 'ink'], [SEAL_SETTLE, 0]]),
    o: anim([[0, 0, 'soft'], [s(0.12), 100]]),
  });

  // 2) Centang krem tergambar kiri → kanan di atas segel.
  const check = layer('centang', [
    group([
      path([[27, 37], [33.5, 43.5], [46, 30]]),
      trim(anim([[s(0.38), 0, 'ink'], [s(0.78), 100]])),
      stroke(S.color('checkColor'), 3.6),
    ]),
  ]);

  // 3) Dua bintang kecil berkelip sekali, bergantian.
  const twinkle = (nm, p, r, at) =>
    layer(nm, [group([star4(r, r * 0.3), fill(S.color('sparkleColor'))])], {
      p,
      s: anim([[at, [0, 0], 'ink'], [at + s(0.22), [100, 100]]]),
      r: anim([[at, -45, 'ink'], [at + s(0.22), 0]]),
      o: anim([[at, 0, 'soft'], [at + s(0.1), 100, 'inout'], [at + s(0.18), 55, 'inout'], [OP - 1, 100]]),
    });

  return comp('Login berhasil', W, W, OP, [
    twinkle('bintang-1', [61, 12], 4.5, s(0.6)),
    twinkle('bintang-2', [11, 59], 3.5, s(0.7)),
    check,
    seal,
  ], defs);
}

/* ------------------------------------------------------------------ */
/* 7. Akun berhasil dibuat: amplop terbuka, kartu berhati keluar        */
/* ------------------------------------------------------------------ */

function registerSuccess() {
  layerIndex = 0;
  const defs = {
    lineColor: TOKEN.wine, // garis, sama dengan ikon amplop
    paperColor: TOKEN.ivory, // amplop krem
    paperShade: TOKEN.lilac, // bagian dalam amplop
    cardColor: '#FFFDF9',
    detailColor: TOKEN.peach, // garis "teks" di kartu
    accentColor: TOKEN.rose, // segel & hati
    sparkleColor: TOKEN.rose,
  };
  const S = slotsOf(defs);
  const W = 160;
  const OP = s(2.0); // 120 frame, sekali
  const LINE = 4; // ujung & sambungan bulat seperti ikon lucide

  // Amplop: x 30–130, y 68–140 (rasio 20:14 seperti lucide mail).
  const L = 30, R = 130, T = 68, B = 140, CX = 80, RAD = 7;
  const line = () => stroke(S.color('lineColor'), LINE);

  // 1) Amplop muncul dari bawah: fade + naik 14px (0–0,5 dtk).
  const RISE = [0, s(0.5)];
  const rise = () => ({
    p: anim([[RISE[0], [0, 14], 'soft'], [RISE[1], [0, 0]]]),
    o: anim([[RISE[0], 0, 'soft'], [s(0.35), 100]]),
  });

  // 2) Segel memudar (0,58–0,82 dtk), lalu tutup terbuka ke atas (0,78–1,2 dtk).
  const SEAL_OUT = [s(0.58), s(0.82)];
  const FLAP = [s(0.78), s(1.2)];
  const FLAP_MID = Math.round((FLAP[0] + FLAP[1]) / 2); // tutup tepat rata dengan tepi atas
  const FLAP_CLOSED = T + 40;
  const FLAP_OPEN = T - 38;
  // Isian sedikit masuk ke dalam garis tepi agar garis amplop tidak tertutup/dobel;
  // garis tutup hanya dua diagonal (tepi atas sudah digambar badan amplop).
  const flapFill = (apexY) =>
    shapeVal([[L + 3, T + 2], [CX, apexY], [R - 3, T + 2]], [[0, 0], [5, 0], [0, 0]], [[0, 0], [-5, 0], [0, 0]], true);
  const flapLine = (apexY) =>
    shapeVal([[L + 1, T + 1], [CX, apexY], [R - 1, T + 1]], [[0, 0], [5, 0], [0, 0]], [[0, 0], [-5, 0], [0, 0]]);
  const flapKeys = (fn) => ({ ty: 'sh', ks: anim([[FLAP[0], fn(FLAP_CLOSED), 'inout'], [FLAP[1], fn(FLAP_OPEN)]]) });
  const flap = (paint) => [
    group([flapKeys(flapLine), line()]),
    group([flapKeys(flapFill), fill(S.color(paint))]),
  ];

  // 3) Kartu naik perlahan dari dalam amplop (1,0–1,6 dtk).
  const CARD = [s(1.08), s(1.6)];
  const CW = 62, CH = 74, CARD_TOP = 18;
  const cardY = CARD_TOP + CH / 2; // pusat akhir kartu
  const cardDrop = B - CARD_TOP; // mulai tersembunyi di bawah garis kantong
  const HEART_Y = -10; // relatif pusat kartu

  // 4) Hati berdenyut sekali (1,53–1,83 dtk), bintang berkelip bergantian.
  const PULSE = [s(1.53), s(1.83)];

  const card = layer('kartu', [
    group([
      group([heartPath(1.25), fill(S.color('accentColor'))], {
        p: [0, HEART_Y],
        s: anim([
          [PULSE[0], [100, 100], 'inout'],
          [PULSE[0] + Math.round((PULSE[1] - PULSE[0]) * 0.35), [112, 112], 'inout'],
          [PULSE[1], [100, 100]],
        ]),
      }),
      group([path([[-16, 14], [16, 14]]), path([[-10, 23], [10, 23]]), stroke(S.color('detailColor'), 3)]),
      group([rect([CW, CH], [0, 0], 6), fill(S.color('cardColor')), line()]),
    ], {
      p: anim([[CARD[0], [CX, cardY + cardDrop], 'ink'], [CARD[1], [CX, cardY]]]),
    }),
  ]);
  // Kartu dipotong di dalam amplop agar tidak tembus ke bawah.
  card.hasMask = true;
  card.masksProperties = [{
    inv: false, mode: 'a', nm: 'dalam amplop',
    pt: st(shapeVal([[0, -40], [W, -40], [W, B - 3], [0, B - 3]], undefined, undefined, true)),
    o: st(100), x: st(0),
  }];

  // Kantong depan: isian (masuk 2px dari tepi) + garis V.
  const IN = 1;
  const pocketFill = path(
    [[L + IN, T + 2], [CX, FLAP_CLOSED - IN], [R - IN, T + 2], [R - IN, B - RAD], [R - RAD, B - IN], [L + RAD, B - IN], [L + IN, B - RAD]],
    [[0, 0], [5, 0], [0, 0], [0, 0], [RAD * 0.5, 0], [0, 0], [0, RAD * 0.5]],
    [[0, 0], [-5, 0], [0, 0], [0, RAD * 0.5], [0, 0], [-RAD * 0.5, 0], [0, 0]],
    true,
  );
  // Sama persis dengan tutup tertutup, jadi garisnya tidak terlihat dobel.
  const pocketLine = { ty: 'sh', ks: st(flapLine(FLAP_CLOSED)) };
  // Sisi & dasar amplop digambar ulang di atas isian kantong agar tebalnya utuh.
  const c = RAD * 0.55;
  const pocketEdge = path(
    [[L, T + RAD], [L, B - RAD], [L + RAD, B], [R - RAD, B], [R, B - RAD], [R, T + RAD]],
    [[0, 0], [0, 0], [-c, 0], [0, 0], [0, c], [0, 0]],
    [[0, 0], [0, c], [0, 0], [c, 0], [0, 0], [0, 0]],
  );

  const twinkle = (nm, p, r, at) =>
    layer(nm, [group([star4(r, r * 0.3), fill(S.color('sparkleColor'))])], {
      p,
      s: anim([[at, [0, 0], 'ink'], [at + s(0.15), [100, 100]]]),
      r: anim([[at, -45, 'ink'], [at + s(0.15), 0]]),
      o: anim([[at, 0, 'soft'], [at + s(0.07), 100, 'inout'], [at + s(0.12), 55, 'inout'], [Math.min(at + s(0.18), OP - 1), 100]]),
    });

  return comp('Akun berhasil dibuat', W, W, OP, [
    twinkle('bintang-1', [34, 30], 5, s(1.62)),
    twinkle('bintang-2', [127, 20], 4, s(1.72)),
    twinkle('bintang-3', [131, 56], 3.2, s(1.8)),
    layer('segel', [group([ellipse([18, 18]), fill(S.color('accentColor'))])], {
      p: anim([[RISE[0], [CX, T + 33 + 14], 'soft'], [RISE[1], [CX, T + 33]]]),
      o: anim([[RISE[0], 0, 'soft'], [s(0.35), 100, 'soft'], [SEAL_OUT[0], 100, 'soft'], [SEAL_OUT[1], 0]]),
      s: anim([[SEAL_OUT[0], [100, 100], 'soft'], [SEAL_OUT[1], [86, 86]]]),
    }),
    // Tutup menunjuk ke bawah (di depan) sampai rata, lalu berganti layer di belakang kartu.
    layer('tutup-depan', flap('paperColor'), rise(), { op: FLAP_MID }),
    layer('kantong', [group([pocketLine, pocketEdge, line()]), group([pocketFill, fill(S.color('paperColor'))])], rise()),
    card,
    layer('tutup-terbuka', flap('paperShade'), {}, { ip: FLAP_MID }),
    layer('badan', [group([rect([R - L, B - T], [CX, (T + B) / 2], RAD), fill(S.color('paperShade')), line()])], rise()),
  ], defs);
}

/* ------------------------------------------------------------------ */
/* 8. Email reset kata sandi terkirim: amplop terbang, centang di asal */
/* ------------------------------------------------------------------ */

function emailSent() {
  layerIndex = 0;
  const defs = {
    lineColor: TOKEN.wine, // garis amplop, sama dengan ikon amplop
    paperColor: TOKEN.ivory,
    sealColor: TOKEN.rose,
    trailColor: TOKEN.wine,
    trailOpacity: 45,
    checkColor: TOKEN.rose,
  };
  const S = slotsOf(defs);
  const W = 120;
  const OP = s(1.6); // 96 frame, sekali
  const LINE = 3; // proporsional dengan amplop 56px, ujung & sambungan bulat

  // Lintasan: dari posisi awal ke kanan atas, melengkung (ke kanan dulu, lalu naik).
  const P0 = [46, 72];
  const P1 = [100, 22];
  const OUT = [30, 6]; // tangen keluar dari P0
  const IN = [-4, 30]; // tangen masuk ke P1
  const FLY = [s(0.17), s(1.0)]; // 10–60
  const VANISH = [s(0.85), s(1.03)]; // amplop memudar di ujung lintasan
  const TRAIL_FADE = [s(0.95), s(1.4)];
  const CHECK = [s(1.08), s(1.52)];

  // Amplop tersegel (lucide mail): badan 56×40, tutup V, segel bulat terakota.
  const EW = 56, EH = 40, ER = 5;
  const envelope = layer('amplop', [
    group([ellipse([10, 10], [0, 2]), fill(S.color('sealColor'))]),
    group([
      path([[-EW / 2 + 1, -EH / 2 + 1], [0, 3], [EW / 2 - 1, -EH / 2 + 1]], [[0, 0], [3, 0], [0, 0]], [[0, 0], [-3, 0], [0, 0]]),
      stroke(S.color('lineColor'), LINE),
    ]),
    group([rect([EW, EH], [0, 0], ER), fill(S.color('paperColor')), stroke(S.color('lineColor'), LINE)]),
  ], {
    p: (() => {
      const a = anim([[FLY[0], [...P0, 0], 'ink'], [FLY[1], [...P1, 0]]]);
      // Tangen spasial (3D): posisi mengikuti lengkung yang sama dengan jejak.
      a.k[0].to = [...OUT, 0];
      a.k[0].ti = [...IN, 0];
      // Easing posisi spasial memakai satu kurva (bukan per sumbu).
      a.k[0].o = { x: EASE.ink[0], y: EASE.ink[1] };
      a.k[0].i = { x: EASE.ink[2], y: EASE.ink[3] };
      return a;
    })(),
    s: anim([[FLY[0], [100, 100], 'ink'], [FLY[1], [42, 42]]]),
    r: anim([[FLY[0], 0, 'inout'], [s(0.6), -10, 'inout'], [FLY[1], -4]]),
    o: anim([[0, 0, 'soft'], [s(0.1), 100, 'soft'], [VANISH[0], 100, 'soft'], [VANISH[1], 0]]),
  });

  // Jejak putus-putus tipis: tergambar mengikuti amplop, lalu memudar.
  const trailStroke = stroke(S.color('trailColor'), 1.5, { o: S.num('trailOpacity') });
  trailStroke.d = [
    { n: 'd', nm: 'garis', v: st(3) },
    { n: 'g', nm: 'jarak', v: st(4.5) },
    { n: 'o', nm: 'offset', v: st(0) },
  ];
  const trail = layer('jejak', [
    group([
      path([P0, P1], [[0, 0], IN], [OUT, [0, 0]]),
      trim(anim([[FLY[0], 0, 'ink'], [FLY[1], 100]])),
      trailStroke,
    ]),
  ], { o: anim([[TRAIL_FADE[0], 100, 'soft'], [TRAIL_FADE[1], 0]]) });

  // Centang kecil terakota di posisi awal amplop.
  const check = layer('centang', [
    group([
      path([[-11, 1], [-3.5, 8.5], [12, -7]]),
      trim(anim([[CHECK[0], 0, 'ink'], [CHECK[1], 100]])),
      stroke(S.color('checkColor'), 4.5),
    ]),
  ], {
    p: P0,
    s: anim([[CHECK[0], [92, 92], 'soft'], [CHECK[1], [100, 100]]]),
  });

  return comp('Email terkirim', W, W, OP, [check, envelope, trail], defs);
}

/* ------------------------------------------------------------------ */
/* Fallback statis: SVG frame terakhir tiap animasi                    */
/* ------------------------------------------------------------------ */

/**
 * Merender frame terakhir komposisi menjadi SVG statis (hanya subset fitur
 * yang dipakai file ini: path, elips, persegi, bintang, fill, stroke, trim,
 * transform grup/layer, parent). Warna & opasitas slot menjadi variabel CSS
 * `--lot-<slot>` sehingga override slot di website juga berlaku untuk fallback.
 */
function renderStatic(data) {
  const r = (n) => +(+n).toFixed(2);
  const last = (prop) => {
    const v = prop.a ? prop.k[prop.k.length - 1].s : prop.k;
    return Array.isArray(v) && v.length === 1 ? v[0] : v;
  };
  const css = (c) => `rgb(${c.slice(0, 3).map((x) => Math.round(x * 255)).join(',')})`;
  const paint = (prop, kind) => {
    if (prop.sid) {
      const def = data.slots[prop.sid].p.k;
      return kind === 'color' ? `var(--lot-${prop.sid},${css(def)})` : `calc(var(--lot-${prop.sid},${def}) / 100)`;
    }
    const v = last(prop);
    return kind === 'color' ? css(v) : r(v / 100);
  };
  const xform = (t) => {
    const p = last(t.p);
    const a = last(t.a);
    const sc = last(t.s);
    const rot = last(t.r);
    const parts = [];
    if (p[0] || p[1]) parts.push(`translate(${r(p[0])} ${r(p[1])})`);
    if (rot) parts.push(`rotate(${r(rot)})`);
    if (sc[0] !== 100 || sc[1] !== 100) parts.push(`scale(${r(sc[0] / 100)} ${r(sc[1] / 100)})`);
    if (a[0] || a[1]) parts.push(`translate(${r(-a[0])} ${r(-a[1])})`);
    return parts.join(' ');
  };
  const pathD = ({ v, i, o, c }) => {
    let d = `M${r(v[0][0])} ${r(v[0][1])}`;
    const seg = (from, to) =>
      ` C${r(v[from][0] + o[from][0])} ${r(v[from][1] + o[from][1])} ${r(v[to][0] + i[to][0])} ${r(v[to][1] + i[to][1])} ${r(v[to][0])} ${r(v[to][1])}`;
    for (let n = 1; n < v.length; n++) d += seg(n - 1, n);
    if (c) d += seg(v.length - 1, 0) + 'Z';
    return d;
  };
  const geometry = (it) => {
    if (it.ty === 'sh') return { tag: 'path', attrs: { d: pathD(last(it.ks)) } };
    if (it.ty === 'el') {
      const [cx, cy] = last(it.p);
      const [w, h] = last(it.s);
      return { tag: 'ellipse', attrs: { cx: r(cx), cy: r(cy), rx: r(w / 2), ry: r(h / 2) }, circle: { cx, cy } };
    }
    if (it.ty === 'rc') {
      const [cx, cy] = last(it.p);
      const [w, h] = last(it.s);
      return { tag: 'rect', attrs: { x: r(cx - w / 2), y: r(cy - h / 2), width: r(w), height: r(h), rx: r(last(it.r)) } };
    }
    if (it.ty === 'sr') {
      const n = last(it.pt);
      const or = last(it.or);
      const ir = last(it.ir);
      const pts = [];
      for (let k = 0; k < n * 2; k++) {
        const ang = (Math.PI / n) * k - Math.PI / 2;
        const rad = k % 2 === 0 ? or : ir;
        pts.push(`${r(Math.cos(ang) * rad)} ${r(Math.sin(ang) * rad)}`);
      }
      return { tag: 'path', attrs: { d: `M${pts.join(' L')}Z` } };
    }
    return null;
  };
  const attrStr = (o) => Object.entries(o).map(([k, v]) => `${k}="${v}"`).join(' ');

  /** Isi grup; item pertama di Lottie digambar paling atas, jadi urutan dibalik. */
  const renderItems = (items) => {
    const shapes = [];
    const out = [];
    let trimSpec = null;
    for (const it of items) {
      if (it.ty === 'gr') {
        const t = it.it.find((x) => x.ty === 'tr');
        const inner = renderItems(it.it.filter((x) => x.ty !== 'tr'));
        const op = last(t.o);
        if (op <= 0 || !inner) continue;
        out.push(`<g transform="${xform(t)}"${op < 100 ? ` opacity="${r(op / 100)}"` : ''}>${inner}</g>`);
      } else if (it.ty === 'tm') {
        trimSpec = { s: last(it.s), e: last(it.e) };
      } else if (it.ty === 'fl' || it.ty === 'st') {
        const style =
          it.ty === 'fl'
            ? `fill:${paint(it.c, 'color')};fill-opacity:${paint(it.o, 'num')};stroke:none`
            : `fill:none;stroke:${paint(it.c, 'color')};stroke-opacity:${paint(it.o, 'num')};stroke-width:${r(last(it.w))};stroke-linecap:${['butt', 'butt', 'round', 'square'][it.lc]};stroke-linejoin:round`;
        for (const g of shapes) {
          if (!g) continue;
          const extra = {};
          if (trimSpec && trimSpec.e - trimSpec.s < 100) {
            if (trimSpec.e <= trimSpec.s) continue;
            // Trim parsial (busur cincin): pathLength 100, mulai dari jam 12 seperti elips Lottie.
            extra.pathLength = 100;
            extra['stroke-dasharray'] = `${r(trimSpec.e - trimSpec.s)} 100`;
            extra['stroke-dashoffset'] = r(-trimSpec.s);
            if (g.circle) extra.transform = `rotate(-90 ${r(g.circle.cx)} ${r(g.circle.cy)})`;
          }
          out.push(`<${g.tag} ${attrStr({ ...g.attrs, ...extra })} style="${style}"/>`);
        }
      } else {
        shapes.push(geometry(it));
      }
    }
    return out.reverse().join('');
  };

  const byInd = new Map(data.layers.map((l) => [l.ind, l]));
  const renderLayer = (l) => {
    if (l.op < data.op) return '';
    const op = last(l.ks.o);
    const sc = last(l.ks.s);
    if (op <= 0 || sc[0] === 0 || sc[1] === 0) return '';
    let body = `<g transform="${xform(l.ks)}"${op < 100 ? ` opacity="${r(op / 100)}"` : ''}>${renderItems(l.shapes)}</g>`;
    for (let parent = l.parent && byInd.get(l.parent); parent; parent = parent.parent && byInd.get(parent.parent)) {
      body = `<g transform="${xform(parent.ks)}">${body}</g>`;
    }
    return body;
  };
  const body = [...data.layers].reverse().map(renderLayer).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${data.w} ${data.h}" preserveAspectRatio="xMidYMid meet" width="100%" height="100%">${body}</svg>`;
}

/* ------------------------------------------------------------------ */

rmSync(join(ROOT, 'src', 'assets', 'lottie'), { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
const files = {
  'ornament.json': ornament(),
  'hero-vine-left.json': heroVineLeft(),
  'hero-vine-right.json': heroVineRight(),
  'icon-shield.json': iconShield(),
  'icon-envelope.json': iconEnvelope(),
  'icon-chat.json': iconChat(),
  'cta-rings.json': ctaRings(),
  'loading-rings.json': loadingRings(),
  'login-success.json': loginSuccess(),
  'register-success.json': registerSuccess(),
  'email-sent.json': emailSent(),
};
const fallbacks = {};
for (const [name, data] of Object.entries(files)) {
  const json = JSON.stringify(data);
  writeFileSync(join(OUT, name), json);
  fallbacks[name] = renderStatic(data);
  const loop = data.markers.find((m) => m.cm === 'loop');
  console.log(
    `✓ ${name}  ${data.w}×${data.h}  ${data.op} frame @${data.fr}fps` +
      (loop ? `  (loop dari frame ${loop.tm})` : '') +
      `  slot: ${Object.keys(data.slots).join(', ')}  ${(json.length / 1024).toFixed(1)} KB` +
      `  (fallback SVG ${(fallbacks[name].length / 1024).toFixed(1)} KB)`,
  );
}

// Fallback statis dibundel bersama komponen (tanpa request tambahan), jadi
// area animasi langsung terisi tanpa menunggu apa pun.
writeFileSync(
  join(ROOT, 'src', 'components', 'marketing', 'lottieFallbacks.ts'),
  `/* File ini dibuat otomatis oleh scripts/build-lottie.mjs — jangan diedit manual. */\n` +
    `/** SVG statis frame terakhir tiap animasi di public/lottie (fallback & reduced motion). */\n` +
    `export const LOTTIE_FALLBACKS: Record<string, string> = ${JSON.stringify(fallbacks, null, 2)};\n`,
);
console.log('✓ fallback statis → src/components/marketing/lottieFallbacks.ts');
