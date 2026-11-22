/**
 * Bagian perayaan: Galeri, RSVP, Ucapan, Hadiah, Penutup.
 */
import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, ChevronLeft, ChevronRight, Copy, Gift, Minus, Plus, Send, X } from 'lucide-react';
import { SKData, SKWish } from './data';
import { Bloom, CoupleIllustration, FloralCorner, Leaf, Wash } from './illustrations';
import { FallingPetals, Reveal, SILK, Stagger } from './motion';
import { SectionHeading } from './SectionsStory';
import { waktuRelatif } from './format';
import { salinTeks } from '../../lib/clipboard';
import { usePrefilledGuestName } from '../../hooks/usePrefilledGuestName';

/* ------------------------------------------------------------------ */
/* 8. Galeri + lightbox                                                */
/* ------------------------------------------------------------------ */

export const GallerySection: React.FC<{ data: SKData }> = ({ data }) => {
  const [active, setActive] = useState<number | null>(null);
  const [dir, setDir] = useState(0);
  const total = data.galeri.length;

  const go = useCallback(
    (step: number) => {
      setDir(step);
      setActive(i => (i === null ? i : (i + step + total) % total));
    },
    [total]
  );

  useEffect(() => {
    if (active === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActive(null);
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [active, go]);

  return (
    <section id="galeri" className="sk-section">
      <SectionHeading eyebrow="Momen Kami" title="Our Gallery" />
      <Stagger className="mx-auto max-w-4xl columns-2 gap-3 sm:gap-4 md:columns-3" gap={0.08} amount={0.1}>
        {data.galeri.map((g, i) => (
          <Reveal key={g.url} kind="curtain" className="mb-3 break-inside-avoid sm:mb-4">
            <motion.button
              type="button"
              layoutId={`sk-photo-${i}`}
              onClick={() => {
                setDir(0);
                setActive(i);
              }}
              className={`group relative block w-full overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-2 ${
                i === 0 || i === 5 ? 'rounded-t-full' : 'rounded-[3px]'
              }`}
              style={{ outlineColor: 'var(--sk-gold)' }}
              aria-label={`Buka foto: ${g.caption}`}
            >
              <img
                src={g.url}
                alt={g.caption}
                loading="lazy"
                decoding="async"
                className="block h-auto w-full transition-transform duration-[1.4s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.06]"
                style={{ filter: 'sepia(.1) saturate(.92)' }}
              />
              <span
                className="sk-head pointer-events-none absolute inset-x-0 bottom-0 translate-y-2 bg-gradient-to-t from-[rgba(61,48,42,.55)] to-transparent px-3 pb-2 pt-8 text-left text-sm italic text-white opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100"
              >
                {g.caption}
              </span>
            </motion.button>
          </Reveal>
        ))}
      </Stagger>

      <AnimatePresence>
        {active !== null && (
          <motion.div
            key="lightbox"
            className="fixed inset-0 z-[70] flex flex-col items-center justify-center px-4"
            style={{ background: 'rgba(38,30,26,.92)' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            onClick={() => setActive(null)}
            role="dialog"
            aria-modal="true"
            aria-label="Pratinjau foto"
          >
            <button
              type="button"
              className="absolute right-4 top-[max(1rem,env(safe-area-inset-top))] flex h-11 w-11 items-center justify-center rounded-full text-white/90 hover:bg-white/10"
              onClick={() => setActive(null)}
              aria-label="Tutup"
            >
              <X size={22} />
            </button>

            <div className="relative flex w-full max-w-3xl items-center justify-center" onClick={e => e.stopPropagation()}>
              <AnimatePresence mode="popLayout" initial={false} custom={dir}>
                <motion.img
                  key={active}
                  layoutId={dir === 0 ? `sk-photo-${active}` : undefined}
                  src={data.galeri[active].url}
                  alt={data.galeri[active].caption}
                  className="max-h-[74vh] w-auto max-w-full rounded-[3px] object-contain shadow-2xl"
                  custom={dir}
                  initial={dir === 0 ? false : { opacity: 0, x: dir * 80 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: dir * -80 }}
                  transition={{ duration: 0.6, ease: SILK }}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.4}
                  onDragEnd={(_, info) => {
                    if (info.offset.x < -60) go(1);
                    else if (info.offset.x > 60) go(-1);
                  }}
                />
              </AnimatePresence>
            </div>

            <div className="mt-5 flex items-center gap-6 text-white/90" onClick={e => e.stopPropagation()}>
              <button type="button" onClick={() => go(-1)} className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 hover:bg-white/10" aria-label="Foto sebelumnya">
                <ChevronLeft size={20} />
              </button>
              <div className="min-w-[9rem] text-center">
                <p className="sk-head text-lg italic">{data.galeri[active].caption}</p>
                <p className="text-[0.7rem] tracking-[0.2em] text-white/60">
                  {active + 1} / {total}
                </p>
              </div>
              <button type="button" onClick={() => go(1)} className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 hover:bg-white/10" aria-label="Foto berikutnya">
                <ChevronRight size={20} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

/* ------------------------------------------------------------------ */
/* 9. RSVP                                                             */
/* ------------------------------------------------------------------ */

const ATTEND: { v: NonNullable<SKWish['hadir']>; label: string }[] = [
  { v: 'hadir', label: 'Hadir' },
  { v: 'tidak', label: 'Tidak Hadir' },
  { v: 'ragu', label: 'Masih Ragu' },
];

export const RsvpSection: React.FC<{ guest: string; onSubmit: (w: SKWish, jumlah: number) => void }> = ({ guest, onSubmit }) => {
  const [nama, setNama] = usePrefilledGuestName(guest);
  const [hadir, setHadir] = useState<NonNullable<SKWish['hadir']>>('hadir');
  const [jumlah, setJumlah] = useState(1);
  const [pesan, setPesan] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nama.trim()) return setError('Mohon isi nama Anda.');
    if (!pesan.trim()) return setError('Mohon tuliskan ucapan & doa.');
    setError('');
    onSubmit({
      id: `w-${Date.now()}`,
      nama: nama.trim().slice(0, 60),
      hadir,
      pesan: pesan.trim().slice(0, 500),
      waktu: new Date().toISOString(),
    }, hadir === 'hadir' ? jumlah : 0);
    setSent(true);
  };

  return (
    <section id="rsvp" className="sk-section">
      <Wash color="#f0d4cf" className="pointer-events-none absolute left-[-25%] top-[12%] h-[60%] w-[90%]" opacity={0.3} />
      <SectionHeading eyebrow="Konfirmasi Kehadiran" title="RSVP" />
      <Reveal standalone kind="up" className="relative mx-auto max-w-lg">
        <FloralCorner className="absolute -left-12 -top-12 z-10 w-32" />
        <div className="sk-paper sk-deckle relative px-6 py-10 sm:px-10" style={{ backgroundColor: '#fffcf5' }}>
          {/* garis surat */}
          <div className="pointer-events-none absolute inset-3 border" style={{ borderColor: 'rgba(198,161,91,.35)' }} />
          <AnimatePresence mode="wait" initial={false}>
            {sent ? (
              <motion.div
                key="sent"
                className="flex flex-col items-center py-8 text-center"
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, ease: SILK }}
              >
                <svg viewBox="-40 -40 80 80" className="h-24 w-24" aria-hidden="true" style={{ overflow: 'visible' }}>
                  <motion.g initial="hidden" animate="shown">
                    <Leaf x={-6} y={14} r={-60} s={0.8} />
                    <Leaf x={6} y={14} r={60} s={0.8} dark />
                    <Bloom x={0} y={0} s={0.55} palette="rose" />
                  </motion.g>
                </svg>
                <p className="sk-script mt-2 text-4xl" style={{ color: 'var(--sk-rose-ink)' }}>
                  Terima kasih
                </p>
                <p className="mt-2 max-w-xs text-sm leading-relaxed" style={{ color: 'var(--sk-ink-soft)' }}>
                  Konfirmasi dan doa dari {nama.trim()} telah kami terima. Ucapan Anda kini tampil di bawah.
                </p>
                <button type="button" className="sk-btn sk-btn--ghost sk-btn--sm mt-6" onClick={() => { setSent(false); setPesan(''); }}>
                  Kirim ucapan lain
                </button>
              </motion.div>
            ) : (
              <motion.form key="form" onSubmit={submit} className="relative space-y-6" exit={{ opacity: 0, y: -10 }} noValidate>
                <label className="block">
                  <span className="sk-eyebrow">Nama</span>
                  <input className="sk-field" value={nama} onChange={e => setNama(e.target.value)} placeholder="Nama lengkap Anda" autoComplete="name" maxLength={60} />
                </label>

                <fieldset>
                  <legend className="sk-eyebrow mb-3">Kehadiran</legend>
                  <div className="grid grid-cols-3 gap-2">
                    {ATTEND.map(a => {
                      const on = hadir === a.v;
                      return (
                        <label key={a.v} className="relative cursor-pointer">
                          <input type="radio" name="hadir" value={a.v} checked={on} onChange={() => setHadir(a.v)} className="peer sr-only" />
                          <span
                            className="relative flex min-h-[44px] items-center justify-center rounded-full px-2 text-center text-[0.78rem] font-medium transition-colors peer-focus-visible:ring-2"
                            style={{
                              color: on ? 'var(--sk-ivory)' : 'var(--sk-ink-soft)',
                              boxShadow: on ? 'none' : 'inset 0 0 0 1px rgba(138,106,46,.35)',
                            }}
                          >
                            {on && (
                              <motion.span
                                layoutId="sk-attend-pill"
                                className="absolute inset-0 rounded-full"
                                style={{ background: 'var(--sk-sage-ink)' }}
                                transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                              />
                            )}
                            <span className="relative">{a.label}</span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                <AnimatePresence initial={false}>
                  {hadir === 'hadir' && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.5, ease: SILK }}
                      className="overflow-hidden"
                    >
                      <span className="sk-eyebrow">Jumlah Tamu</span>
                      <div className="mt-2 flex items-center gap-4">
                        <button type="button" className="flex h-11 w-11 items-center justify-center rounded-full disabled:opacity-40" style={{ boxShadow: 'inset 0 0 0 1px rgba(138,106,46,.4)', color: 'var(--sk-ink)' }} onClick={() => setJumlah(n => Math.max(1, n - 1))} disabled={jumlah <= 1} aria-label="Kurangi jumlah tamu">
                          <Minus size={16} />
                        </button>
                        <span className="sk-head w-10 text-center text-3xl font-semibold tabular-nums" style={{ color: 'var(--sk-ink)' }} aria-live="polite">
                          {jumlah}
                        </span>
                        <button type="button" className="flex h-11 w-11 items-center justify-center rounded-full disabled:opacity-40" style={{ boxShadow: 'inset 0 0 0 1px rgba(138,106,46,.4)', color: 'var(--sk-ink)' }} onClick={() => setJumlah(n => Math.min(5, n + 1))} disabled={jumlah >= 5} aria-label="Tambah jumlah tamu">
                          <Plus size={16} />
                        </button>
                        <span className="text-xs" style={{ color: 'var(--sk-ink-soft)' }}>
                          orang (maks. 5)
                        </span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <label className="block">
                  <span className="sk-eyebrow">Ucapan & Doa</span>
                  <textarea className="sk-field min-h-[110px] resize-y leading-relaxed" value={pesan} onChange={e => setPesan(e.target.value)} placeholder="Tuliskan ucapan dan doa terbaik Anda…" maxLength={500} />
                </label>

                <AnimatePresence>
                  {error && (
                    <motion.p role="alert" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-sm" style={{ color: 'var(--sk-rose-ink)' }}>
                      {error}
                    </motion.p>
                  )}
                </AnimatePresence>

                <div className="pt-2 text-center">
                  <button type="submit" className="sk-btn">
                    <Send size={15} aria-hidden="true" />
                    Kirim Konfirmasi
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </Reveal>
    </section>
  );
};

/* ------------------------------------------------------------------ */
/* 10. Ucapan — kartu catatan berselotip                               */
/* ------------------------------------------------------------------ */

const TONES = ['sage', 'rose', 'gold'] as const;
const ATTEND_LABEL: Record<NonNullable<SKWish['hadir']>, string> = { hadir: 'Hadir', tidak: 'Berhalangan', ragu: 'Masih ragu' };

export const WishesSection: React.FC<{ wishes: SKWish[] }> = ({ wishes }) => {
  const [shown, setShown] = useState(6);
  const list = wishes.slice(0, shown);
  return (
    <section id="ucapan" className="sk-section">
      <SectionHeading eyebrow={`${wishes.length} Ucapan Hangat`} title="Wedding Wishes" />
      <ul className="mx-auto grid max-w-4xl gap-x-6 gap-y-10 pt-2 md:grid-cols-2">
        <AnimatePresence initial={false}>
          {list.map((w, i) => {
            const tilt = [-1.4, 1.1, -0.6, 1.6, -1.1, 0.7][i % 6];
            return (
              <motion.li
                key={w.id}
                layout
                className="sk-note px-6 pb-6 pt-8"
                data-tone={TONES[i % 3]}
                initial={{ opacity: 0, y: 30, rotate: tilt * 3 }}
                whileInView={{ opacity: 1, y: 0, rotate: tilt }}
                viewport={{ once: true, amount: 0.3 }}
                whileHover={{ rotate: 0, y: -4 }}
                transition={{ duration: 0.9, ease: SILK }}
              >
                <div className="flex items-center gap-3">
                  <span
                    className="sk-head flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-lg font-semibold"
                    style={{ background: 'var(--sk-cream)', color: 'var(--sk-gold-ink)' }}
                    aria-hidden="true"
                  >
                    {w.nama.charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="sk-head truncate text-lg font-semibold" style={{ color: 'var(--sk-ink)' }}>
                      {w.nama}
                    </p>
                    <p className="text-[0.7rem] tracking-wide" style={{ color: 'var(--sk-ink-soft)' }}>
                      {w.hadir ? `${ATTEND_LABEL[w.hadir]} · ` : ''}
                      {waktuRelatif(w.waktu)}
                    </p>
                  </div>
                </div>
                <p className="sk-head mt-4 text-[1.08rem] italic leading-relaxed" style={{ color: 'var(--sk-ink)' }}>
                  “{w.pesan}”
                </p>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
      {shown < wishes.length && (
        <div className="mt-10 text-center">
          <button type="button" className="sk-btn sk-btn--ghost sk-btn--sm" onClick={() => setShown(n => n + 6)}>
            Tampilkan ucapan lainnya
          </button>
        </div>
      )}
    </section>
  );
};

/* ------------------------------------------------------------------ */
/* 11. Hadiah — label kado                                             */
/* ------------------------------------------------------------------ */

const CopyButton: React.FC<{ text: string; label: string }> = ({ text, label }) => {
  const [done, setDone] = useState(false);
  const onCopy = async () => {
    const ok = await salinTeks(text);
    if (ok) {
      setDone(true);
      window.setTimeout(() => setDone(false), 2000);
    }
  };
  return (
    <motion.button type="button" onClick={onCopy} whileTap={{ scale: 0.94 }} className="sk-btn sk-btn--sm min-w-[132px]" aria-label={label}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={done ? 'ok' : 'copy'}
          className="inline-flex items-center gap-2"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25 }}
        >
          {done ? <Check size={14} /> : <Copy size={14} />}
          {done ? 'Tersalin' : 'Salin'}
        </motion.span>
      </AnimatePresence>
      <span className="sr-only" aria-live="polite">
        {done ? 'Nomor berhasil disalin' : ''}
      </span>
    </motion.button>
  );
};

export const GiftSection: React.FC<{ data: SKData }> = ({ data }) => {
  const [open, setOpen] = useState(false);
  return (
    <section id="hadiah" className="sk-section">
      <Wash color="#ecd9ad" className="pointer-events-none absolute right-[-25%] top-[15%] h-[55%] w-[90%]" opacity={0.3} />
      <SectionHeading eyebrow="Tanda Kasih" title="Wedding Gift" />
      <Reveal standalone className="mx-auto max-w-md text-center">
        <p className="text-[0.95rem] leading-relaxed" style={{ color: 'var(--sk-ink-soft)' }}>
          Doa restu Anda adalah karunia terindah bagi kami. Namun bila Anda ingin memberikan tanda kasih, kami menyediakan amplop digital berikut.
        </p>
        <button type="button" className="sk-btn mt-6" onClick={() => setOpen(o => !o)} aria-expanded={open} aria-controls="sk-gift-list">
          <Gift size={16} aria-hidden="true" />
          {open ? 'Sembunyikan' : 'Kirim Hadiah'}
        </button>
      </Reveal>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id="sk-gift-list"
            className="mx-auto mt-10 max-w-lg space-y-6"
            initial="hidden"
            animate="shown"
            exit={{ opacity: 0, height: 0, transition: { duration: 0.4 } }}
            variants={{ hidden: {}, shown: { transition: { staggerChildren: 0.12 } } }}
          >
            {data.hadiah.rekening.map(r => (
              <motion.div
                key={r.nomor}
                variants={{
                  hidden: { opacity: 0, y: 24, rotate: -2 },
                  shown: { opacity: 1, y: 0, rotate: 0, transition: { duration: 0.8, ease: SILK } },
                }}
                className="sk-paper relative py-6 pl-14 pr-6"
                style={{
                  backgroundColor: '#fffcf5',
                  clipPath: 'polygon(36px 0, 100% 0, 100% 100%, 36px 100%, 0 50%)',
                  filter: 'drop-shadow(0 14px 22px rgba(61,48,42,.12))',
                }}
              >
                {/* lubang tali label */}
                <span className="absolute left-[18px] top-1/2 h-3 w-3 -translate-y-1/2 rounded-full" style={{ background: 'var(--sk-ivory)', boxShadow: 'inset 0 0 0 1.5px var(--sk-gold)' }} aria-hidden="true" />
                <div className="pointer-events-none absolute inset-y-2 left-11 right-2 border" style={{ borderColor: 'rgba(198,161,91,.35)' }} aria-hidden="true" />
                <div className="relative flex flex-wrap items-end justify-between gap-4">
                  <div className="min-w-0">
                    <p className="sk-eyebrow">{r.penyedia}</p>
                    <p className="sk-head mt-1 text-[1.65rem] font-semibold tracking-[0.06em] tabular-nums" style={{ color: 'var(--sk-ink)' }}>
                      {r.nomor.replace(/(\d{4})(?=\d)/g, '$1 ')}
                    </p>
                    <p className="text-sm" style={{ color: 'var(--sk-ink-soft)' }}>
                      a.n. {r.atasNama}
                    </p>
                  </div>
                  <CopyButton text={r.nomor} label={`Salin nomor ${r.penyedia}`} />
                </div>
              </motion.div>
            ))}
            {data.hadiah.alamatKado && (
              <motion.div
                variants={{ hidden: { opacity: 0, y: 24 }, shown: { opacity: 1, y: 0, transition: { duration: 0.8, ease: SILK } } }}
                className="pt-4 text-center"
              >
                <p className="sk-eyebrow">Kirim Kado Fisik</p>
                <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed" style={{ color: 'var(--sk-ink)' }}>
                  {data.hadiah.alamatKado}
                </p>
                <div className="mt-4">
                  <CopyButton text={data.hadiah.alamatKado} label="Salin alamat kado" />
                </div>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

/* ------------------------------------------------------------------ */
/* 12. Penutup                                                         */
/* ------------------------------------------------------------------ */

export const ClosingSection: React.FC<{ data: SKData }> = ({ data }) => (
  <section id="penutup" className="relative overflow-hidden px-5 pb-36 pt-24 text-center" style={{ backgroundColor: '#f6eee2' }}>
    <div className="sk-paper absolute inset-0" aria-hidden="true" />
    <FallingPetals count={10} />
    <FloralCorner className="absolute -left-8 -top-6 w-44 sm:w-64" />
    <FloralCorner className="absolute -right-8 -top-6 w-44 sm:w-64" flip="x" />
    <Stagger className="relative mx-auto flex max-w-lg flex-col items-center" gap={0.16}>
      <Reveal>
        <p className="text-[0.95rem] leading-relaxed" style={{ color: 'var(--sk-ink-soft)' }}>
          {data.penutup}
        </p>
      </Reveal>
      <Reveal>
        <p className="sk-head mt-5 text-lg italic" style={{ color: 'var(--sk-sage-ink)' }}>
          Wassalamu’alaikum Warahmatullahi Wabarakatuh
        </p>
      </Reveal>
      <Reveal kind="fade" className="mt-8 w-[min(300px,74vw)]">
        <CoupleIllustration className="w-full" />
      </Reveal>
      <Reveal>
        <p className="sk-eyebrow mt-6">Kami yang berbahagia</p>
      </Reveal>
      <Reveal>
        <p className="sk-script mt-2 whitespace-nowrap text-[2.9rem] leading-none sm:text-6xl" style={{ color: 'var(--sk-rose-ink)' }}>
          {data.wanita.namaPanggilan} <span className="sk-head text-3xl italic" style={{ color: 'var(--sk-gold-ink)' }}>&amp;</span> {data.pria.namaPanggilan}
        </p>
      </Reveal>
      <Reveal>
        <p className="sk-script mt-6 text-3xl" style={{ color: 'var(--sk-sage-ink)' }}>
          Terima kasih
        </p>
      </Reveal>
    </Stagger>
    <p className="relative mt-16 text-[0.65rem] uppercase tracking-[0.3em]" style={{ color: 'var(--sk-ink-soft)' }}>
      Sekar Kencana · Sakralin
    </p>
  </section>
);
