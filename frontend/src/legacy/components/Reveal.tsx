import React from 'react';
import { motion, type Variants } from 'motion/react';

/** Kurva easing lembut yang dipakai di seluruh landing page agar animasi konsisten. */
export const SMOOTH_EASE = [0.22, 1, 0.36, 1] as const;

const revealVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: SMOOTH_EASE } },
};

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  /** Jarak geser awal (px). */
  y?: number;
}

/** Memunculkan konten dengan fade + geser kecil ke atas saat masuk ke layar (sekali saja). */
export const Reveal: React.FC<RevealProps> = ({ children, className, delay = 0, y = 14 }) => (
  <motion.div
    className={className}
    initial={{ opacity: 0, y }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.2 }}
    transition={{ duration: 0.6, delay, ease: SMOOTH_EASE }}
  >
    {children}
  </motion.div>
);

interface StaggerProps {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
  delay?: number;
}

/** Kontainer yang memunculkan anak-anak <StaggerItem> secara berurutan. */
export const Stagger: React.FC<StaggerProps> = ({ children, className, stagger = 0.08, delay = 0 }) => (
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
  title: React.ReactNode;
  description?: React.ReactNode;
  align?: 'center' | 'left';
  className?: string;
}

/** Ornamen tipis: garis, belah ketupat, garis. */
export const Ornament: React.FC<{ align?: 'center' | 'left'; className?: string; light?: boolean }> = ({
  align = 'center',
  className = '',
  light = false,
}) => {
  const line = light ? 'bg-[#FDBEC0]/50' : 'bg-[#E7627D]/40';
  const dot = light ? 'bg-[#FDBEC0]' : 'bg-[#E7627D]/70';
  const justify = align === 'center' ? 'justify-center' : 'justify-center lg:justify-start';
  return (
    <div aria-hidden className={`flex items-center gap-2.5 ${justify} ${className}`}>
      <span className={`h-px w-8 ${line}`} />
      <span className={`w-1.5 h-1.5 rotate-45 ${dot}`} />
      <span className={`h-px w-8 ${line}`} />
    </div>
  );
};

/** Judul section yang seragam: ornamen, judul serif, dan deskripsi singkat. */
export const SectionHeader: React.FC<SectionHeaderProps> = ({ title, description, align = 'center', className = '' }) => {
  const centered = align === 'center';
  return (
    <Reveal className={`space-y-3 ${centered ? 'text-center max-w-xl mx-auto' : 'max-w-xl'} ${className}`}>
      <Ornament align={align} />
      <h2 className="type-elegant text-[#300715]">
        {title}
      </h2>
      {description && (
        <p className={`type-lead text-[#784453] ${centered ? 'max-w-md mx-auto' : ''}`}>
          {description}
        </p>
      )}
    </Reveal>
  );
};
