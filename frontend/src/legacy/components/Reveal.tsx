import React, { useEffect, useRef, useState } from 'react';
import { animate, motion, useInView, type Variants } from 'motion/react';

/** Kurva easing lembut yang dipakai di seluruh landing page agar animasi konsisten. */
export const SMOOTH_EASE = [0.22, 1, 0.36, 1] as const;

const revealVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: SMOOTH_EASE } },
};

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  /** Jarak geser awal (px). */
  y?: number;
  as?: 'div' | 'section' | 'li';
}

/** Memunculkan konten dengan fade + geser ke atas saat masuk ke layar (sekali saja). */
export const Reveal: React.FC<RevealProps> = ({ children, className, delay = 0, y = 24, as = 'div' }) => {
  const Comp = motion[as];
  return (
    <Comp
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.7, delay, ease: SMOOTH_EASE }}
    >
      {children}
    </Comp>
  );
};

interface StaggerProps {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
  delay?: number;
}

/** Kontainer yang memunculkan anak-anak <StaggerItem> secara berurutan. */
export const Stagger: React.FC<StaggerProps> = ({ children, className, stagger = 0.1, delay = 0 }) => (
  <motion.div
    className={className}
    initial="hidden"
    whileInView="show"
    viewport={{ once: true, amount: 0.15 }}
    variants={{ hidden: {}, show: { transition: { staggerChildren: stagger, delayChildren: delay } } }}
  >
    {children}
  </motion.div>
);

export const StaggerItem: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
  <motion.div className={className} variants={revealVariants}>
    {children}
  </motion.div>
);

interface SectionHeaderProps {
  eyebrow: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  align?: 'center' | 'left';
  className?: string;
}

/** Judul section yang seragam: label kecil, judul, dan deskripsi. */
export const SectionHeader: React.FC<SectionHeaderProps> = ({
  eyebrow,
  title,
  description,
  align = 'center',
  className = '',
}) => {
  const centered = align === 'center';
  return (
    <Stagger
      className={`space-y-3 ${centered ? 'text-center max-w-2xl mx-auto' : 'max-w-xl'} ${className}`}
      stagger={0.08}
    >
      <StaggerItem>
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFF9E8] border border-[#F5D9E5] text-[11px] font-semibold uppercase tracking-[0.14em] text-[#850F37]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#E7627D]" />
          {eyebrow}
        </span>
      </StaggerItem>
      <StaggerItem>
        <h2 className="font-display text-[1.65rem] sm:text-3xl lg:text-[2.5rem] font-semibold text-[#300715] tracking-tight leading-[1.15]">
          {title}
        </h2>
      </StaggerItem>
      {description && (
        <StaggerItem>
          <p className={`text-sm sm:text-[15px] text-[#784453] leading-relaxed ${centered ? 'max-w-lg mx-auto' : ''}`}>
            {description}
          </p>
        </StaggerItem>
      )}
    </Stagger>
  );
};

interface CountUpProps {
  to: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  className?: string;
}

/** Angka yang berhitung naik dengan halus ketika terlihat di layar. */
export const CountUp: React.FC<CountUpProps> = ({ to, prefix = '', suffix = '', duration = 1.6, className }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, to, {
      duration,
      ease: SMOOTH_EASE,
      onUpdate: (v) => setValue(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, to, duration]);

  return (
    <span ref={ref} className={`tabular-nums ${className ?? ''}`}>
      {prefix}
      {value.toLocaleString('id-ID')}
      {suffix}
    </span>
  );
};

interface FloatingChipProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  /** Amplitudo melayang (px). */
  drift?: number;
}

/** Chip kecil yang muncul lalu melayang pelan, dipakai di sekitar mockup hero. */
export const FloatingChip: React.FC<FloatingChipProps> = ({ children, className = '', delay = 0, drift = 8 }) => (
  <motion.div
    className={`absolute z-20 pointer-events-none ${className}`}
    initial={{ opacity: 0, scale: 0.85, y: 12 }}
    animate={{ opacity: 1, scale: 1, y: 0 }}
    transition={{ duration: 0.7, delay, ease: SMOOTH_EASE }}
  >
    <motion.div
      animate={{ y: [0, -drift, 0] }}
      transition={{ duration: 5 + delay, repeat: Infinity, ease: 'easeInOut', delay: delay + 0.7 }}
      className="flex items-center gap-2 px-3 py-2 rounded-2xl bg-white/95 backdrop-blur-md border border-[#F5D9E5] shadow-[0_12px_32px_-12px_rgba(133,15,55,0.35)] text-[11px] font-medium text-[#300715] whitespace-nowrap"
    >
      {children}
    </motion.div>
  </motion.div>
);
