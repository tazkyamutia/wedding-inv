import React from 'react';
import { motion } from 'motion/react';
import { ThemeDefinition } from '../themes/types';

export interface ParticlesProps {
  tipe: 'none' | 'petals' | 'sparkles' | 'leaves';
  theme: ThemeDefinition;
  accentColor: string;
  reducedMotion: boolean;
}

const PARTICLE_SLOTS = [
  { id: 1, left: '8%', delay: 0, duration: 11, size: 10 },
  { id: 2, left: '22%', delay: 2.5, duration: 13, size: 8 },
  { id: 3, left: '38%', delay: 1.2, duration: 10, size: 12 },
  { id: 4, left: '54%', delay: 3.8, duration: 14, size: 9 },
  { id: 5, left: '71%', delay: 0.7, duration: 12, size: 11 },
  { id: 6, left: '88%', delay: 2.1, duration: 11, size: 9 },
];

/**
 * Komponen efek partikel dekoratif (kelopak bunga, kilau bintang, atau dedaunan).
 * Wajib mati total apabila prefers-reduced-motion aktif atau tipe === 'none'.
 */
export const Particles: React.FC<ParticlesProps> = ({
  tipe,
  accentColor,
  reducedMotion,
}) => {
  if (reducedMotion || tipe === 'none') {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-20 overflow-hidden"
    >
      {PARTICLE_SLOTS.map((p) => (
        <motion.div
          key={p.id}
          initial={{ y: -24, opacity: 0, rotate: 0 }}
          animate={{
            y: ['0vh', '95vh'],
            opacity: [0, 0.55, 0.55, 0],
            rotate: tipe === 'sparkles' ? [0, 90, 180] : [0, 45, -35, 20],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: 'linear',
          }}
          style={{
            left: p.left,
            width: p.size,
            height: p.size,
            color: accentColor,
          }}
          className="absolute top-0"
        >
          {tipe === 'sparkles' ? (
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
              <path d="M12 0L14.8 9.2L24 12L14.8 14.8L12 24L9.2 14.8L0 12L9.2 9.2L12 0Z" />
            </svg>
          ) : tipe === 'leaves' ? (
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
              <path d="M17 3C10 3 5 8 5 15C5 17.5 6 19.5 7.5 21C14 21 19 16 19 9C19 6.5 18.2 4.5 17 3Z" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
              <path d="M12 2C8 6 6 10 6 14C6 18 8.7 21 12 21C15.3 21 18 18 18 14C18 10 16 6 12 2Z" />
            </svg>
          )}
        </motion.div>
      ))}
    </div>
  );
};
