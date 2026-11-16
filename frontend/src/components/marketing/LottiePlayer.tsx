import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { AnimationItem } from 'lottie-web';
import { LOTTIE_FALLBACKS } from './lottieFallbacks';

/** Nilai slot: warna hex (#RRGGBB) atau angka (mis. opasitas 0–100). */
export type LottieSlots = Record<string, string | number>;

interface LottiePlayerProps {
  /** Nama file di public/lottie, mis. "hero-vine-left.json". */
  name: string;
  /** Timpa nilai slot bawaan file (warna/opasitas); berlaku juga untuk fallback statis. */
  slots?: LottieSlots;
  /**
   * true: intro (0..marker "loop") diputar sekali lalu segmen idle diulang.
   * false: diputar sekali dan tidak diulang saat di-scroll balik.
   */
  loop?: boolean;
  /** Jeda (ms) setelah elemen pemicu terlihat sebelum mulai — untuk animasi berurutan. */
  delay?: number;
  /**
   * Elemen yang diamati untuk memuat & memutar. Default elemen ini sendiri.
   * Beberapa pemutar bisa berbagi satu pemicu (mis. baris ikon) agar mulai bersamaan + jeda.
   */
  trigger?: React.RefObject<Element | null>;
  /**
   * 'always' (bawaan): frame terakhir tampil sampai Lottie mulai main.
   * 'reduced': hanya untuk reduced motion — untuk animasi yang muncul
   * mendadak (mis. konfirmasi), agar tidak terlihat hasil akhirnya dulu.
   */
  fallback?: 'always' | 'reduced';
  className?: string;
}

type LottieData = {
  op: number;
  markers?: { tm: number; cm: string }[];
  slots?: Record<string, { p: { a: 0; k: unknown } }>;
};

/* ---------- Pemuatan (sekali per file / per halaman) ---------- */

const dataCache = new Map<string, Promise<LottieData>>();
function loadData(name: string): Promise<LottieData> {
  let p = dataCache.get(name);
  if (!p) {
    p = fetch(`${import.meta.env.BASE_URL}lottie/${name}`).then((r) => {
      if (!r.ok) throw new Error(`Lottie ${name}: ${r.status}`);
      return r.json();
    });
    p.catch(() => dataCache.delete(name));
    dataCache.set(name, p);
  }
  return p;
}

let playerPromise: Promise<typeof import('lottie-web/build/player/lottie_light')['default']> | null = null;
const loadPlayer = () =>
  (playerPromise ??= import('lottie-web/build/player/lottie_light').then((m) => m.default));

const hexToRgba = (hex: string) => {
  const n = parseInt(hex.replace('#', ''), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255, 1];
};

/** Salinan per instance (lottie-web memodifikasi objeknya) dengan slot yang ditimpa. */
function withSlots(data: LottieData, overrides?: LottieSlots): LottieData {
  const copy: LottieData = structuredClone(data);
  if (overrides && copy.slots) {
    for (const [sid, value] of Object.entries(overrides)) {
      if (copy.slots[sid]) copy.slots[sid].p.k = typeof value === 'string' ? hexToRgba(value) : value;
    }
  }
  return copy;
}

/**
 * Ambil file & pustaka lebih awal (mis. loader tombol yang harus siap
 * seketika saat ditekan). Tidak melakukan apa-apa untuk reduced motion.
 */
export function preloadLottie(name: string) {
  if (prefersReducedMotion()) return;
  loadData(name).catch(() => {});
  loadPlayer().catch(() => {});
}

function prefersReducedMotion() {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}


/* ---------- IntersectionObserver bersama ---------- */

type IOCallback = (visible: boolean) => void;
const observers = new Map<string, { io: IntersectionObserver; subs: Map<Element, Set<IOCallback>> }>();

/** Satu IntersectionObserver per konfigurasi, dipakai bersama semua pemutar. */
function observe(el: Element, opts: { rootMargin: string; threshold: number }, cb: IOCallback) {
  const key = `${opts.rootMargin}|${opts.threshold}`;
  let entry = observers.get(key);
  if (!entry) {
    const subs = new Map<Element, Set<IOCallback>>();
    const io = new IntersectionObserver(
      (records) => records.forEach((r) => subs.get(r.target)?.forEach((fn) => fn(r.isIntersecting))),
      opts,
    );
    entry = { io, subs };
    observers.set(key, entry);
  }
  const { io, subs } = entry;
  let set = subs.get(el);
  if (!set) {
    set = new Set();
    subs.set(el, set);
    io.observe(el);
  }
  set.add(cb);
  const own = set;
  return () => {
    // Aman dipanggil berulang: hanya lepas pengamatan bila set ini masih milik elemen tsb.
    own.delete(cb);
    if (own.size === 0 && subs.get(el) === own) {
      subs.delete(el);
      io.unobserve(el);
    }
  };
}

const NEAR = { rootMargin: '200px 0px', threshold: 0 }; // mulai memuat
const VISIBLE = { rootMargin: '0px', threshold: 0.2 }; // putar / jeda

/* ---------- Komponen ---------- */

/**
 * Pemutar Lottie dekoratif (lottie-web light, renderer SVG).
 *
 * - Fallback SVG statis (frame terakhir) tampil sejak render pertama, jadi
 *   tidak ada area kosong atau pergeseran layout; diganti Lottie saat mulai main.
 * - File & pustaka baru dimuat saat elemen ±200px dari viewport.
 * - Hanya berputar saat terlihat; dijeda saat keluar viewport.
 * - prefers-reduced-motion: tetap menampilkan frame terakhir, Lottie tidak dimuat.
 */
export const LottiePlayer: React.FC<LottiePlayerProps> = ({
  name,
  slots,
  loop = false,
  delay = 0,
  trigger,
  fallback = 'always',
  className = '',
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false); // Lottie sudah mulai main → sembunyikan fallback
  const slotsKey = slots ? JSON.stringify(slots) : '';
  const [reduced] = useState(prefersReducedMotion);
  const showFallback = fallback === 'always' || reduced;

  const fallbackStyle = useMemo(() => {
    const style: Record<string, string> = {};
    if (slots) {
      for (const [sid, v] of Object.entries(slots)) style[`--lot-${sid}`] = String(v);
    }
    return style as React.CSSProperties;
  }, [slotsKey]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const target = trigger?.current ?? rootRef.current;
    const stage = stageRef.current;
    if (!target || !stage || prefersReducedMotion() || !('IntersectionObserver' in window)) return;

    let anim: AnimationItem | null = null;
    let loopFrom: number | undefined;
    let cancelled = false;
    let visible = false;
    let started = false;
    let finished = false;
    let timer: number | undefined;
    const cleanups: (() => void)[] = [];

    const start = () => {
      if (!anim || started || cancelled) return;
      started = true;
      setLive(true);
      const a = anim;
      const total = a.totalFrames;
      if (loopFrom === 0) {
        // Seluruh animasi adalah loop (mis. loading): langsung diulang tanpa intro.
        a.loop = true;
        a.playSegments([0, total], true);
      } else if (loopFrom !== undefined) {
        // Antrean segmen lottie-web tidak mengulang segmen terakhir, jadi
        // segmen idle dipasang manual setelah intro selesai.
        const onIntroDone = () => {
          a.removeEventListener('complete', onIntroDone);
          a.loop = true;
          a.playSegments([loopFrom!, total], true);
        };
        a.addEventListener('complete', onIntroDone);
        a.playSegments([0, loopFrom], true);
      } else {
        a.addEventListener('complete', () => {
          finished = true;
        });
        a.playSegments([0, total], true);
      }
      if (!visible) a.pause();
    };

    const onVisibility = (isVisible: boolean) => {
      visible = isVisible;
      if (!anim) return;
      if (isVisible) {
        if (!started) {
          window.clearTimeout(timer);
          timer = window.setTimeout(start, delay);
        } else if (!finished) {
          anim.play();
        }
      } else {
        window.clearTimeout(timer);
        if (started && !finished) anim.pause();
      }
    };

    const load = () => {
      Promise.all([loadData(name), loadPlayer()])
        .then(([raw, lottie]) => {
          if (cancelled) return;
          loopFrom = loop ? raw.markers?.find((m) => m.cm === 'loop')?.tm : undefined;
          anim = lottie.loadAnimation({
            container: stage,
            renderer: 'svg',
            loop: false,
            autoplay: false,
            animationData: withSlots(raw, slotsKey ? JSON.parse(slotsKey) : undefined),
            rendererSettings: { preserveAspectRatio: 'xMidYMid meet' },
          });
          anim.goToAndStop(0, true);
          onVisibility(visible);
        })
        .catch(() => {
          /* Dekorasi saja: bila gagal, fallback statis tetap tampil. */
        });
    };

    // 1) Muat saat hampir terlihat (sekali).
    let requested = false;
    const stopNear = observe(target, NEAR, (near) => {
      if (near && !requested) {
        requested = true;
        stopNear();
        load();
      }
    });
    cleanups.push(stopNear);
    // 2) Putar / jeda mengikuti visibilitas.
    cleanups.push(observe(target, VISIBLE, onVisibility));

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      cleanups.forEach((fn) => fn());
      anim?.destroy();
      setLive(false);
    };
  }, [name, slotsKey, loop, delay, trigger]);

  // Bawaan relative agar fallback & panggung bisa ditumpuk; jangan timpa posisi dari className.
  const position = /\b(absolute|fixed)\b/.test(className) ? '' : 'relative';

  return (
    <div ref={rootRef} aria-hidden className={`${position} pointer-events-none ${className}`}>
      <div
        className="absolute inset-0 transition-opacity duration-300"
        style={{ ...fallbackStyle, opacity: live ? 0 : 1 }}
        dangerouslySetInnerHTML={{ __html: showFallback ? (LOTTIE_FALLBACKS[name] ?? '') : '' }}
      />
      <div ref={stageRef} className="absolute inset-0" />
    </div>
  );
};
