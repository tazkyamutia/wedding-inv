/**
 * Template undangan "Pixel Quest" (Animasi & Game).
 *
 * Undangan bergaya game 8-bit sepenuhnya pixel: font pixel, foto yang
 * dirender ulang jadi pixel-art, ikon pixel, bingkai bersudut tangga, dan
 * animasi bertahap. Alurnya: layar PRESS START → transisi pixel wipe →
 * mempelai sebagai "Player Select", kisah cinta sebagai peta level, acara
 * sebagai quest, RSVP "Join the Party", buku tamu, peti harta, dan layar
 * "Thank You For Playing". HUD di bawah menampilkan level, bar XP (progres
 * gulir), hitung mundur, musik, dan menu jeda.
 *
 * Dirender langsung (tanpa iframe): seluruh undangan bergulir di dalam
 * wadahnya sendiri, jadi bisa tampil penuh di halaman publik maupun di kolom
 * pratinjau editor/katalog.
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import './pixel-quest.css';
import type { SKData, SKSectionKey } from '../sekar-kencana/data';
import { sekarKencanaData } from '../sekar-kencana/data';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useVoiceGreetingSlot } from '../../engine/useVoiceGreetingSlot';
import {
  Kehadiran,
  petaUrl,
  salin,
  tanggalPanjang,
  tanggalRingkas,
  useCountdown,
  useGoogleFont,
  useStoryInvitation,
} from '../shared/useStoryInvitation';
import { BrideSprite, GroomSprite, PixelChest, PixelHeart, PixelScene } from './pixels';
import { PixelWipe, PxIcon, PX_CURSOR_VARS } from './pxkit';
import { PIXEL_QUEST_SLUG } from '../../themes/pixel-quest/theme';

const FONT_HREF = 'https://fonts.googleapis.com/css2?family=Pixelify+Sans:wght@400;500;600;700&family=Press+Start+2P&display=swap';

type StageId = 'hero' | SKSectionKey;
const STAGE_LABEL: Record<StageId, string> = {
  hero: 'Title',
  couple: 'Player Select',
  loveStory: 'World Map',
  events: 'Main Quest',
  countdown: 'Time Left',
  gallery: 'Screenshots',
  rsvp: 'Join Party',
  wishes: 'Guestbook',
  gift: 'Treasure',
  closing: 'The End',
};

/* ------------------------------------------------------------------ */
/* Komponen kecil                                                      */
/* ------------------------------------------------------------------ */

/** Judul bagian. Nomor & nama stage tidak diulang di sini: sudah tampil di HUD. */
const StageTitle: React.FC<{ title: string }> = ({ title }) => (
  <header className="pq-stage-title">
    <h2 className="pq-h2">{title}</h2>
  </header>
);

/** Garis tanah pixel di antara bagian. */
const Ground: React.FC = () => <div className="pq-ground" aria-hidden="true" />;

/** Teks muncul huruf demi huruf seperti dialog game saat terlihat. */
const TypeText: React.FC<{ text: string; reduced: boolean; root: HTMLElement | null }> = ({ text, reduced, root }) => {
  const ref = useRef<HTMLParagraphElement | null>(null);
  const [n, setN] = useState(reduced ? text.length : 0);
  const [start, setStart] = useState(reduced);
  useEffect(() => {
    if (reduced || !ref.current) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setStart(true), { root, threshold: 0.4 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [reduced, root]);
  useEffect(() => {
    if (!start || n >= text.length) return;
    const id = window.setTimeout(() => setN((v) => Math.min(text.length, v + 2)), 22);
    return () => window.clearTimeout(id);
  }, [start, n, text.length]);
  return (
    <p ref={ref} className="pq-dialog-text" aria-label={text}>
      <span aria-hidden="true">{text.slice(0, n)}</span>
      {n < text.length && <span className="pq-caret" aria-hidden="true" />}
      {n >= text.length && <PxIcon name="play" className="pq-dialog-next" />}
    </p>
  );
};

/* ------------------------------------------------------------------ */
/* Layar mulai                                                         */
/* ------------------------------------------------------------------ */

const StartScreen: React.FC<{ data: SKData; guest: string; onStart: () => void }> = ({ data, guest, onStart }) => (
  <div className="pq-start" role="dialog" aria-modal="true" aria-label="Sampul undangan">
    <PixelScene className="pq-start-scene" withCouple />
    <div className="pq-start-inner">
      <h1 className="pq-logo">
        <span>{data.wanita.namaPanggilan}</span>
        <PixelHeart className="pq-logo-heart" />
        <span>{data.pria.namaPanggilan}</span>
      </h1>
      <p className="pq-logo-sub">A Love Quest</p>
      <p className="pq-start-date">{tanggalRingkas(data.acara[0]?.tanggal || data.waktuUtama.slice(0, 10))}</p>

      <div className="pq-box pq-dialog pq-start-dialog">
        <span className="pq-dialog-name">UNDANGAN UNTUK</span>
        <p className="pq-guest">{guest}</p>
        <p className="pq-start-note">Kamu terpilih bergabung di level paling penting dalam hidup kami.</p>
      </div>

      <button type="button" className="pq-btn pq-btn-start" onClick={onStart}>
        <PxIcon name="play" /> Buka Undangan
      </button>
      <p className="pq-press" aria-hidden="true">
        PRESS START
      </p>
    </div>
  </div>
);

/* ------------------------------------------------------------------ */
/* Bagian-bagian undangan                                              */
/* ------------------------------------------------------------------ */

const Hero: React.FC<{ data: SKData }> = ({ data }) => (
  <section data-stage="hero" className="pq-hero">
    <PixelScene className="pq-hero-scene" withCouple />
    <div className="pq-hero-text">
      <h2 className="pq-hero-names">
        <span>{data.wanita.namaPanggilan}</span>
        <PixelHeart className="pq-hero-heart" />
        <span>{data.pria.namaPanggilan}</span>
      </h2>
      <p className="pq-hero-date">{tanggalPanjang(data.acara[0]?.tanggal || data.waktuUtama.slice(0, 10))}</p>
    </div>
  </section>
);

const Intro: React.FC<{ data: SKData; reduced: boolean; root: HTMLElement | null }> = ({ data, reduced, root }) => (
  <section className="pq-section pq-intro">
    <div className="pq-box pq-dialog">
      <span className="pq-dialog-name">{data.salam ? 'SALAM' : 'NARRATOR'}</span>
      {data.salam && <p className="pq-salam">{data.salam}</p>}
      <TypeText text={data.pembuka} reduced={reduced} root={root} />
    </div>
    {data.kutipan.teks && (
      <blockquote className="pq-quote">
        <p>“{data.kutipan.teks}”</p>
        {data.kutipan.sumber && <cite>{data.kutipan.sumber}</cite>}
      </blockquote>
    )}
  </section>
);

const Couple: React.FC<{ data: SKData }> = ({ data }) => (
  <section data-stage="couple" className="pq-section">
    <StageTitle title="Kedua Mempelai" />
    <div className="pq-players">
      {([
        ['P1', data.wanita, BrideSprite, 'coral', 'Mempelai Wanita'],
        ['P2', data.pria, GroomSprite, 'sky', 'Mempelai Pria'],
      ] as const).map(([tag, p, Sprite, tone, role]) => (
        <article key={tag} className={`pq-box pq-player pq-tone-${tone}`}>
          <div className="pq-player-photo">
            <img src={p.foto} alt={`Foto ${p.namaPanggilan}`} loading="lazy" />
            <span className="pq-badge">{tag}</span>
            <Sprite className="pq-player-sprite" />
          </div>
          <p className="pq-player-role">{role}</p>
          <h3 className="pq-player-name">{p.namaPanggilan}</h3>
          <p className="pq-player-full">{p.namaLengkap}</p>
          <p className="pq-player-parents">
            {p.keterangan}
            <br />
            <strong>{p.orangTua}</strong>
          </p>
          {p.instagram && (
            <a className="pq-link" href={`https://instagram.com/${p.instagram}`} target="_blank" rel="noreferrer">
              <PxIcon name="user" /> @{p.instagram}
            </a>
          )}
        </article>
      ))}
    </div>
  </section>
);

const Story: React.FC<{ data: SKData }> = ({ data }) => (
  <section data-stage="loveStory" className="pq-section">
    <StageTitle title="Level demi Level" />
    <ol className="pq-map">
      {data.kisah.map((k, i) => (
        <li key={i} className="pq-level">
          <span className="pq-node" aria-hidden="true">
            {i + 1}
          </span>
          <div className="pq-box pq-level-card">
            <p className="pq-level-meta">
              LV {i + 1} · {k.tahun}
            </p>
            <h3 className="pq-h3">{k.judul}</h3>
            <p className="pq-body">{k.cerita}</p>
            <p className="pq-level-clear" aria-hidden="true">
              <PxIcon name="star" /> <PxIcon name="star" /> <PxIcon name="star" /> CLEAR
            </p>
          </div>
        </li>
      ))}
      <li className="pq-level pq-goal">
        <span className="pq-node pq-node-goal" aria-hidden="true">
          <PxIcon name="heart" />
        </span>
        <p className="pq-goal-text">GOAL: Hari bahagia kami</p>
      </li>
    </ol>
  </section>
);

const Events: React.FC<{ data: SKData }> = ({ data }) => (
  <section data-stage="events" className="pq-section">
    <StageTitle title="Rangkaian Acara" />
    <div className="pq-quests">
      {data.acara.map((ev, i) => (
        <article key={ev.id || i} className="pq-box pq-quest">
          <div className="pq-quest-head">
            <span className="pq-quest-tag">QUEST {i + 1}</span>
            <h3 className="pq-h3">{ev.nama}</h3>
          </div>
          <ul className="pq-quest-list">
            <li>
              <PxIcon name="calendar" />
              <span>{tanggalPanjang(ev.tanggal)}</span>
            </li>
            <li>
              <PxIcon name="clock" />
              <span>
                {ev.jamMulai} – {ev.jamSelesai || 'Selesai'} {data.zonaWaktu}
              </span>
            </li>
            <li>
              <PxIcon name="pin" />
              <span>
                <strong>{ev.lokasi}</strong>
                <br />
                {ev.alamat}
              </span>
            </li>
          </ul>
          <a className="pq-btn pq-btn-small" href={petaUrl(ev)} target="_blank" rel="noreferrer">
            <PxIcon name="play" /> Lihat Rute
          </a>
        </article>
      ))}
    </div>
  </section>
);

const Countdown: React.FC<{ data: SKData }> = ({ data }) => {
  const t = useCountdown(data.waktuUtama);
  const cells: [number, string][] = [
    [t.hari, 'HARI'],
    [t.jam, 'JAM'],
    [t.menit, 'MENIT'],
    [t.detik, 'DETIK'],
  ];
  return (
    <section data-stage="countdown" className="pq-section">
      <StageTitle title={t.selesai ? 'Game On!' : 'Menuju Hari H'} />
      <div className="pq-timer" role="timer" aria-live="off">
        {cells.map(([v, l]) => (
          <div key={l} className="pq-box pq-timer-cell">
            <span className="pq-timer-num">{String(v).padStart(2, '0')}</span>
            <span className="pq-timer-label">{l}</span>
          </div>
        ))}
      </div>
      <p className="pq-center pq-muted">{tanggalPanjang(data.acara[0]?.tanggal || data.waktuUtama.slice(0, 10))}</p>
    </section>
  );
};

const Gallery: React.FC<{ data: SKData }> = ({ data }) => {
  const [open, setOpen] = useState<number | null>(null);
  const len = data.galeri.length;
  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null);
      if (e.key === 'ArrowRight') setOpen((i) => (i === null ? i : (i + 1) % len));
      if (e.key === 'ArrowLeft') setOpen((i) => (i === null ? i : (i - 1 + len) % len));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, len]);
  return (
    <section data-stage="gallery" className="pq-section">
      <StageTitle title="Galeri Kami" />
      <div className="pq-gallery">
        {data.galeri.map((g, i) => (
          <button key={i} type="button" className="pq-shot" onClick={() => setOpen(i)} aria-label={`Buka foto ${i + 1}`}>
            <img src={g.url} alt={g.caption || `Foto ${i + 1}`} loading="lazy" />
          </button>
        ))}
      </div>
      {open !== null && (
        <div className="pq-lightbox" role="dialog" aria-modal="true" aria-label="Foto galeri" onClick={() => setOpen(null)}>
          <div className="pq-lightbox-frame" onClick={(e) => e.stopPropagation()}>
            <img src={data.galeri[open].url} alt={data.galeri[open].caption || `Foto ${open + 1}`} />
          </div>
          <div className="pq-lightbox-bar" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="pq-btn pq-btn-small pq-btn-ghost" onClick={() => setOpen((open - 1 + len) % len)} aria-label="Foto sebelumnya">
              <PxIcon name="back" />
            </button>
            <span className="pq-lightbox-count">
              {open + 1}/{len}
            </span>
            <button type="button" className="pq-btn pq-btn-small pq-btn-ghost" onClick={() => setOpen((open + 1) % len)} aria-label="Foto berikutnya">
              <PxIcon name="play" />
            </button>
            <button type="button" className="pq-btn pq-btn-small" onClick={() => setOpen(null)}>
              <PxIcon name="cross" /> Tutup
            </button>
          </div>
        </div>
      )}
    </section>
  );
};

const Rsvp: React.FC<{
  guest: string;
  onSubmit: (v: { nama: string; hadir: Kehadiran; jumlah: number; pesan: string }) => Promise<void>;
}> = ({ guest, onSubmit }) => {
  const [nama, setNama] = useState(guest === 'Tamu Undangan' ? '' : guest);
  const [hadir, setHadir] = useState<Kehadiran | null>(null);
  const [jumlah, setJumlah] = useState(1);
  const [pesan, setPesan] = useState('');
  const [err, setErr] = useState<{ nama?: string; hadir?: string }>({});
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'fail'>('idle');

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: typeof err = {};
    if (!nama.trim()) next.nama = 'Isi nama kamu dulu.';
    if (!hadir) next.hadir = 'Pilih salah satu.';
    setErr(next);
    if (next.nama || next.hadir || !hadir) return;
    setState('sending');
    try {
      await onSubmit({ nama: nama.trim(), hadir, jumlah: hadir === 'hadir' ? jumlah : 0, pesan: pesan.trim() });
      setState('done');
    } catch {
      setState('fail');
    }
  };

  const opts: [Kehadiran, 'check' | 'question' | 'cross', string][] = [
    ['hadir', 'check', 'Hadir'],
    ['ragu', 'question', 'Masih ragu'],
    ['tidak', 'cross', 'Tidak hadir'],
  ];

  return (
    <section data-stage="rsvp" className="pq-section">
      <StageTitle title="Konfirmasi Kehadiran" />
      {state === 'done' ? (
        <div className="pq-box pq-achievement" role="status">
          <span className="pq-achievement-icon">
            <PxIcon name="coin" />
          </span>
          <div>
            <p className="pq-achievement-tag">Achievement Unlocked</p>
            <p className="pq-h3">Konfirmasi terkirim. Terima kasih, {nama.split(' ')[0]}!</p>
            <p className="pq-score">+1000 PTS</p>
          </div>
        </div>
      ) : (
        <form className="pq-box pq-form" onSubmit={send} noValidate>
          <label className="pq-field">
            <span className="pq-label">NAMA</span>
            <input value={nama} onChange={(e) => setNama(e.target.value)} placeholder="Nama kamu" autoComplete="name" aria-invalid={!!err.nama} />
            {err.nama && <span className="pq-error">{err.nama}</span>}
          </label>
          <fieldset className="pq-field">
            <legend className="pq-label">APAKAH KAMU HADIR?</legend>
            <div className="pq-choices">
              {opts.map(([v, icon, label]) => (
                <button key={v} type="button" className={`pq-choice ${hadir === v ? 'is-on' : ''}`} aria-pressed={hadir === v} onClick={() => setHadir(v)}>
                  <PxIcon name={icon} /> {label}
                </button>
              ))}
            </div>
            {err.hadir && <span className="pq-error">{err.hadir}</span>}
          </fieldset>
          {hadir === 'hadir' && (
            <div className="pq-field">
              <span className="pq-label" id="pq-jumlah">
                JUMLAH ORANG
              </span>
              <div className="pq-stepper" role="group" aria-labelledby="pq-jumlah">
                <button type="button" onClick={() => setJumlah((v) => Math.max(1, v - 1))} aria-label="Kurangi">
                  <PxIcon name="minus" />
                </button>
                <span>{jumlah}</span>
                <button type="button" onClick={() => setJumlah((v) => Math.min(10, v + 1))} aria-label="Tambah">
                  <PxIcon name="plus" />
                </button>
              </div>
            </div>
          )}
          <label className="pq-field">
            <span className="pq-label">UCAPAN &amp; DOA</span>
            <textarea value={pesan} onChange={(e) => setPesan(e.target.value)} rows={3} placeholder="Tulis ucapan untuk kedua mempelai" />
          </label>
          {state === 'fail' && <p className="pq-error">Gagal mengirim. Coba lagi sebentar lagi.</p>}
          <button type="submit" className="pq-btn" disabled={state === 'sending'}>
            <PxIcon name="play" /> {state === 'sending' ? 'Mengirim…' : 'Kirim Konfirmasi'}
          </button>
        </form>
      )}
    </section>
  );
};

const STATUS: Record<Kehadiran, string> = { hadir: 'HADIR', ragu: 'RAGU', tidak: 'TIDAK' };

const Wishes: React.FC<{ wishes: SKData['ucapanAwal'] }> = ({ wishes }) => {
  const [all, setAll] = useState(false);
  const list = all ? wishes : wishes.slice(0, 6);
  return (
    <section data-stage="wishes" className="pq-section">
      <StageTitle title={`Ucapan Tamu (${wishes.length})`} />
      {wishes.length === 0 ? (
        <p className="pq-center pq-muted">Belum ada ucapan. Jadilah yang pertama!</p>
      ) : (
        <ul className="pq-chat">
          {list.map((w) => (
            <li key={w.id} className="pq-chat-item">
              <span className="pq-avatar" aria-hidden="true">
                {w.nama.charAt(0).toUpperCase()}
              </span>
              <div className="pq-bubble">
                <p className="pq-bubble-head">
                  <strong>{w.nama}</strong>
                  {w.hadir && <span className={`pq-status pq-status-${w.hadir}`}>{STATUS[w.hadir]}</span>}
                </p>
                <p className="pq-body">{w.pesan}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
      {wishes.length > 6 && (
        <button type="button" className="pq-btn pq-btn-small pq-btn-ghost pq-center-btn" onClick={() => setAll((v) => !v)}>
          {all ? 'Tampilkan lebih sedikit' : 'Lihat semua ucapan'}
        </button>
      )}
    </section>
  );
};

const Gift: React.FC<{ data: SKData }> = ({ data }) => {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = async (k: string, v: string) => {
    if (await salin(v)) {
      setCopied(k);
      window.setTimeout(() => setCopied((c) => (c === k ? null : c)), 1800);
    }
  };
  return (
    <section data-stage="gift" className="pq-section">
      <StageTitle title="Tanda Kasih" />
      <PixelChest className="pq-chest" />
      <p className="pq-center pq-muted pq-narrow">Doa restu kamu adalah hadiah terbaik. Bila ingin mengirim tanda kasih, bisa lewat:</p>
      <div className="pq-accounts">
        {data.hadiah.rekening.map((r, i) => {
          const k = `r${i}`;
          return (
            <article key={k} className="pq-box pq-account">
              <p className="pq-account-bank">
                <PxIcon name="coin" /> {r.penyedia}
              </p>
              <p className="pq-account-no">{r.nomor}</p>
              <p className="pq-muted">a.n. {r.atasNama}</p>
              <button type="button" className="pq-btn pq-btn-small" onClick={() => copy(k, r.nomor)}>
                <PxIcon name={copied === k ? 'check' : 'copy'} /> {copied === k ? 'Tersalin' : 'Salin Nomor'}
              </button>
            </article>
          );
        })}
        {data.hadiah.alamatKado && (
          <article className="pq-box pq-account">
            <p className="pq-account-bank">
              <PxIcon name="mail" /> Kirim Kado
            </p>
            <p className="pq-body">{data.hadiah.alamatKado}</p>
            <button type="button" className="pq-btn pq-btn-small" onClick={() => copy('alamat', data.hadiah.alamatKado)}>
              <PxIcon name={copied === 'alamat' ? 'check' : 'copy'} /> {copied === 'alamat' ? 'Tersalin' : 'Salin Alamat'}
            </button>
          </article>
        )}
      </div>
    </section>
  );
};

const Closing: React.FC<{ data: SKData; onTop: () => void }> = ({ data, onTop }) => (
  <section data-stage="closing" className="pq-closing">
    <PixelScene className="pq-closing-scene" withCouple />
    <div className="pq-closing-inner">
      <h2 className="pq-h2 pq-closing-title">Thank You for Playing</h2>
      <p className="pq-closing-names">
        {data.wanita.namaPanggilan} <PixelHeart className="pq-closing-heart" /> {data.pria.namaPanggilan}
      </p>
      <div className="pq-box pq-closing-box">
        <p className="pq-body">{data.penutup}</p>
      </div>
      <button type="button" className="pq-btn pq-btn-small pq-btn-ghost" onClick={onTop}>
        <PxIcon name="up" /> Continue?
      </button>
    </div>
  </section>
);

/* ------------------------------------------------------------------ */
/* Template utama                                                      */
/* ------------------------------------------------------------------ */

export const PixelQuestInvitation: React.FC<{
  data?: SKData;
  guest: string;
  /** Putar musik saat undangan dibuka (halaman publik). */
  autoPlayMusic?: boolean;
  /** Mengisi wadah induk (pratinjau). Tanpa ini, tinggi = layar penuh. */
  embedded?: boolean;
  greeting?: (onDone: () => void) => React.ReactNode;
}> = ({ data = sekarKencanaData, guest, autoPlayMusic = false, embedded = false, greeting: greetingProp }) => {
  useGoogleFont('pq-fonts', FONT_HREF);
  const reduced = useReducedMotion();
  const dataGreeting = useVoiceGreetingSlot({
    sambutan: data.sambutan,
    namaPasangan: `${data.wanita.namaPanggilan} & ${data.pria.namaPanggilan}`,
    foto: data.fotoSampul || data.wanita.foto,
    themeSlug: PIXEL_QUEST_SLUG,
    guestName: guest,
  });
  const greeting = greetingProp ?? dataGreeting;
  const { audioRef, playing, play, toggleMusic, wishes, submit, show } = useStoryInvitation(data, 'pixel-quest:ucapan');

  const [opened, setOpened] = useState(false);
  const [wipe, setWipe] = useState<'off' | 'in' | 'out'>('off');
  const [showGreeting, setShowGreeting] = useState(false);
  const [menu, setMenu] = useState(false);
  const [active, setActive] = useState<StageId>('hero');
  const [xp, setXp] = useState(0);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [scrollEl, setScrollEl] = useState<HTMLElement | null>(null);

  const stages: StageId[] = (['hero', 'couple', 'loveStory', 'events', 'countdown', 'gallery', 'rsvp', 'wishes', 'gift', 'closing'] as StageId[]).filter(
    (s) => {
      if (s === 'hero') return true;
      if (!show(s)) return false;
      if (s === 'loveStory') return data.kisah.length > 0;
      if (s === 'events') return data.acara.length > 0;
      if (s === 'gallery') return data.galeri.length > 0;
      if (s === 'gift') return data.hadiah.rekening.length > 0 || !!data.hadiah.alamatKado;
      return true;
    },
  );
  const num = (s: StageId) => stages.indexOf(s);

  /** Tutup layar dengan kotak-kotak pixel, jalankan `then`, lalu buka lagi. */
  const transition = (then: () => void) => {
    if (reduced) {
      then();
      return;
    }
    setWipe('in');
    window.setTimeout(() => {
      then();
      setWipe('out');
      window.setTimeout(() => setWipe('off'), 520);
    }, 520);
  };

  const start = () => {
    if (autoPlayMusic && !greeting) play();
    transition(() => (greeting ? setShowGreeting(true) : setOpened(true)));
  };

  // Section aktif untuk HUD.
  useEffect(() => {
    const root = scrollRef.current;
    if (!opened || !root) return;
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (hit) setActive((hit.target as HTMLElement).dataset.stage as StageId);
      },
      { root, threshold: [0.25, 0.5] },
    );
    root.querySelectorAll('[data-stage]').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [opened, stages.join(',')]);

  // Bar XP = progres gulir, dibulatkan per 10%.
  useEffect(() => {
    const root = scrollRef.current;
    if (!opened || !root) return;
    const onScroll = () => {
      const max = root.scrollHeight - root.clientHeight;
      setXp(max > 0 ? Math.round((root.scrollTop / max) * 10) : 0);
    };
    root.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => root.removeEventListener('scroll', onScroll);
  }, [opened]);

  const goTo = useCallback((s: StageId) => {
    setMenu(false);
    const root = scrollRef.current;
    const el = root?.querySelector<HTMLElement>(`[data-stage="${s}"]`);
    if (root && el) root.scrollTo({ top: el.offsetTop - 8, behavior: 'smooth' });
  }, []);

  const level = Math.max(1, num(active) + 1);
  const t = useCountdown(data.waktuUtama);

  return (
    <div className={`pq-root ${embedded ? 'pq-embedded' : 'pq-full'} ${reduced ? 'pq-reduced' : ''}`} style={PX_CURSOR_VARS}>
      <audio ref={audioRef} src={data.musik.url} loop preload="none" />

      <div
        className="pq-scroll"
        ref={(el) => {
          scrollRef.current = el;
          if (el !== scrollEl) setScrollEl(el);
        }}
        aria-hidden={!opened}
      >
        {opened && (
          <main className="pq-main">
            <Hero data={data} />
            <Intro data={data} reduced={reduced} root={scrollEl} />
            {stages.includes('couple') && <Couple data={data} />}
            {stages.includes('loveStory') && <Story data={data} />}
            <Ground />
            {stages.includes('events') && <Events data={data} />}
            {stages.includes('countdown') && <Countdown data={data} />}
            <Ground />
            {stages.includes('gallery') && <Gallery data={data} />}
            {stages.includes('rsvp') && <Rsvp guest={guest} onSubmit={submit} />}
            {stages.includes('wishes') && <Wishes wishes={wishes} />}
            <Ground />
            {stages.includes('gift') && <Gift data={data} />}
            {stages.includes('closing') && <Closing data={data} onTop={() => goTo('hero')} />}
          </main>
        )}
      </div>

      {opened && (
        <header className="pq-hud">
          <div className="pq-hud-left">
            <span className="pq-hud-hearts" aria-hidden="true">
              <PxIcon name="heart" />
              <PxIcon name="heart" />
              <PxIcon name="heart" />
            </span>
            <div className="pq-hud-info">
              <span className="pq-hud-level">
                LV {level}
                <span className="pq-hud-stage"> {STAGE_LABEL[active].toUpperCase()}</span>
              </span>
              <span className="pq-xp" role="progressbar" aria-label="Progres membaca" aria-valuemin={0} aria-valuemax={10} aria-valuenow={xp}>
                {Array.from({ length: 10 }, (_, i) => (
                  <i key={i} className={i < xp ? 'on' : ''} />
                ))}
              </span>
            </div>
          </div>
          <div className="pq-hud-right">
            <span className="pq-hud-timer" title="Hari menuju acara">
              {t.selesai ? 'GO!' : `D-${t.hari}`}
            </span>
            <button type="button" className="pq-hud-btn" onClick={toggleMusic} aria-label={playing ? 'Matikan musik' : 'Putar musik'} aria-pressed={playing}>
              <PxIcon name={playing ? 'music' : 'musicOff'} />
            </button>
            <button type="button" className="pq-hud-btn" onClick={() => setMenu(true)} aria-label="Buka menu bagian" aria-expanded={menu}>
              <PxIcon name="menu" />
            </button>
          </div>
        </header>
      )}

      {menu && (
        <div className="pq-menu" role="dialog" aria-modal="true" aria-label="Menu bagian undangan" onClick={() => setMenu(false)}>
          <div className="pq-box pq-menu-box" onClick={(e) => e.stopPropagation()}>
            <p className="pq-menu-title">PAUSE</p>
            <ul>
              {stages.map((s, i) => (
                <li key={s}>
                  <button type="button" className={`pq-menu-item ${s === active ? 'is-on' : ''}`} onClick={() => goTo(s)}>
                    <span className="pq-menu-cursor" aria-hidden="true">
                      <PxIcon name="play" />
                    </span>
                    <span className="pq-menu-n">{String(i + 1).padStart(2, '0')}</span>
                    {STAGE_LABEL[s]}
                  </button>
                </li>
              ))}
            </ul>
            <button type="button" className="pq-btn pq-btn-small" onClick={() => setMenu(false)}>
              <PxIcon name="play" /> Lanjut
            </button>
          </div>
        </div>
      )}

      {!opened && !showGreeting && <StartScreen data={data} guest={guest} onStart={start} />}

      {showGreeting &&
        greeting?.(() => {
          setShowGreeting(false);
          setOpened(true);
          if (autoPlayMusic) play();
        })}

      {wipe !== 'off' && <PixelWipe phase={wipe} />}
    </div>
  );
};

export default PixelQuestInvitation;
