/**
 * Template undangan "Meadow Diorama" (Animasi & Game).
 *
 * Buku cerita pop-up: sampul buku yang terbuka, diorama padang rumput dari
 * potongan kertas berlapis yang bergerak paralaks, lalu isi undangan sebagai
 * bab-bab cerita (Prolog, Bab I Mempelai, Bab II Kisah, ... "Tamat").
 *
 * Dirender langsung (tanpa iframe): bergulir di dalam wadahnya sendiri,
 * jadi bisa tampil penuh di halaman publik maupun di kolom pratinjau.
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import './meadow-diorama.css';
import type { SKData, SKPerson, SKSectionKey } from '../sekar-kencana/data';
import { sekarKencanaData } from '../sekar-kencana/data';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { usePrefilledGuestName } from '../../hooks/usePrefilledGuestName';
import { useVoiceGreetingSlot } from '../../engine/useVoiceGreetingSlot';
import type { SectionId } from '../../types';
import {
  Kehadiran,
  petaUrl,
  salin,
  tanggalPanjang,
  useCountdown,
  useGoogleFont,
  useStoryInvitation,
} from '../shared/useStoryInvitation';
import { Diorama, StoryIcon } from './diorama';
import { googleCalendarUrl } from '../sekar-kencana/format';

export const MEADOW_SLUG = 'storybook-meadow';
const FONT_HREF =
  'https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;1,9..144,400;1,9..144,500&family=Caveat:wght@500;600&display=swap';

export type ChapterId = 'hero' | SKSectionKey;
export const CHAPTER_LABEL: Record<ChapterId, string> = {
  hero: 'Halaman Judul',
  couple: 'Kedua Mempelai',
  loveStory: 'Kisah Kami',
  events: 'Hari Bahagia',
  countdown: 'Hitung Mundur',
  gallery: 'Album Kenangan',
  rsvp: 'Kehadiran',
  wishes: 'Buku Tamu',
  gift: 'Tanda Kasih',
  closing: 'Tamat',
};
export const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

/* ------------------------------------------------------------------ */
/* Komponen kecil                                                      */
/* ------------------------------------------------------------------ */

const ChapterTitle: React.FC<{ n: number; title: string; lead?: string; cont?: boolean }> = ({ n, title, lead, cont }) => (
  <header className={`md-chapter-title ${cont ? 'is-cont' : ''}`}>
    <p className="md-kicker">
      Bab {ROMAN[n] || n}
      {cont ? ' · lanjutan' : ''}
    </p>
    <h2 className="md-h2">{title}</h2>
    {lead && !cont && <p className="md-lead">{lead}</p>}
    <svg viewBox="0 0 120 14" className="md-sprig" aria-hidden="true">
      <path d="M8 7 H50 M70 7 H112" stroke="#8FB08A" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M60 2 C66 4 66 10 60 12 C54 10 54 4 60 2Z" fill="#F2B9A0" />
      <path d="M50 7 C53 3 57 3 58 6 M70 7 C67 3 63 3 62 6" stroke="#5E7F5A" strokeWidth="1.2" fill="none" />
    </svg>
  </header>
);

/* ------------------------------------------------------------------ */
/* Sampul buku                                                         */
/* ------------------------------------------------------------------ */

const BookCover: React.FC<{ data: SKData; guest: string; onOpen: () => void; opening: boolean }> = ({ data, guest, onOpen, opening }) => (
  <div className={`md-cover ${opening ? 'is-opening' : ''}`} role="dialog" aria-modal="true" aria-label="Sampul undangan">
    <Diorama className="md-cover-diorama" />
    <div className="md-book">
      <div className="md-book-cover">
        <div className="md-book-frame">
          <p className="md-kicker md-kicker-gold">Sebuah Kisah Cinta</p>
          <h1 className="md-book-title">
            <span>{data.wanita.namaPanggilan}</span>
            <em>&amp;</em>
            <span>{data.pria.namaPanggilan}</span>
          </h1>
          <p className="md-book-date">{tanggalPanjang(data.acara[0]?.tanggal || data.waktuUtama.slice(0, 10))}</p>
          <div className="md-book-guest">
            <span>Kepada Yth.</span>
            <strong>{guest}</strong>
          </div>
          <button type="button" className="md-btn md-btn-cover" onClick={onOpen}>
            Buka Buku Cerita
          </button>
        </div>
      </div>
    </div>
  </div>
);

/* ------------------------------------------------------------------ */
/* Bagian                                                              */
/* ------------------------------------------------------------------ */

const Hero: React.FC<{ data: SKData }> = ({ data }) => (
  <section data-chapter="hero" className="md-hero">
    <Diorama className="md-hero-diorama" />
    <div className="md-leaves" aria-hidden="true">
      {Array.from({ length: 7 }, (_, i) => (
        <span key={i} style={{ left: `${8 + i * 13}%`, animationDelay: `${i * 1.3}s`, animationDuration: `${9 + (i % 3) * 2}s` }} />
      ))}
    </div>
    <div className="md-hero-text">
      <p className="md-kicker">Pada suatu hari, dimulailah</p>
      <h2 className="md-hero-names">
        {data.wanita.namaPanggilan}
        <em>&amp;</em>
        {data.pria.namaPanggilan}
      </h2>
      <p className="md-ribbon">{tanggalPanjang(data.acara[0]?.tanggal || data.waktuUtama.slice(0, 10))}</p>
    </div>
    <p className="md-turn-hint">Ketuk halaman untuk membalik</p>
  </section>
);

const Prologue: React.FC<{ data: SKData }> = ({ data }) => (
  <section className="md-section md-prologue">
    <article className="md-page">
      <p className="md-kicker">Prolog</p>
      {data.salam && <p className="md-salam">{data.salam}</p>}
      <p className="md-dropcap">{data.pembuka}</p>
      {data.kutipan.teks && (
        <blockquote className="md-quote">
          <p>“{data.kutipan.teks}”</p>
          {data.kutipan.sumber && <cite>{data.kutipan.sumber}</cite>}
        </blockquote>
      )}
    </article>
  </section>
);

const Couple: React.FC<{ people: SKPerson[]; n: number; title: string; cont?: boolean }> = ({ people, n, title, cont }) => (
  <section data-chapter="couple" className="md-section">
    <ChapterTitle n={n} title={title} cont={cont} />
    <div className="md-couple">
      {people.map((p, i) => (
        <article key={i} className="md-person">
          <div className="md-portrait">
            <img src={p.foto} alt={`Foto ${p.namaPanggilan}`} loading="lazy" />
          </div>
          <h3 className="md-person-name">{p.namaPanggilan}</h3>
          <p className="md-person-full">{p.namaLengkap}</p>
          <p className="md-person-parents">
            {p.keterangan}
            <br />
            <strong>{p.orangTua}</strong>
          </p>
          {p.instagram && (
            <a className="md-link" href={`https://instagram.com/${p.instagram}`} target="_blank" rel="noreferrer">
              @{p.instagram}
            </a>
          )}
        </article>
      ))}
    </div>
  </section>
);

const Story: React.FC<{ items: SKData['kisah']; start: number; n: number; cont?: boolean }> = ({ items, start, n, cont }) => (
  <section data-chapter="loveStory" className="md-section">
    <ChapterTitle n={n} title="Kisah Kami" lead="Halaman demi halaman yang membawa kami sampai di sini." cont={cont} />
    <ol className="md-story">
      {items.map((k, i) => (
        <li key={start + i}>
          <div className="md-story-item md-reveal" style={{ '--i': i } as React.CSSProperties}>
            <span className="md-story-badge">
              <StoryIcon i={start + i} />
            </span>
            <div className="md-card md-story-card">
              <p className="md-story-year">{k.tahun}</p>
              <h3 className="md-h3">{k.judul}</h3>
              <p className="md-body">{k.cerita}</p>
            </div>
          </div>
        </li>
      ))}
    </ol>
  </section>
);

const Events: React.FC<{ items: SKData['acara']; zona: SKData['zonaWaktu']; n: number; cont?: boolean }> = ({ items, zona, n, cont }) => (
  <section data-chapter="events" className="md-section">
    <ChapterTitle n={n} title="Hari Bahagia" lead="Dengan senang hati kami mengundang kamu di hari istimewa ini." cont={cont} />
    <div className="md-events">
      {items.map((ev, i) => (
        <article key={ev.id || i} className="md-card md-event">
          <span className="md-tape" aria-hidden="true" />
          <h3 className="md-h3">{ev.nama}</h3>
          <p className="md-event-date">{tanggalPanjang(ev.tanggal)}</p>
          <p className="md-event-time">
            {ev.jamMulai} – {ev.jamSelesai || 'Selesai'} {zona}
          </p>
          <div className="md-event-place">
            <strong>{ev.lokasi}</strong>
            <span>{ev.alamat}</span>
          </div>
          <a className="md-btn md-btn-small" href={petaUrl(ev)} target="_blank" rel="noreferrer">
            Petunjuk Arah
          </a>
        </article>
      ))}
    </div>
  </section>
);

const Countdown: React.FC<{ data: SKData; n: number }> = ({ data, n }) => {
  const t = useCountdown(data.waktuUtama);
  const cells: [number, string][] = [
    [t.hari, 'Hari'],
    [t.jam, 'Jam'],
    [t.menit, 'Menit'],
    [t.detik, 'Detik'],
  ];
  return (
    <section data-chapter="countdown" className="md-section md-countdown">
      <ChapterTitle n={n} title={t.selesai ? 'Hari Ini Tiba' : 'Menghitung Hari'} />
      <div className="md-timer" role="timer" aria-live="off">
        {cells.map(([v, l]) => (
          <div key={l} className="md-timer-cell">
            <span className="md-timer-num">{String(v).padStart(2, '0')}</span>
            <span className="md-timer-label">{l}</span>
          </div>
        ))}
      </div>
      <CalendarCard data={data} />
    </section>
  );
};

const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const HARI_PENDEK = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

/** Lembar kalender bulan acara: tanggalnya dilingkari tangan, plus tombol simpan ke kalender. */
const CalendarCard: React.FC<{ data: SKData }> = ({ data }) => {
  const ev = data.acara[0];
  // ambil tanggal apa adanya dari teks (tanpa geser zona waktu)
  const iso = ev?.tanggal || data.waktuUtama.slice(0, 10);
  const [y, m, d] = iso.split('-').map(Number);
  const lead = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7; // Senin = 0
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const cells: (number | null)[] = [...Array(lead).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);

  const jam = (s?: string) => {
    const [h, mm] = (s || '').split(/[.:]/).map(Number);
    return Number.isFinite(h) ? h + (mm || 0) / 60 : NaN;
  };
  const durasi = jam(ev?.jamSelesai) - jam(ev?.jamMulai);
  const calUrl = googleCalendarUrl(
    `Pernikahan ${data.wanita.namaPanggilan} & ${data.pria.namaPanggilan}`,
    data.waktuUtama,
    durasi > 0 ? durasi : 3,
    ev ? `${ev.lokasi}, ${ev.alamat}` : '',
    `${ev?.nama || 'Acara'} · ${ev?.jamMulai || ''} ${data.zonaWaktu}`,
  );

  return (
    <div className="md-card md-cal">
      <span className="md-tape" aria-hidden="true" />
      <div className="md-cal-head">
        <p className="md-cal-month">
          {BULAN[m - 1]} <span>{y}</span>
        </p>
        <p className="md-cal-note" aria-hidden="true">
          hari kita!
        </p>
      </div>
      <div className="md-cal-grid" role="img" aria-label={`Kalender ${BULAN[m - 1]} ${y}, tanggal ${d} dilingkari`}>
        {HARI_PENDEK.map((h, i) => (
          <span key={h} className={`md-cal-dow ${i === 6 ? 'is-sun' : ''}`}>
            {h}
          </span>
        ))}
        {cells.map((c, i) => (
          <span key={i} className={`md-cal-day ${c === d ? 'is-day' : ''} ${i % 7 === 6 ? 'is-sun' : ''}`}>
            {c ?? ''}
            {c === d && (
              <svg viewBox="0 0 48 44" className="md-cal-ring" aria-hidden="true">
                <path d="M26 5 C40 4 46 16 43 26 C40 37 26 41 16 38 C6 35 2 24 6 15 C10 7 20 4 30 6" />
              </svg>
            )}
          </span>
        ))}
      </div>
      <div className="md-cal-foot">
        <p className="md-cal-when">
          {ev?.jamMulai ? `Pukul ${ev.jamMulai} ${data.zonaWaktu}` : tanggalPanjang(iso)}
          {ev?.lokasi && <span> · {ev.lokasi}</span>}
        </p>
        <a className="md-btn md-btn-small" href={calUrl} target="_blank" rel="noreferrer">
          Simpan ke Kalender
        </a>
      </div>
    </div>
  );
};

const Gallery: React.FC<{ data: SKData; start: number; count: number; n: number; cont?: boolean }> = ({ data, start, count, n, cont }) => {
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
    <section data-chapter="gallery" className="md-section">
      <ChapterTitle n={n} title="Album Kenangan" cont={cont} />
      <div className="md-gallery">
        {data.galeri.slice(start, start + count).map((g, k) => {
          const i = start + k;
          return (
            <button key={i} type="button" className="md-photo" onClick={() => setOpen(i)} aria-label={`Buka foto ${i + 1}`}>
              <img src={g.url} alt={g.caption || `Foto ${i + 1}`} loading="lazy" />
            </button>
          );
        })}
      </div>
      {open !== null && (
        <div className="md-lightbox" role="dialog" aria-modal="true" aria-label="Foto album" onClick={() => setOpen(null)}>
          <img src={data.galeri[open].url} alt={data.galeri[open].caption || `Foto ${open + 1}`} onClick={(e) => e.stopPropagation()} />
          <div className="md-lightbox-bar" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="md-btn md-btn-small md-btn-soft" onClick={() => setOpen((open - 1 + len) % len)}>
              ← Sebelumnya
            </button>
            <span>
              {open + 1} / {len}
            </span>
            <button type="button" className="md-btn md-btn-small md-btn-soft" onClick={() => setOpen((open + 1) % len)}>
              Berikutnya →
            </button>
          </div>
          <button type="button" className="md-close" onClick={() => setOpen(null)} aria-label="Tutup">
            ✕
          </button>
        </div>
      )}
    </section>
  );
};

const Rsvp: React.FC<{
  guest: string;
  n: number;
  onSubmit: (v: { nama: string; hadir: Kehadiran; jumlah: number; pesan: string }) => Promise<void>;
}> = ({ guest, n, onSubmit }) => {
  const [nama, setNama] = usePrefilledGuestName(guest);
  const [hadir, setHadir] = useState<Kehadiran | null>(null);
  const [jumlah, setJumlah] = useState(1);
  const [pesan, setPesan] = useState('');
  const [err, setErr] = useState<{ nama?: string; hadir?: string }>({});
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'fail'>('idle');

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: typeof err = {};
    if (!nama.trim()) next.nama = 'Mohon isi nama kamu.';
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

  const opts: [Kehadiran, string][] = [
    ['hadir', 'Insya Allah hadir'],
    ['ragu', 'Masih ragu'],
    ['tidak', 'Berhalangan'],
  ];

  return (
    <section data-chapter="rsvp" className="md-section">
      <ChapterTitle n={n} title="Kehadiran" lead="Kabari kami, agar tempat untukmu sudah disiapkan." />
      {state === 'done' ? (
        <div className="md-postcard md-thanks" role="status">
          <p className="md-hand">Terima kasih, {nama.split(' ')[0]}!</p>
          <p className="md-body">Konfirmasimu sudah kami terima dan tercatat di buku tamu.</p>
        </div>
      ) : (
        <form className="md-postcard" onSubmit={send} noValidate>
          <span className="md-stamp" aria-hidden="true">
            <svg viewBox="0 0 40 40">
              <path d="M20 30 C8 22 8 12 15 11 C18 11 20 14 20 14 C20 14 22 11 25 11 C32 12 32 22 20 30Z" fill="#F2B9A0" />
            </svg>
          </span>
          <label className="md-field">
            <span className="md-label">Nama</span>
            <input value={nama} onChange={(e) => setNama(e.target.value)} placeholder="Nama kamu" autoComplete="name" aria-invalid={!!err.nama} />
            {err.nama && <span className="md-error">{err.nama}</span>}
          </label>
          <fieldset className="md-field">
            <legend className="md-label">Kehadiran</legend>
            <div className="md-choices">
              {opts.map(([v, label]) => (
                <button key={v} type="button" className={`md-choice ${hadir === v ? 'is-on' : ''}`} aria-pressed={hadir === v} onClick={() => setHadir(v)}>
                  {label}
                </button>
              ))}
            </div>
            {err.hadir && <span className="md-error">{err.hadir}</span>}
          </fieldset>
          {hadir === 'hadir' && (
            <div className="md-field">
              <span className="md-label" id="md-jumlah">
                Jumlah tamu
              </span>
              <div className="md-stepper" role="group" aria-labelledby="md-jumlah">
                <button type="button" onClick={() => setJumlah((v) => Math.max(1, v - 1))} aria-label="Kurangi">
                  −
                </button>
                <span>{jumlah}</span>
                <button type="button" onClick={() => setJumlah((v) => Math.min(10, v + 1))} aria-label="Tambah">
                  +
                </button>
              </div>
            </div>
          )}
          <label className="md-field">
            <span className="md-label">Ucapan &amp; doa</span>
            <textarea value={pesan} onChange={(e) => setPesan(e.target.value)} rows={3} placeholder="Tuliskan doa terbaikmu" />
          </label>
          {state === 'fail' && <p className="md-error">Gagal mengirim. Coba lagi sebentar lagi.</p>}
          <button type="submit" className="md-btn" disabled={state === 'sending'}>
            {state === 'sending' ? 'Mengirim…' : 'Kirim Konfirmasi'}
          </button>
        </form>
      )}
    </section>
  );
};

const STATUS: Record<Kehadiran, string> = { hadir: 'Hadir', ragu: 'Ragu', tidak: 'Berhalangan' };

const Wishes: React.FC<{ list: SKData['ucapanAwal']; total: number; n: number; cont?: boolean }> = ({ list, total, n, cont }) => {
  return (
    <section data-chapter="wishes" className="md-section">
      <ChapterTitle n={n} title="Buku Tamu" lead={total ? `${total} doa dan ucapan untuk kami.` : undefined} cont={cont} />
      {total === 0 ? (
        <p className="md-body md-center">Belum ada ucapan. Tuliskan yang pertama!</p>
      ) : (
        <ul className="md-notes">
          {list.map((w) => (
            <li key={w.id} className="md-note">
              <p className="md-note-name">
                {w.nama}
                {w.hadir && <span className={`md-tag md-tag-${w.hadir}`}>{STATUS[w.hadir]}</span>}
              </p>
              <p className="md-body">{w.pesan}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

const Gift: React.FC<{ accounts: SKData['hadiah']['rekening']; start: number; address?: string; n: number; cont?: boolean }> = ({ accounts, start, address, n, cont }) => {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = async (k: string, v: string) => {
    if (await salin(v)) {
      setCopied(k);
      window.setTimeout(() => setCopied((c) => (c === k ? null : c)), 1800);
    }
  };
  return (
    <section data-chapter="gift" className="md-section">
      <ChapterTitle n={n} title="Tanda Kasih" lead="Doa restumu sudah lebih dari cukup. Bila ingin berbagi tanda kasih:" cont={cont} />
      <div className="md-gifts">
        {accounts.map((r, i) => {
          const k = `r${start + i}`;
          return (
            <article key={k} className="md-card md-envelope">
              <p className="md-kicker">{r.penyedia}</p>
              <p className="md-account-no">{r.nomor}</p>
              <p className="md-body">a.n. {r.atasNama}</p>
              <button type="button" className="md-btn md-btn-small md-btn-soft" onClick={() => copy(k, r.nomor)}>
                {copied === k ? 'Tersalin ✓' : 'Salin Nomor'}
              </button>
            </article>
          );
        })}
        {address && (
          <article className="md-card md-envelope">
            <p className="md-kicker">Kirim Kado</p>
            <p className="md-body">{address}</p>
            <button type="button" className="md-btn md-btn-small md-btn-soft" onClick={() => copy('alamat', address)}>
              {copied === 'alamat' ? 'Tersalin ✓' : 'Salin Alamat'}
            </button>
          </article>
        )}
      </div>
    </section>
  );
};

const Closing: React.FC<{ data: SKData; onTop: () => void }> = ({ data, onTop }) => (
  <section data-chapter="closing" className="md-closing">
    <Diorama tone="dusk" className="md-closing-diorama" />
    <div className="md-closing-text">
      <p className="md-kicker">…dan kisah ini baru saja dimulai</p>
      <h2 className="md-h2">Terima Kasih</h2>
      <p className="md-body">{data.penutup}</p>
      <p className="md-hand md-signature">
        {data.wanita.namaPanggilan} &amp; {data.pria.namaPanggilan}
      </p>
      <button type="button" className="md-btn md-btn-small md-btn-soft" onClick={onTop}>
        Baca dari awal
      </button>
    </div>
  </section>
);

/* ------------------------------------------------------------------ */
/* Template utama: buku yang dibalik per halaman                       */
/* ------------------------------------------------------------------ */

/** Elemen yang boleh diklik tanpa ikut membalik halaman. */
const INTERACTIVE = 'a, button, input, textarea, select, label, [role="dialog"], .md-no-flip';

export const MeadowDioramaInvitation: React.FC<{
  data?: SKData;
  guest: string;
  autoPlayMusic?: boolean;
  embedded?: boolean;
  greeting?: (onDone: () => void) => React.ReactNode;
  /** Bab yang sedang terbuka, untuk panel samping halaman pratinjau. */
  onSection?: (id: SectionId) => void;
  /** Permintaan membuka bab tertentu dari panel samping. */
  sectionRequest?: { id: SectionId; nonce: number } | null;
}> = ({ data = sekarKencanaData, guest, autoPlayMusic = false, embedded = false, greeting: greetingProp, onSection, sectionRequest }) => {
  useGoogleFont('md-fonts', FONT_HREF);
  const reduced = useReducedMotion();
  const dataGreeting = useVoiceGreetingSlot({
    sambutan: data.sambutan,
    namaPasangan: `${data.wanita.namaPanggilan} & ${data.pria.namaPanggilan}`,
    foto: data.fotoSampul || data.wanita.foto,
    themeSlug: MEADOW_SLUG,
    guestName: guest,
  });
  const greeting = greetingProp ?? dataGreeting;
  const { audioRef, playing, play, toggleMusic, wishes, submit, show } = useStoryInvitation(data, 'meadow-diorama:ucapan');

  const [opened, setOpened] = useState(false);
  const [opening, setOpening] = useState(false);
  const [showGreeting, setShowGreeting] = useState(false);
  const [toc, setToc] = useState(false);
  const [page, setPage] = useState(0);
  /** selisih halaman pada lompatan terakhir, untuk jeda bertingkat saat lompat jauh */
  const [jumpFrom, setJumpFrom] = useState(0);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const swipe = useRef<{ x: number; y: number; t: number } | null>(null);

  const chapters: ChapterId[] = (['hero', 'couple', 'loveStory', 'events', 'countdown', 'gallery', 'rsvp', 'wishes', 'gift', 'closing'] as ChapterId[]).filter(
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
  const num = (s: ChapterId) => chapters.indexOf(s);

  // Halaman buku: satu bab satu halaman. Isi yang lebih panjang dari layar
  // digulir di dalam halamannya sendiri, jadi jumlah balikan tetap sedikit.
  type Page = { key: string; chapter: ChapterId | 'prologue'; label: string; node: React.ReactNode };
  const pages: Page[] = [
    { key: 'hero', chapter: 'hero', label: CHAPTER_LABEL.hero, node: <Hero data={data} /> },
    { key: 'prologue', chapter: 'prologue', label: 'Prolog', node: <Prologue data={data} /> },
  ];
  for (const c of chapters) {
    if (c === 'hero') continue;
    const n = num(c);
    const label = CHAPTER_LABEL[c];
    const add = (node: React.ReactNode) => pages.push({ key: c, chapter: c, label, node });
    if (c === 'couple') add(<Couple people={[data.wanita, data.pria]} n={n} title="Kedua Mempelai" />);
    else if (c === 'loveStory') add(<Story items={data.kisah} start={0} n={n} />);
    else if (c === 'events') add(<Events items={data.acara} zona={data.zonaWaktu} n={n} />);
    else if (c === 'countdown') add(<Countdown data={data} n={n} />);
    else if (c === 'gallery') add(<Gallery data={data} start={0} count={data.galeri.length} n={n} />);
    else if (c === 'rsvp') add(<Rsvp guest={guest} n={n} onSubmit={submit} />);
    else if (c === 'wishes') add(<Wishes list={wishes} total={wishes.length} n={n} />);
    else if (c === 'gift') add(<Gift accounts={data.hadiah.rekening} start={0} address={data.hadiah.alamatKado || undefined} n={n} />);
    else add(<Closing data={data} onTop={() => goTo(0)} />);
  }
  const total = pages.length;
  const last = total - 1;

  const goTo = useCallback(
    (i: number) => {
      setToc(false);
      setPage((cur) => {
        const next = Math.max(0, Math.min(total - 1, i));
        setJumpFrom(cur);
        return next;
      });
    },
    [total],
  );
  const step = useCallback(
    (d: number) =>
      setPage((cur) => {
        const n = Math.max(0, Math.min(total - 1, cur + d));
        setJumpFrom(cur);
        return n;
      }),
    [total],
  );
  const next = useCallback(() => step(1), [step]);
  const prev = useCallback(() => step(-1), [step]);

  // Laporkan bab yang terbuka; halaman judul & prolog = 'cover'.
  const currentChapter = pages[page]?.chapter;
  useEffect(() => {
    if (!opened || !currentChapter) return;
    onSection?.(currentChapter === 'hero' || currentChapter === 'prologue' ? 'cover' : currentChapter);
  }, [opened, currentChapter, onSection]);

  // Buka bab yang diminta dari luar (mis. daftar bab di panel samping).
  const reqNonce = sectionRequest?.nonce;
  useEffect(() => {
    if (!opened || !sectionRequest) return;
    const i = sectionRequest.id === 'cover' ? 0 : pages.findIndex((p) => p.chapter === sectionRequest.id);
    if (i >= 0) goTo(i);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reqNonce, opened]);

  const openBook = () => {
    if (autoPlayMusic && !greeting) play();
    setOpening(true);
    window.setTimeout(
      () => {
        if (greeting) setShowGreeting(true);
        else setOpened(true);
      },
      reduced ? 0 : 1100,
    );
  };

  // Panah kiri/kanan untuk membalik halaman (bukan saat mengetik).
  useEffect(() => {
    if (!opened) return;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target;
      if (t instanceof Element && t.closest('input, textarea, select, [contenteditable="true"]')) return;
      if (document.querySelector('.md-lightbox')) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') next();
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') prev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [opened, next, prev]);

  /** Klik halaman: sisi kiri = mundur, selebihnya = maju. */
  const onPageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest(INTERACTIVE)) return;
    if ((window.getSelection()?.toString() || '').length > 0) return;
    const r = e.currentTarget.getBoundingClientRect();
    if (e.clientX - r.left < r.width * 0.25) prev();
    else next();
  };

  const onPointerDown = (e: React.PointerEvent) => {
    swipe.current = { x: e.clientX, y: e.clientY, t: Date.now() };
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const s = swipe.current;
    swipe.current = null;
    if (!s) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4 && Date.now() - s.t < 700) {
      if (dx < 0) next();
      else prev();
    }
  };

  const jump = Math.abs(page - jumpFrom);

  return (
    <div ref={rootRef} className={`md-root ${embedded ? 'md-embedded' : 'md-full'} ${reduced ? 'md-reduced' : ''}`}>
      <audio ref={audioRef} src={data.musik.url} loop preload="none" />

      {opened && (
        <div className="md-desk">
          <div
            className="md-book-pages"
            onClick={onPageClick}
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
            aria-roledescription="buku"
            aria-label={`Halaman ${page + 1} dari ${total}: ${pages[page].label}`}
          >
            {pages.map((p, i) => {
              const turned = i < page;
              // lompat jauh lewat daftar isi: halaman di antaranya ikut terbalik bertingkat
              const order = page > jumpFrom ? i - jumpFrom : jumpFrom - 1 - i;
              const delay = jump > 1 && order >= 0 && order < jump ? order * 70 : 0;
              return (
                <section
                  key={p.key}
                  className={`md-leaf ${turned ? 'is-turned' : ''} ${i === page ? 'is-current' : ''}`}
                  style={{ zIndex: total - i, transitionDelay: `${delay}ms` }}
                  aria-hidden={i !== page}
                  inert={i !== page}
                >
                  <div className="md-face md-face-front">
                    <div className="md-page-body">{p.node}</div>
                    {i > 0 && i < last && <span className="md-folio">{i}</span>}
                    {i < last && <span className="md-dogear" aria-hidden="true" />}
                  </div>
                  <div className="md-face md-face-back" aria-hidden="true" />
                </section>
              );
            })}
          </div>
        </div>
      )}

      {opened && (
        <nav className="md-dock" aria-label="Navigasi buku">
          <button type="button" className="md-dock-btn" onClick={toggleMusic} aria-label={playing ? 'Matikan musik' : 'Putar musik'} aria-pressed={playing}>
            <svg viewBox="0 0 24 24" aria-hidden="true" className={playing ? 'md-spin' : ''}>
              <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.6" />
              <circle cx="12" cy="12" r="2.4" fill="currentColor" />
              {!playing && <path d="M5 5 L19 19" stroke="currentColor" strokeWidth="1.6" />}
            </svg>
          </button>
          <button type="button" className="md-dock-btn" onClick={prev} disabled={page === 0} aria-label="Halaman sebelumnya">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 5 L8 12 L15 19" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button type="button" className="md-dock-btn md-dock-toc" onClick={() => setToc(true)} aria-expanded={toc}>
            <span className="md-dock-label">{pages[page].label}</span>
            <span className="md-dock-count">
              {page + 1}/{total}
            </span>
          </button>
          <button type="button" className="md-dock-btn md-dock-next" onClick={next} disabled={page === last} aria-label="Halaman berikutnya">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 5 L16 12 L9 19" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </nav>
      )}

      {toc && (
        <div className="md-toc" role="dialog" aria-modal="true" aria-label="Daftar isi" onClick={() => setToc(false)}>
          <div className="md-toc-page" onClick={(e) => e.stopPropagation()}>
            <p className="md-toc-title">Daftar Isi</p>
            <ol>
              {pages.map((p, i) =>
                i > 0 && pages[i - 1].chapter === p.chapter ? null : (
                  <li key={p.key}>
                    <button
                      type="button"
                      className={`md-toc-item ${pages[page].chapter === p.chapter ? 'is-on' : ''}`}
                      onClick={() => goTo(i)}
                    >
                      <span>{p.label}</span>
                      <span className="md-toc-dots" aria-hidden="true" />
                      <span className="md-toc-n">{i + 1}</span>
                    </button>
                  </li>
                ),
              )}
            </ol>
            <button type="button" className="md-btn md-btn-small md-btn-soft" onClick={() => setToc(false)}>
              Tutup
            </button>
          </div>
        </div>
      )}

      {!opened && !showGreeting && <BookCover data={data} guest={guest} onOpen={openBook} opening={opening} />}

      {showGreeting &&
        greeting?.(() => {
          setShowGreeting(false);
          setOpened(true);
          if (autoPlayMusic) play();
        })}
    </div>
  );
};

export default MeadowDioramaInvitation;
