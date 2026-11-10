import React, { useMemo } from 'react';
import { motion, Variants } from 'motion/react';

export const SILK = [0.22, 1, 0.36, 1] as const;

/** Wadah stagger: anak-anak <Reveal> muncul bergantian saat masuk viewport. */
export const Stagger: React.FC<{
  children: React.ReactNode;
  className?: string;
  gap?: number;
  as?: 'div' | 'ul' | 'ol' | 'section' | 'header';
  amount?: number;
}> = ({ children, className = '', gap = 0.12, as = 'div', amount = 0.25 }) => {
  const Comp = motion[as] as typeof motion.div;
  return (
    <Comp
      className={className}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount }}
      variants={{ hidden: {}, shown: { transition: { staggerChildren: gap } } }}
    >
      {children}
    </Comp>
  );
};

const revealVariants: Record<string, Variants> = {
  up: {
    hidden: { opacity: 0, y: 28 },
    shown: { opacity: 1, y: 0, transition: { duration: 1.1, ease: SILK } },
  },
  fade: {
    hidden: { opacity: 0 },
    shown: { opacity: 1, transition: { duration: 1.2, ease: SILK } },
  },
  scale: {
    hidden: { opacity: 0, scale: 0.92 },
    shown: { opacity: 1, scale: 1, transition: { duration: 1.2, ease: SILK } },
  },
  /** Tirai: ilustrasi/foto tersingkap dari bawah ke atas. */
  curtain: {
    hidden: { opacity: 0, clipPath: 'inset(100% 0% 0% 0%)' },
    shown: { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)', transition: { duration: 1.5, ease: SILK } },
  },
  left: {
    hidden: { opacity: 0, x: -32 },
    shown: { opacity: 1, x: 0, transition: { duration: 1.1, ease: SILK } },
  },
  right: {
    hidden: { opacity: 0, x: 32 },
    shown: { opacity: 1, x: 0, transition: { duration: 1.1, ease: SILK } },
  },
};

/**
 * Item reveal. Di dalam <Stagger> ia mengikuti orkestrasi induk;
 * dengan `standalone` ia memicu dirinya sendiri saat masuk viewport.
 */
export const Reveal: React.FC<{
  children: React.ReactNode;
  className?: string;
  kind?: keyof typeof revealVariants;
  standalone?: boolean;
  delay?: number;
  as?: 'div' | 'li' | 'p' | 'h2' | 'h3' | 'span' | 'article';
  style?: React.CSSProperties;
}> = ({ children, className = '', kind = 'up', standalone, delay = 0, as = 'div', style }) => {
  const Comp = motion[as] as typeof motion.div;
  const v = revealVariants[kind];
  const variants: Variants = delay
    ? {
        hidden: v.hidden,
        shown: {
          ...(v.shown as object),
          transition: { ...((v.shown as { transition?: object }).transition ?? {}), delay },
        },
      }
    : v;
  return (
    <Comp
      className={className}
      style={style}
      variants={variants}
      {...(standalone
        ? { initial: 'hidden', whileInView: 'shown', viewport: { once: true, amount: 0.3 } }
        : {})}
    >
      {children}
    </Comp>
  );
};

/* ------------------------------------------------------------------ */
/* Kelopak jatuh                                                       */
/* ------------------------------------------------------------------ */

const PETAL_COLORS = ['#f0d4cf', '#e7b9b3', '#f6e1dc', '#ecd9ad', '#fffaf1'];

const PetalShape: React.FC<{ color: string; size: number }> = ({ color, size }) => (
  <svg viewBox="-10 -14 20 24" width={size} height={size * 1.2} aria-hidden="true">
    <path
      d="M0 8 C -9 4 -10 -6 -4 -12 Q 0 -9 4 -12 C 10 -6 9 4 0 8Z"
      fill={color}
      stroke="#b97a78"
      strokeOpacity="0.25"
      strokeWidth="0.6"
    />
    <path d="M0 6 Q 0.6 -2 0 -9" stroke="#b97a78" strokeOpacity="0.2" strokeWidth="0.6" fill="none" />
  </svg>
);

/**
 * Lapisan kelopak jatuh. Hanya transform + opacity (dikomposit GPU),
 * jumlah dibatasi agar ringan di ponsel kelas bawah.
 */
export const FallingPetals: React.FC<{ count?: number; className?: string; fixed?: boolean }> = ({
  count = 12,
  className = '',
  fixed = false,
}) => {
  const petals = useMemo(() => {
    // pseudo-random deterministik supaya tidak berubah tiap render
    let seed = 17;
    const rnd = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };
    return Array.from({ length: count }).map((_, i) => ({
      left: `${(i / count) * 100 + rnd() * (100 / count)}%`,
      size: 10 + rnd() * 10,
      dur: 11 + rnd() * 9,
      delay: -rnd() * 20,
      spin: 2.4 + rnd() * 2.6,
      drift: `${-40 + rnd() * 140}px`,
      color: PETAL_COLORS[i % PETAL_COLORS.length],
      opacity: 0.55 + rnd() * 0.4,
    }));
  }, [count]);

  return (
    <div
      className={`${fixed ? 'fixed' : 'absolute'} inset-0 pointer-events-none overflow-hidden ${className}`}
      aria-hidden="true"
    >
      {petals.map((p, i) => (
        <div
          key={i}
          className="sk-petal-fall"
          style={
            {
              left: p.left,
              opacity: p.opacity,
              animationDuration: `${p.dur}s`,
              animationDelay: `${p.delay}s`,
              '--sk-drift': p.drift,
            } as React.CSSProperties
          }
        >
          <span style={{ animationDuration: `${p.spin}s` }}>
            <PetalShape color={p.color} size={p.size} />
          </span>
        </div>
      ))}
    </div>
  );
};

/** Kilau kecil berbintang di sekitar ornamen. */
export const Sparkles: React.FC<{ points: { x: string; y: string; s?: number; d?: number }[] }> = ({ points }) => (
  <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
    {points.map((p, i) => (
      <svg
        key={i}
        viewBox="-6 -6 12 12"
        className="absolute sk-twinkle"
        style={{
          left: p.x,
          top: p.y,
          width: 10 * (p.s ?? 1),
          height: 10 * (p.s ?? 1),
          animationDelay: `${p.d ?? i * 0.7}s`,
        }}
      >
        <path d="M0 -6 Q 0.8 -0.8 6 0 Q 0.8 0.8 0 6 Q -0.8 0.8 -6 0 Q -0.8 -0.8 0 -6Z" fill="#c6a15b" />
      </svg>
    ))}
  </div>
);
