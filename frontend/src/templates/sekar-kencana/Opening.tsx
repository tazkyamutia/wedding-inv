import React, { useState } from 'react';
import { motion } from 'motion/react';
import { MailOpen } from 'lucide-react';
import { SKData } from './data';
import { FloralCorner, FlyingButterfly, WaxSeal, Wash } from './illustrations';
import { FallingPetals, SILK, Sparkles } from './motion';
import { formatTanggalPanjang } from './format';

type Phase = 'closed' | 'opening';

/**
 * Sampul pembuka: amplop dengan segel lilin. Urutan buka:
 * segel terangkat → tutup amplop berputar terbuka → kartu undangan
 * naik keluar dari kantong → seluruh sampul memudar ke halaman utama.
 */
export const Opening: React.FC<{
  data: SKData;
  guest: string;
  reducedMotion: boolean;
  onStart: () => void;
  onOpened: () => void;
}> = ({ data, guest, reducedMotion, onStart, onOpened }) => {
  const [phase, setPhase] = useState<Phase>('closed');
  const open = phase === 'opening';

  const handleOpen = () => {
    if (open) return;
    setPhase('opening');
    onStart();
    window.setTimeout(onOpened, reducedMotion ? 250 : 2900);
  };

  const names = `${data.wanita.namaPanggilan} & ${data.pria.namaPanggilan}`;

  return (
    <motion.div
      className="sk-paper fixed inset-0 z-50 flex flex-col items-center justify-evenly overflow-hidden px-5 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]"
      style={{ backgroundColor: 'var(--sk-ivory)' }}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.06, filter: 'blur(6px)', transition: { duration: 1.1, ease: SILK } }}
      role="dialog"
      aria-modal="true"
      aria-label={`Undangan pernikahan ${names}`}
    >
      {/* Latar cat air */}
      <Wash color="#f0d4cf" className="absolute -top-[10%] -left-[30%] w-[110%] h-[45%]" opacity={0.5} />
      <Wash color="#d6dfcd" className="absolute bottom-[-8%] -right-[30%] w-[110%] h-[45%]" opacity={0.55} />
      <FloralCorner className="absolute -top-4 -left-6 w-44 sm:w-60" />
      <FloralCorner className="absolute -bottom-4 -right-6 w-44 sm:w-60" flip="xy" />
      <FallingPetals count={9} />
      {!reducedMotion && (
        <FlyingButterfly
          className="left-0 top-0"
          path={{ x: [-40, 90, 60, 220, 180, 300], y: [260, 180, 120, 160, 80, 40] }}
          duration={16}
          size={30}
        />
      )}

      {/* Judul */}
      <motion.header
        className="relative z-10 text-center"
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: open ? 0 : 1, y: open ? -24 : 0 }}
        transition={{ duration: open ? 0.6 : 1.4, ease: SILK, delay: open ? 0 : 0.3 }}
      >
        <p className="sk-eyebrow">The Wedding of</p>
        <h1 className="sk-script mt-2 text-[2.9rem] leading-none sm:text-6xl" style={{ color: 'var(--sk-rose-ink)' }}>
          {names}
        </h1>
        <p className="sk-head mt-3 text-lg italic tracking-wide" style={{ color: 'var(--sk-ink-soft)' }}>
          {formatTanggalPanjang(data.waktuUtama)}
        </p>
      </motion.header>

      {/* Amplop */}
      <motion.div
        className="relative z-10 my-6"
        initial={{ opacity: 0, y: 30, rotate: -2 }}
        animate={{ opacity: 1, y: open ? 40 : 0, rotate: open ? 0 : -2 }}
        transition={{ duration: 1.4, ease: SILK, delay: open ? 0.9 : 0.5 }}
        style={{ width: 'min(340px, 84vw)', aspectRatio: '3 / 2' }}
      >
        <div className={reducedMotion ? '' : 'sk-float'} style={{ position: 'absolute', inset: 0, perspective: 900 }}>
          {/* badan belakang */}
          <div
            className="sk-paper absolute inset-0 rounded-[6px]"
            style={{ backgroundColor: 'var(--sk-cream-deep)', boxShadow: '0 30px 50px -30px rgba(61,48,42,.55)' }}
          />

          {/* kartu undangan */}
          <motion.div
            className="sk-paper absolute left-[6%] right-[6%] top-[7%] bottom-[6%] flex flex-col items-center justify-center rounded-[4px] text-center"
            style={{ backgroundColor: '#fffdf7', border: '1px solid rgba(198,161,91,.45)', zIndex: 2 }}
            initial={false}
            animate={open ? { y: '-62%' } : { y: '0%' }}
            transition={{ duration: 1.3, ease: SILK, delay: open ? 1.05 : 0 }}
          >
            <div className="absolute inset-[6px] rounded-[2px]" style={{ border: '1px solid rgba(198,161,91,.35)' }} />
            <p className="sk-eyebrow !text-[0.55rem]">Undangan Pernikahan</p>
            <p className="sk-script mt-1 text-[1.7rem] leading-tight" style={{ color: 'var(--sk-rose-ink)' }}>
              {names}
            </p>
            <svg viewBox="0 0 120 10" className="mt-1 w-24" aria-hidden="true">
              <path d="M0 5 H50 M70 5 H120" stroke="url(#sk-gold-line)" strokeWidth="1" />
              <circle cx="60" cy="5" r="2.4" fill="#c6a15b" />
            </svg>
          </motion.div>

          {/* kantong depan */}
          <svg viewBox="0 0 300 200" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" style={{ zIndex: 3 }} aria-hidden="true">
            <path d="M0 0 L150 112 L0 200Z" fill="#efe2cb" />
            <path d="M300 0 L150 112 L300 200Z" fill="#efe2cb" />
            <path d="M0 200 L150 96 L300 200Z" fill="#f3e9d8" />
            <path d="M0 200 L150 96 L300 200" fill="none" stroke="#c6a15b" strokeOpacity="0.35" strokeWidth="0.8" />
            <path d="M0 0 L150 112 L300 0" fill="none" stroke="#c6a15b" strokeOpacity="0.2" strokeWidth="0.8" />
          </svg>

          {/* tutup amplop */}
          <motion.div
            className="absolute inset-x-0 top-0"
            style={{ height: '60%', transformOrigin: '50% 0%', transformStyle: 'preserve-3d' }}
            initial={false}
            animate={open ? { rotateX: 180, zIndex: 1 } : { rotateX: 0, zIndex: 4 }}
            transition={{
              rotateX: { duration: 1.05, ease: SILK, delay: open ? 0.35 : 0 },
              zIndex: { delay: open ? 0.8 : 0 },
            }}
          >
            <svg viewBox="0 0 300 120" preserveAspectRatio="none" className="h-full w-full" aria-hidden="true">
              <path d="M0 0 L300 0 L150 118Z" fill="#eadcc4" />
              <path d="M0 0 L150 118 L300 0" fill="none" stroke="#c6a15b" strokeOpacity="0.5" strokeWidth="1" />
              <path d="M24 6 L150 102 L276 6" fill="none" stroke="#c6a15b" strokeOpacity="0.35" strokeWidth="0.6" strokeDasharray="2 3" />
            </svg>
          </motion.div>

          {/* segel lilin */}
          <motion.button
            type="button"
            onClick={handleOpen}
            className="absolute left-1/2 top-[54%] z-[5] -translate-x-1/2 -translate-y-1/2 rounded-full focus-visible:outline-2 focus-visible:outline-offset-4"
            style={{ outlineColor: 'var(--sk-gold)' }}
            aria-label="Buka segel undangan"
            initial={{ scale: 0, rotate: -40 }}
            animate={open ? { scale: [1, 1.18, 0], opacity: [1, 1, 0], y: [0, -6, 14] } : { scale: 1, rotate: 0 }}
            whileHover={open ? undefined : { scale: 1.07, rotate: 6 }}
            whileTap={{ scale: 0.94 }}
            transition={open ? { duration: 0.55, ease: 'easeInOut' } : { type: 'spring', stiffness: 160, damping: 14, delay: 1 }}
          >
            <WaxSeal initials={data.inisial} size={70} />
          </motion.button>
        </div>
        <Sparkles
          points={[
            { x: '-6%', y: '8%', s: 1.2 },
            { x: '102%', y: '20%', s: 0.9, d: 1.1 },
            { x: '96%', y: '96%', s: 1.1, d: 2 },
            { x: '-4%', y: '80%', s: 0.8, d: 1.6 },
          ]}
        />
      </motion.div>

      {/* Tamu & tombol */}
      <motion.div
        className="relative z-10 flex w-full max-w-sm flex-col items-center text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: open ? 0 : 1, y: open ? 20 : 0 }}
        transition={{ duration: open ? 0.5 : 1.2, ease: SILK, delay: open ? 0 : 0.8 }}
      >
        <p className="text-xs tracking-wide" style={{ color: 'var(--sk-ink-soft)' }}>
          Kepada Yth. Bapak/Ibu/Saudara/i
        </p>
        <p className="sk-head mt-1 max-w-full truncate px-4 text-2xl font-semibold" style={{ color: 'var(--sk-ink)' }}>
          {guest}
        </p>
        <p className="mt-1 text-[0.7rem]" style={{ color: 'var(--sk-ink-soft)' }}>
          Mohon maaf apabila ada kesalahan penulisan nama & gelar
        </p>
        <button type="button" className="sk-btn mt-6" onClick={handleOpen} disabled={open}>
          <MailOpen size={17} strokeWidth={1.8} aria-hidden="true" />
          Buka Undangan
        </button>
      </motion.div>
    </motion.div>
  );
};
