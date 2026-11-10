import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { CalendarHeart, Gift, Home, Images, MessageSquareHeart, Users, Music2, Pause } from 'lucide-react';
import { SILK } from './motion';

const ITEMS = [
  { id: 'beranda', label: 'Beranda', Icon: Home },
  { id: 'mempelai', label: 'Mempelai', Icon: Users },
  { id: 'acara', label: 'Acara', Icon: CalendarHeart },
  { id: 'galeri', label: 'Galeri', Icon: Images },
  { id: 'rsvp', label: 'RSVP & Ucapan', Icon: MessageSquareHeart },
  { id: 'hadiah', label: 'Hadiah', Icon: Gift },
];

/** Bagian yang dipetakan ke item navigasi terdekat sebelumnya. */
const SECTION_TO_NAV: Record<string, string> = {
  beranda: 'beranda',
  kutipan: 'beranda',
  mempelai: 'mempelai',
  kisah: 'mempelai',
  acara: 'acara',
  'hitung-mundur': 'acara',
  galeri: 'galeri',
  rsvp: 'rsvp',
  ucapan: 'rsvp',
  hadiah: 'hadiah',
  penutup: 'hadiah',
};

export const FloatingNav: React.FC<{
  playing: boolean;
  onToggleMusic: () => void;
  reducedMotion: boolean;
}> = ({ playing, onToggleMusic, reducedMotion }) => {
  const [active, setActive] = useState('beranda');
  // Item untuk bagian yang dimatikan di editor tidak ditampilkan.
  const [present, setPresent] = useState<Set<string>>(() => new Set(ITEMS.map(i => i.id)));
  useEffect(() => {
    const present = new Set(
      Object.entries(SECTION_TO_NAV)
        .filter(([sec]) => document.getElementById(sec))
        .map(([, nav]) => nav)
    );
    setPresent(present);
  }, []);

  useEffect(() => {
    const ids = Object.keys(SECTION_TO_NAV);
    const els = ids.map(id => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      entries => {
        const visible = entries.filter(e => e.isIntersecting);
        if (visible.length) setActive(SECTION_TO_NAV[visible[0].target.id] ?? 'beranda');
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    els.forEach(el => io.observe(el));
    return () => io.disconnect();
  }, []);

  const go = (id: string) => {
    const target =
      document.getElementById(id) ??
      document.getElementById(Object.keys(SECTION_TO_NAV).find(s => SECTION_TO_NAV[s] === id && document.getElementById(s)) ?? '');
    target?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <motion.div
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex items-end justify-center gap-2 px-3 pb-[max(0.9rem,env(safe-area-inset-bottom))]"
      initial={{ y: 90, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 1, ease: SILK, delay: 0.8 }}
    >
      <nav
        aria-label="Navigasi undangan"
        className="pointer-events-auto flex items-center gap-0.5 rounded-full px-1.5 py-1.5 backdrop-blur-md"
        style={{
          background: 'rgba(251,247,239,.82)',
          boxShadow: '0 0 0 1px rgba(198,161,91,.35), 0 18px 34px -18px rgba(61,48,42,.45)',
        }}
      >
        {ITEMS.filter(i => present.has(i.id)).map(({ id, label, Icon }) => {
          const on = active === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => go(id)}
              className="relative flex h-10 w-10 items-center justify-center rounded-full transition-colors sm:h-11 sm:w-11 focus-visible:outline-2 focus-visible:outline-offset-1"
              style={{ color: on ? 'var(--sk-ivory)' : 'var(--sk-ink-soft)', outlineColor: 'var(--sk-gold)' }}
              aria-label={label}
              aria-current={on ? 'true' : undefined}
              title={label}
            >
              {on && (
                <motion.span
                  layoutId="sk-nav-pill"
                  className="absolute inset-0 rounded-full"
                  style={{ background: 'var(--sk-sage-ink)' }}
                  transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                />
              )}
              <Icon size={17} strokeWidth={1.7} className="relative" aria-hidden="true" />
            </button>
          );
        })}
      </nav>

      <button
        type="button"
        onClick={onToggleMusic}
        className="pointer-events-auto relative flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full backdrop-blur-md focus-visible:outline-2 focus-visible:outline-offset-2"
        style={{
          background: 'rgba(251,247,239,.82)',
          color: 'var(--sk-rose-ink)',
          boxShadow: '0 0 0 1px rgba(198,161,91,.35), 0 18px 34px -18px rgba(61,48,42,.45)',
          outlineColor: 'var(--sk-gold)',
        }}
        aria-label={playing ? 'Jeda musik' : 'Putar musik'}
        aria-pressed={playing}
      >
        {/* piringan berputar dengan cincin emas */}
        <span
          className="absolute inset-1.5 rounded-full"
          style={{
            border: '1px dashed rgba(198,161,91,.7)',
            animation: playing && !reducedMotion ? 'sk-spin 6s linear infinite' : undefined,
          }}
          aria-hidden="true"
        />
        {playing ? <Pause size={17} strokeWidth={1.8} className="relative" /> : <Music2 size={17} strokeWidth={1.8} className="relative" />}
        {playing && !reducedMotion && (
          <span className="absolute -top-1 right-0 flex h-3 items-end gap-[2px]" aria-hidden="true">
            {[0, 1, 2].map(i => (
              <motion.span
                key={i}
                className="w-[2px] rounded-full"
                style={{ background: 'var(--sk-gold)' }}
                animate={{ height: [3, 11, 5, 9, 3] }}
                transition={{ duration: 1.1, repeat: Infinity, delay: i * 0.18, ease: 'easeInOut' }}
              />
            ))}
          </span>
        )}
      </button>
    </motion.div>
  );
};
