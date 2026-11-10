/**
 * Bagian awal cerita: Hero, Kutipan, Mempelai, Kisah Cinta, Acara, Hitung Mundur.
 */
import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from 'motion/react';
import { AtSign, CalendarPlus, ChevronDown, Clock, MapPin, Navigation } from 'lucide-react';
import { SKData, SKEvent } from './data';
import {
  Bird,
  Bloom,
  CoupleIllustration,
  FloralCorner,
  FlyingButterfly,
  Leaf,
  LineIcon,
  OrnamentDivider,
  Wash,
} from './illustrations';
import { FallingPetals, Reveal, SILK, Sparkles, Stagger } from './motion';
import { formatTanggalTitik, googleCalendarUrl, tanggalBagian } from './format';

/* ------------------------------------------------------------------ */
/* Kepala section                                                      */
/* ------------------------------------------------------------------ */

export const SectionHeading: React.FC<{ eyebrow: string; title: string; light?: boolean }> = ({ eyebrow, title }) => (
  <Stagger className="mb-12 flex flex-col items-center text-center" gap={0.15}>
    <Reveal kind="fade">
      <p className="sk-eyebrow">{eyebrow}</p>
    </Reveal>
    <Reveal>
      <h2 className="sk-script mt-2 text-[2.75rem] leading-[1.1] sm:text-6xl" style={{ color: 'var(--sk-rose-ink)' }}>
        {title}
      </h2>
    </Reveal>
    <Reveal kind="fade">
      <OrnamentDivider className="mt-3 w-48" />
    </Reveal>
  </Stagger>
);

/* ------------------------------------------------------------------ */
/* 2. Hero                                                             */
/* ------------------------------------------------------------------ */

export const HeroSection: React.FC<{ data: SKData; reducedMotion: boolean }> = ({ data, reducedMotion }) => {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const yIllu = useTransform(scrollYProgress, [0, 1], [0, -70]);
  const yCorner = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const yWash = useTransform(scrollYProgress, [0, 1], [0, 60]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  return (
    <section ref={ref} id="beranda" className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-5 pb-16 pt-14">
      <motion.div style={{ y: yWash }} className="absolute inset-0" aria-hidden="true">
        <Wash color="#f0d4cf" className="absolute -left-[25%] top-[4%] h-[46%] w-[95%]" opacity={0.45} />
        <Wash color="#d6dfcd" className="absolute -right-[30%] bottom-[6%] h-[46%] w-[100%]" opacity={0.5} />
        <Wash color="#ecd9ad" className="absolute left-[20%] top-[38%] h-[30%] w-[60%]" opacity={0.25} />
      </motion.div>

      <motion.div style={{ y: yCorner }} className="pointer-events-none absolute inset-0" aria-hidden="true">
        <FloralCorner className="absolute -left-8 -top-6 w-48 sm:w-72" />
        <FloralCorner className="absolute -right-8 -top-6 w-48 sm:w-72" flip="x" />
      </motion.div>

      {!reducedMotion && (
        <>
          <motion.div
            className="pointer-events-none absolute left-0 top-[16%] flex gap-6"
            initial={{ x: '-15vw' }}
            animate={{ x: '115vw', y: [0, -30, -10, -40] }}
            transition={{ duration: 26, repeat: Infinity, repeatDelay: 8, ease: 'linear', delay: 2 }}
            aria-hidden="true"
          >
            <Bird size={26} />
            <div className="mt-4">
              <Bird size={18} />
            </div>
          </motion.div>
          <FlyingButterfly
            className="left-0 top-0"
            path={{ x: [20, 120, 80, 200, 260], y: [420, 330, 260, 300, 200] }}
            duration={20}
            delay={1}
          />
          <FlyingButterfly
            className="right-0 top-0"
            path={{ x: [-20, -120, -60, -180, -140], y: [520, 440, 360, 320, 240] }}
            duration={24}
            delay={4}
            size={26}
          />
        </>
      )}

      <motion.div style={{ y: yIllu, opacity: fade }} className="relative z-10 flex w-full flex-col items-center text-center">
        <motion.p
          className="sk-eyebrow"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: SILK, delay: 0.4 }}
        >
          We are getting married
        </motion.p>

        <div className="relative mt-4 w-[min(340px,80vw)]">
          <CoupleIllustration className="w-full" />
          <Sparkles
            points={[
              { x: '8%', y: '18%' },
              { x: '88%', y: '12%', s: 1.3, d: 0.9 },
              { x: '50%', y: '-2%', s: 0.9, d: 1.8 },
              { x: '94%', y: '58%', s: 0.8, d: 2.4 },
            ]}
          />
        </div>

        <motion.h1
          className="sk-script mt-4 text-[3.4rem] leading-[0.95] sm:text-7xl"
          style={{ color: 'var(--sk-rose-ink)' }}
          initial={{ opacity: 0, y: 20, letterSpacing: '0.08em' }}
          animate={{ opacity: 1, y: 0, letterSpacing: '0em' }}
          transition={{ duration: 1.8, ease: SILK, delay: 1.2 }}
        >
          {data.wanita.namaPanggilan}
          <span className="sk-head mx-3 align-middle text-3xl italic" style={{ color: 'var(--sk-gold-ink)' }}>
            &amp;
          </span>
          {data.pria.namaPanggilan}
        </motion.h1>

        <motion.div
          className="mt-5 flex items-center gap-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.4, delay: 1.8 }}
        >
          <span className="h-px w-10" style={{ background: 'var(--sk-gold)' }} />
          <p className="sk-head text-xl tracking-[0.18em]" style={{ color: 'var(--sk-ink)' }}>
            {formatTanggalTitik(data.waktuUtama)}
          </p>
          <span className="h-px w-10" style={{ background: 'var(--sk-gold)' }} />
        </motion.div>
      </motion.div>

      <motion.a
        href="#kutipan"
        className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-1 text-[0.65rem] uppercase tracking-[0.3em]"
        style={{ color: 'var(--sk-ink-soft)' }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, y: [0, 6, 0] }}
        transition={{ opacity: { delay: 2.4, duration: 1 }, y: { duration: 2.4, repeat: Infinity, ease: 'easeInOut' } }}
        aria-label="Gulir ke bagian berikutnya"
      >
        Gulir
        <ChevronDown size={16} aria-hidden="true" />
      </motion.a>
    </section>
  );
};

/* ------------------------------------------------------------------ */
/* 3. Kutipan — seperti halaman buku                                   */
/* ------------------------------------------------------------------ */

export const QuoteSection: React.FC<{ data: SKData }> = ({ data }) => {
  const words = data.kutipan.teks.split(' ');
  return (
    <section id="kutipan" className="sk-section">
      <div className="relative mx-auto max-w-xl">
        <Reveal standalone kind="scale">
          <div
            className="sk-paper sk-deckle relative px-7 py-14 text-center sm:px-14"
            style={{
              backgroundColor: '#fffcf5',
              boxShadow: 'inset 18px 0 30px -24px rgba(138,106,46,.35)',
            }}
          >
            <div className="pointer-events-none absolute inset-3 border" style={{ borderColor: 'rgba(198,161,91,.4)' }} />
            <div className="pointer-events-none absolute inset-[18px] border" style={{ borderColor: 'rgba(198,161,91,.2)' }} />
            <svg viewBox="0 0 120 80" className="mx-auto -mt-2 mb-4 w-24" aria-hidden="true" style={{ overflow: 'visible' }}>
              <motion.g initial="hidden" whileInView="shown" viewport={{ once: true }}>
                <Leaf x={44} y={60} r={-60} s={0.9} />
                <Leaf x={76} y={60} r={60} s={0.9} dark />
                <Leaf x={60} y={64} r={0} s={0.8} />
                <Bloom x={60} y={46} s={0.5} palette="blush" />
              </motion.g>
            </svg>
            <Stagger as="div" gap={0.035} amount={0.4}>
              <p className="sk-head text-[1.32rem] italic leading-relaxed sm:text-2xl" style={{ color: 'var(--sk-ink)' }}>
                <span className="sk-script mr-1 align-[-0.15em] text-5xl not-italic" style={{ color: 'var(--sk-gold-ink)' }}>
                  “
                </span>
                {words.map((w, i) => (
                  <Reveal key={i} as="span" kind="fade" className="inline-block">
                    {w}&nbsp;
                  </Reveal>
                ))}
              </p>
              <Reveal>
                <p className="sk-eyebrow mt-6">— {data.kutipan.sumber}</p>
              </Reveal>
            </Stagger>
          </div>
        </Reveal>
      </div>
    </section>
  );
};

/* ------------------------------------------------------------------ */
/* 4. Mempelai                                                         */
/* ------------------------------------------------------------------ */

const Portrait: React.FC<{ person: SKData['wanita']; side: 'left' | 'right' }> = ({ person, side }) => (
  <Stagger className="flex flex-col items-center text-center" gap={0.14}>
    <Reveal kind="fade" className="relative w-[min(240px,64vw)]">
      {/* bingkai lengkung emas di belakang foto */}
      <div
        className="absolute -inset-3 rounded-t-full border"
        style={{ borderColor: 'rgba(198,161,91,.55)' }}
        aria-hidden="true"
      />
      <Reveal kind="curtain" className="relative aspect-[3/4] overflow-hidden rounded-t-full">
        <img
          src={person.foto}
          alt={`Potret ${person.namaPanggilan}`}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
          style={{ filter: 'sepia(.12) saturate(.92)' }}
        />
      </Reveal>
      <FloralCorner
        className={`absolute -bottom-10 w-32 ${side === 'left' ? '-left-10' : '-right-10'}`}
        flip={side === 'left' ? 'y' : 'xy'}
      />
    </Reveal>
    <Reveal>
      <h3 className="sk-script mt-10 text-5xl" style={{ color: 'var(--sk-rose-ink)' }}>
        {person.namaPanggilan}
      </h3>
    </Reveal>
    <Reveal>
      <p className="sk-head mt-1 text-xl font-semibold" style={{ color: 'var(--sk-ink)' }}>
        {person.namaLengkap}
      </p>
    </Reveal>
    <Reveal>
      <p className="mt-3 text-sm leading-relaxed" style={{ color: 'var(--sk-ink-soft)' }}>
        {person.keterangan}
        <br />
        <span style={{ color: 'var(--sk-ink)' }}>{person.orangTua}</span>
      </p>
    </Reveal>
    {person.instagram && (
      <Reveal>
        <a
          href={`https://instagram.com/${person.instagram}`}
          target="_blank"
          rel="noopener noreferrer"
          className="sk-btn sk-btn--ghost sk-btn--sm mt-4 normal-case tracking-normal"
        >
          <AtSign size={14} aria-hidden="true" />
          {person.instagram}
        </a>
      </Reveal>
    )}
  </Stagger>
);

export const CoupleSection: React.FC<{ data: SKData }> = ({ data }) => (
  <section id="mempelai" className="sk-section">
    <Wash color="#f0d4cf" className="pointer-events-none absolute left-[-30%] top-[20%] h-[40%] w-[90%]" opacity={0.3} />
    <Stagger className="mx-auto mb-14 max-w-lg text-center" gap={0.15}>
      <Reveal>
        <p className="sk-head text-xl italic" style={{ color: 'var(--sk-sage-ink)' }}>
          {data.salam}
        </p>
      </Reveal>
      <Reveal>
        <p className="mt-4 text-[0.95rem] leading-relaxed" style={{ color: 'var(--sk-ink-soft)' }}>
          {data.pembuka}
        </p>
      </Reveal>
    </Stagger>
    <SectionHeading eyebrow="Kedua Mempelai" title="Bride & Groom" />
    <div className="mx-auto grid max-w-4xl items-start gap-14 md:grid-cols-[1fr_auto_1fr] md:gap-6">
      <Portrait person={data.wanita} side="left" />
      <Reveal standalone kind="scale" className="flex items-center justify-center md:mt-40">
        <span className="sk-script text-7xl" style={{ color: 'var(--sk-gold)' }}>
          &amp;
        </span>
      </Reveal>
      <Portrait person={data.pria} side="right" />
    </div>
  </section>
);

/* ------------------------------------------------------------------ */
/* 5. Kisah cinta — linimasa sulur yang tumbuh saat digulir            */
/* ------------------------------------------------------------------ */

export const StorySection: React.FC<{ data: SKData }> = ({ data }) => {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 75%', 'end 60%'] });
  const grow = useSpring(scrollYProgress, { stiffness: 80, damping: 24, mass: 0.4 });

  return (
    <section id="kisah" className="sk-section">
      <SectionHeading eyebrow="Perjalanan Kami" title="Love Story" />
      <ol ref={ref} className="relative mx-auto max-w-3xl">
        {/* batang sulur */}
        <div
          className="absolute bottom-0 left-[27px] top-0 w-px md:left-1/2"
          style={{ background: 'rgba(111,134,104,.18)' }}
          aria-hidden="true"
        />
        <motion.div
          className="absolute bottom-0 left-[26px] top-0 w-[3px] origin-top rounded-full md:left-[calc(50%-1px)]"
          style={{ scaleY: grow, background: 'linear-gradient(var(--sk-sage-deep), var(--sk-gold))' }}
          aria-hidden="true"
        />
        {data.kisah.map((item, i) => {
          const right = i % 2 === 1;
          return (
            <li key={item.tahun + i} className="relative mb-14 pl-20 last:mb-0 md:grid md:grid-cols-2 md:gap-16 md:pl-0">
              {/* medali ikon */}
              <Reveal
                standalone
                kind="scale"
                className="absolute left-0 top-0 z-10 flex h-14 w-14 items-center justify-center rounded-full md:left-1/2 md:-translate-x-1/2"
                style={{ background: 'var(--sk-ivory)', boxShadow: '0 0 0 1px rgba(198,161,91,.6), 0 0 0 6px var(--sk-ivory), 0 0 0 7px rgba(198,161,91,.25)' }}
              >
                <LineIcon name={item.ikon} className="h-9 w-9" />
              </Reveal>
              {/* daun yang tumbuh di batang */}
              <svg
                viewBox="-20 -40 40 50"
                className={`absolute top-16 h-10 w-8 left-[12px] md:left-1/2 md:-translate-x-1/2 ${right ? 'md:scale-x-[-1]' : ''}`}
                aria-hidden="true"
                style={{ overflow: 'visible' }}
              >
                <motion.g
                  initial={{ scale: 0, rotate: -30 }}
                  whileInView={{ scale: 1, rotate: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.2, ease: SILK, delay: 0.4 }}
                  style={{ originX: '50%', originY: '100%' }}
                >
                  <Leaf x={0} y={0} r={-50} s={0.55} />
                  <Leaf x={0} y={0} r={45} s={0.45} dark />
                </motion.g>
              </svg>
              <Reveal
                standalone
                kind={right ? 'right' : 'left'}
                className={right ? 'md:col-start-2' : 'md:col-start-1 md:text-right'}
              >
                <p className="sk-eyebrow">{item.tahun}</p>
                <h3 className="sk-head mt-1 text-2xl font-semibold" style={{ color: 'var(--sk-ink)' }}>
                  {item.judul}
                </h3>
                <p className="mt-2 text-[0.92rem] leading-relaxed" style={{ color: 'var(--sk-ink-soft)' }}>
                  {item.cerita}
                </p>
              </Reveal>
            </li>
          );
        })}
      </ol>
    </section>
  );
};

/* ------------------------------------------------------------------ */
/* 6. Acara                                                            */
/* ------------------------------------------------------------------ */

const EventCard: React.FC<{ ev: SKEvent; data: SKData; index: number }> = ({ ev, data, index }) => {
  const t = tanggalBagian(ev.tanggal);
  const mapsEmbed = `https://maps.google.com/maps?q=${encodeURIComponent(ev.petaQuery)}&z=15&output=embed`;
  const mapsDir =
    ev.linkPeta || `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(ev.petaQuery)}`;
  const startIso = `${ev.tanggal}T${ev.jamMulai.replace('.', ':')}:00${data.waktuUtama.slice(19)}`;
  const calUrl = googleCalendarUrl(
    `${ev.nama} ${data.wanita.namaPanggilan} & ${data.pria.namaPanggilan}`,
    startIso,
    2,
    `${ev.lokasi}, ${ev.alamat}`,
    'Undangan pernikahan'
  );

  return (
    <Reveal standalone kind="up" delay={index * 0.15}>
      <article
        className="sk-paper relative overflow-hidden rounded-t-[999px] px-6 pb-8 pt-16 text-center"
        style={{ backgroundColor: '#fffcf5', boxShadow: '0 24px 50px -36px rgba(61,48,42,.5)' }}
      >
        <div className="pointer-events-none absolute inset-2.5 rounded-t-[999px] border" style={{ borderColor: 'rgba(198,161,91,.45)' }} />
        <LineIcon name={ev.jenis} className="mx-auto h-14 w-14" />
        <h3 className="sk-script mt-2 text-[2.6rem] leading-none" style={{ color: 'var(--sk-rose-ink)' }}>
          {ev.nama}
        </h3>

        <div className="mx-auto mt-6 flex max-w-[260px] items-center justify-center gap-4" style={{ color: 'var(--sk-ink)' }}>
          <span className="sk-head w-16 border-y py-1 text-sm uppercase tracking-[0.2em]" style={{ borderColor: 'var(--sk-gold-light)' }}>
            {t.hari}
          </span>
          <span className="sk-head text-5xl font-semibold leading-none">{t.tanggal}</span>
          <span className="sk-head w-16 border-y py-1 text-sm uppercase tracking-[0.12em]" style={{ borderColor: 'var(--sk-gold-light)' }}>
            {t.bulan.slice(0, 3)} {t.tahun}
          </span>
        </div>

        <p className="mt-5 inline-flex items-center gap-2 text-sm font-medium" style={{ color: 'var(--sk-sage-ink)' }}>
          <Clock size={15} aria-hidden="true" />
          {ev.jamMulai} – {ev.jamSelesai} {data.zonaWaktu}
        </p>
        <div className="mx-auto mt-4 max-w-xs">
          <p className="sk-head text-xl font-semibold" style={{ color: 'var(--sk-ink)' }}>
            {ev.lokasi}
          </p>
          <p className="mt-1 flex items-start justify-center gap-1.5 text-sm leading-relaxed" style={{ color: 'var(--sk-ink-soft)' }}>
            <MapPin size={14} className="mt-[3px] shrink-0" aria-hidden="true" />
            {ev.alamat}
          </p>
        </div>

        <div className="relative mt-6 overflow-hidden rounded-xl" style={{ boxShadow: '0 0 0 1px rgba(198,161,91,.35)' }}>
          <iframe
            title={`Peta lokasi ${ev.nama}`}
            src={mapsEmbed}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="block h-48 w-full border-0"
            style={{ filter: 'sepia(.25) saturate(.8) hue-rotate(-8deg)' }}
          />
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <a href={mapsDir} target="_blank" rel="noopener noreferrer" className="sk-btn sk-btn--sm">
            <Navigation size={14} aria-hidden="true" />
            Petunjuk Arah
          </a>
          <a href={calUrl} target="_blank" rel="noopener noreferrer" className="sk-btn sk-btn--ghost sk-btn--sm">
            <CalendarPlus size={14} aria-hidden="true" />
            Simpan
          </a>
        </div>
      </article>
    </Reveal>
  );
};

export const EventsSection: React.FC<{ data: SKData }> = ({ data }) => (
  <section id="acara" className="sk-section">
    <Wash color="#d6dfcd" className="pointer-events-none absolute right-[-30%] top-[10%] h-[50%] w-[100%]" opacity={0.4} />
    <SectionHeading eyebrow="Waktu & Tempat" title="Save the Date" />
    <div className="relative mx-auto grid max-w-4xl gap-10 md:grid-cols-2 md:gap-8">
      {data.acara.map((ev, i) => (
        <EventCard key={ev.id} ev={ev} data={data} index={i} />
      ))}
    </div>
  </section>
);

/* ------------------------------------------------------------------ */
/* 7. Hitung mundur                                                    */
/* ------------------------------------------------------------------ */

function remaining(target: number) {
  const diff = Math.max(0, target - Date.now());
  return {
    done: diff === 0,
    Hari: Math.floor(diff / 86400000),
    Jam: Math.floor((diff / 3600000) % 24),
    Menit: Math.floor((diff / 60000) % 60),
    Detik: Math.floor((diff / 1000) % 60),
  };
}

const FlipNumber: React.FC<{ value: number }> = ({ value }) => {
  const str = String(value).padStart(2, '0');
  return (
    <span className="relative inline-flex leading-none" aria-hidden="true">
      {str.split('').map((ch, i) => (
        <span key={i} className="relative inline-block h-[1.05em] w-[0.6em] overflow-hidden text-center leading-[1.05]">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={ch}
              className="absolute inset-0"
              initial={{ y: '-100%', opacity: 0, filter: 'blur(2px)' }}
              animate={{ y: '0%', opacity: 1, filter: 'blur(0px)' }}
              exit={{ y: '100%', opacity: 0 }}
              transition={{ duration: 0.55, ease: SILK }}
            >
              {ch}
            </motion.span>
          </AnimatePresence>
        </span>
      ))}
    </span>
  );
};

export const CountdownSection: React.FC<{ data: SKData }> = ({ data }) => {
  const target = new Date(data.waktuUtama).getTime();
  const [t, setT] = useState(() => remaining(target));
  useEffect(() => {
    const id = window.setInterval(() => setT(remaining(target)), 1000);
    return () => window.clearInterval(id);
  }, [target]);

  const units = ['Hari', 'Jam', 'Menit', 'Detik'] as const;

  return (
    <section id="hitung-mundur" className="relative overflow-hidden px-5 py-24 md:py-32" style={{ backgroundColor: '#eef1e8' }}>
      <div className="sk-paper absolute inset-0" aria-hidden="true" />
      <FallingPetals count={6} />
      <FloralCorner className="absolute -left-10 -top-8 w-44 sm:w-60" />
      <FloralCorner className="absolute -bottom-8 -right-10 w-44 sm:w-60" flip="xy" />

      {/* karangan daun melingkar */}
      <svg viewBox="-160 -160 320 320" className="pointer-events-none absolute left-1/2 top-1/2 w-[min(560px,130vw)] -translate-x-1/2 -translate-y-1/2 opacity-60" aria-hidden="true">
        <g className="sk-spin">
          <circle r="140" fill="none" stroke="#c6a15b" strokeOpacity="0.35" strokeWidth="0.8" strokeDasharray="1 5" />
          {Array.from({ length: 24 }).map((_, i) => {
            const a = (i / 24) * Math.PI * 2;
            return (
              <Leaf
                key={i}
                x={Math.cos(a) * 140}
                y={Math.sin(a) * 140}
                r={(a * 180) / Math.PI + (i % 2 ? 40 : 140)}
                s={0.5}
                dark={i % 3 === 0}
              />
            );
          })}
        </g>
      </svg>

      <div className="relative mx-auto max-w-xl text-center">
        <SectionHeading eyebrow="Menuju Hari Bahagia" title="Counting Days" />
        {t.done ? (
          <Reveal standalone kind="scale">
            <p className="sk-script text-5xl" style={{ color: 'var(--sk-rose-ink)' }}>
              Hari bahagia telah tiba
            </p>
          </Reveal>
        ) : (
          <Stagger className="flex items-start justify-center gap-3 sm:gap-6" gap={0.1}>
            {units.map(u => (
              <Reveal key={u} kind="up" className="flex flex-col items-center">
                <div
                  className="flex h-[76px] w-[68px] items-center justify-center rounded-t-full sm:h-24 sm:w-[86px]"
                  style={{
                    background: 'rgba(255,252,245,.85)',
                    boxShadow: '0 0 0 1px rgba(198,161,91,.5), 0 18px 30px -24px rgba(61,48,42,.6)',
                  }}
                >
                  <span className="sk-head mt-4 flex text-[2.1rem] font-semibold tabular-nums sm:text-[2.6rem]" style={{ color: 'var(--sk-ink)', fontVariantNumeric: 'lining-nums tabular-nums' }}>
                    <FlipNumber value={t[u]} />
                  </span>
                </div>
                <span className="mt-3 text-[0.7rem] font-semibold uppercase tracking-[0.24em]" style={{ color: 'var(--sk-sage-ink)' }}>
                  {u}
                </span>
              </Reveal>
            ))}
          </Stagger>
        )}
        <p className="sr-only" aria-live="off">
          {`${t.Hari} hari ${t.Jam} jam ${t.Menit} menit lagi`}
        </p>
      </div>
    </section>
  );
};
