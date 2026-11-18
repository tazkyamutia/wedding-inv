import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CalendarDays, Camera, Check, ClipboardCheck, Gift, Heart, Mail, Music, ScrollText, Shirt, VolumeX, X } from 'lucide-react';
import './village.css';
import { SKData, SKSectionKey, SKWish, sekarKencanaData } from '../sekar-kencana/data';
import { STATIONS, StationDef, StationId } from './world';
import type { VillageControls } from './VillageScene';
import { OUTFITS } from './VillageScene';
import { AcaraPanel, GaleriPanel, KadoPanel, PelaminanPanel, RsvpPanel, SambutanPanel, UcapanPanel } from './Panels';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { dataLayer } from '../../lib/dataLayer';
import { useVoiceGreetingSlot } from '../../engine/useVoiceGreetingSlot';
import { DESA_BAHAGIA_SLUG } from '../../themes/desa-bahagia-3d/theme';
import { formatTanggalLengkap } from '../../lib/date';

const VillageCanvas = React.lazy(() => import('./VillageScene'));
const CharacterPreview = React.lazy(() => import('./VillageScene').then(m => ({ default: m.CharacterPreview })));

const WISH_KEY = 'desa-bahagia:ucapan';
const COACH_KEY = 'desa-bahagia:coach';
const AVATAR_KEY = 'desa-bahagia:karakter';

type Avatar = 'pria' | 'wanita';

/* ------------------------------------------------------------------ */
/* Pilih karakter                                                      */
/* ------------------------------------------------------------------ */
const CHARACTERS: { id: Avatar; label: string; note: string }[] = [
  { id: 'pria', label: 'Laki-laki', note: 'Kemeja biru' },
  { id: 'wanita', label: 'Perempuan', note: 'Kebaya merah muda' },
];

const CharacterSelect: React.FC<{
  initial: Avatar;
  reducedMotion: boolean;
  /** Teks tombol konfirmasi: "Mulai Jelajah" saat pertama, "Pakai Karakter" saat diganti dari HUD. */
  confirmLabel: string;
  onPick: (a: Avatar) => void;
  onClose?: () => void;
}> = ({ initial, reducedMotion, confirmLabel, onPick, onClose }) => {
  const [sel, setSel] = useState<Avatar>(initial);
  const refs = useRef<Record<Avatar, HTMLButtonElement | null>>({ pria: null, wanita: null });
  useEffect(() => {
    refs.current[initial]?.focus();
  }, [initial]);
  const onKey = (e: React.KeyboardEvent) => {
    const k = e.key;
    if (k === 'ArrowRight' || k === 'ArrowLeft' || k === 'ArrowUp' || k === 'ArrowDown') {
      e.preventDefault();
      e.stopPropagation();
      const next: Avatar = sel === 'pria' ? 'wanita' : 'pria';
      setSel(next);
      refs.current[next]?.focus();
    } else if (k === 'Escape' && onClose) {
      e.stopPropagation();
      onClose();
    }
  };
  return (
    <motion.section
      className="dbv-select"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dbv-select-title"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.35 } }}
      onKeyDown={onKey}
    >
      <motion.div
        className="dbv-select-board"
        initial={{ y: 28, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="dbv-select-sign">
          <h2 id="dbv-select-title">Pilih Karakter</h2>
        </div>
        <div className="dbv-select-cards" role="radiogroup" aria-labelledby="dbv-select-title">
          {CHARACTERS.map(c => (
            <button
              key={c.id}
              ref={el => {
                refs.current[c.id] = el;
              }}
              type="button"
              role="radio"
              aria-checked={sel === c.id}
              tabIndex={sel === c.id ? 0 : -1}
              className={`dbv-select-card ${sel === c.id ? 'is-on' : ''}`}
              onClick={() => setSel(c.id)}
              onDoubleClick={() => onPick(c.id)}
            >
              <span className="dbv-select-stage" aria-hidden="true">
                <Suspense fallback={null}>
                  <CharacterPreview outfit={OUTFITS[c.id]} selected={sel === c.id} reducedMotion={reducedMotion} />
                </Suspense>
              </span>
              <span className="dbv-select-name">{c.label}</span>
              <span className="dbv-select-note">{c.note}</span>
              <span className="dbv-select-check" aria-hidden="true">
                <Check size={16} strokeWidth={3} />
              </span>
            </button>
          ))}
        </div>
        <button type="button" className="dbv-btn dbv-btn-lg dbv-select-go" onClick={() => onPick(sel)}>
          {confirmLabel}
        </button>
        {onClose && (
          <button type="button" className="dbv-close dbv-select-close" onClick={onClose} aria-label="Tutup">
            <X size={18} />
          </button>
        )}
      </motion.div>
    </motion.section>
  );
};

const ICONS: Record<StationId, React.ComponentType<{ size?: number }>> = {
  sambutan: ScrollText,
  pelaminan: Heart,
  acara: CalendarDays,
  galeri: Camera,
  rsvp: ClipboardCheck,
  ucapan: Mail,
  kado: Gift,
};

const TITLES: Record<StationId, string> = {
  sambutan: 'Selamat Datang',
  pelaminan: 'Kedua Mempelai',
  acara: 'Waktu & Tempat',
  galeri: 'Kisah & Galeri',
  rsvp: 'Konfirmasi Kehadiran',
  ucapan: 'Kotak Ucapan',
  kado: 'Kado Digital',
};

function loadLocalWishes(seed: SKWish[]): SKWish[] {
  try {
    const raw = localStorage.getItem(WISH_KEY);
    const saved: SKWish[] = raw ? JSON.parse(raw) : [];
    return [...saved, ...seed];
  } catch {
    return seed;
  }
}

/* ------------------------------------------------------------------ */
/* Joystick sentuh                                                     */
/* ------------------------------------------------------------------ */
const Joystick: React.FC<{ onMove: (x: number, y: number) => void }> = ({ onMove }) => {
  const base = useRef<HTMLDivElement>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const pid = useRef<number | null>(null);
  const R = 42;

  const update = (e: React.PointerEvent) => {
    const el = base.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    let dx = e.clientX - (r.left + r.width / 2);
    let dy = e.clientY - (r.top + r.height / 2);
    const d = Math.hypot(dx, dy);
    if (d > R) {
      dx = (dx / d) * R;
      dy = (dy / d) * R;
    }
    setKnob({ x: dx, y: dy });
    onMove(dx / R, -dy / R);
  };
  const end = () => {
    pid.current = null;
    setKnob({ x: 0, y: 0 });
    onMove(0, 0);
  };

  return (
    <div
      ref={base}
      className="dbv-stick"
      onPointerDown={e => {
        pid.current = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);
        update(e);
      }}
      onPointerMove={e => pid.current === e.pointerId && update(e)}
      onPointerUp={end}
      onPointerCancel={end}
      role="application"
      aria-label="Joystick untuk menggerakkan karakter"
    >
      <div className="dbv-stick-knob" style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }} />
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Template                                                            */
/* ------------------------------------------------------------------ */
export const DesaBahagiaInvitation: React.FC<{
  data?: SKData;
  guest: string;
  autoPlayMusic?: boolean;
  /** Layar sambutan suara pengantin, tampil setelah tombol buka ditekan (opsional). */
  greeting?: (onDone: () => void) => React.ReactNode;
}> = ({ data = sekarKencanaData, guest, autoPlayMusic = false, greeting: greetingProp }) => {
  const reducedMotion = useReducedMotion();
  // Sambutan ikut data undangan, jadi juga tampil di pratinjau (iframe).
  const dataGreeting = useVoiceGreetingSlot({
    sambutan: data.sambutan,
    namaPasangan: `${data.wanita.namaPanggilan} & ${data.pria.namaPanggilan}`,
    foto: data.fotoSampul || data.wanita.foto,
    themeSlug: DESA_BAHAGIA_SLUG,
    guestName: guest,
  });
  const greeting = greetingProp ?? dataGreeting;
  const [opened, setOpened] = useState(false);
  const [showGreeting, setShowGreeting] = useState(false);
  const greetingDoneRef = useRef(false);
  const [panel, setPanel] = useState<StationId | null>(null);
  const [near, setNear] = useState<StationId | null>(null);
  // Karakter terakhir yang dipilih tamu diingat di perangkat ini.
  const [avatar, setAvatar] = useState<Avatar>(() => {
    try {
      return localStorage.getItem(AVATAR_KEY) === 'wanita' ? 'wanita' : 'pria';
    } catch {
      return 'pria';
    }
  });
  /** Layar pilih karakter: 'start' sebelum masuk desa, 'change' dari tombol baju di HUD. */
  const [choosing, setChoosing] = useState<'start' | 'change' | null>(null);
  const pickedRef = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [coach, setCoach] = useState(false);
  const [visited, setVisited] = useState<Set<StationId>>(() => new Set());
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const controls = useRef<VillageControls>({ input: { x: 0, y: 0 }, target: null });
  const keys = useRef(new Set<string>());
  const invitationId = data.invitationId;
  const [wishes, setWishes] = useState<SKWish[]>(() => (invitationId ? [] : loadLocalWishes(data.ucapanAwal)));

  const hidden = useMemo(() => new Set<SKSectionKey>(data.sembunyikan ?? []), [data.sembunyikan]);
  const show = useCallback((k: SKSectionKey) => !hidden.has(k), [hidden]);

  const stations: StationDef[] = useMemo(
    () =>
      STATIONS.filter(s => {
        if (s.sections.length && !s.sections.some(show)) return false;
        if (s.id === 'acara' && !show('countdown') && data.acara.length === 0) return false;
        if (s.id === 'galeri' && (show('gallery') ? data.galeri.length : 0) + (show('loveStory') ? data.kisah.length : 0) === 0) return false;
        if (s.id === 'kado' && data.hadiah.rekening.length === 0 && !data.hadiah.alamatKado) return false;
        return true;
      }),
    [show, data]
  );

  // Ucapan nyata dari dataLayer bila undangan terhubung.
  useEffect(() => {
    if (!invitationId) return;
    let alive = true;
    dataLayer.listWishes(invitationId, false).then(list => {
      if (alive) setWishes(list.map(w => ({ id: w.id, nama: w.nama, pesan: w.isi, waktu: w.waktu })));
    });
    return () => {
      alive = false;
    };
  }, [invitationId]);

  /* ---------- musik ---------- */
  const play = useCallback(() => {
    const a = audioRef.current;
    if (!a) return;
    if (a.currentTime < 1 && data.musik.mulaiDetik) a.currentTime = data.musik.mulaiDetik;
    a.volume = 0.6;
    a.play()
      .then(() => setPlaying(true))
      .catch(() => setPlaying(false));
  }, [data.musik.mulaiDetik]);
  const toggleMusic = () => {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) play();
    else {
      a.pause();
      setPlaying(false);
    }
  };

  const open = () => {
    if (!pickedRef.current) {
      setChoosing('start');
      return;
    }
    if (greeting && !greetingDoneRef.current) {
      setShowGreeting(true);
      return;
    }
    setShowGreeting(false);
    setOpened(true);
    if (autoPlayMusic) play();
    let seen = false;
    try {
      seen = localStorage.getItem(COACH_KEY) === '1';
    } catch {
      /* abaikan */
    }
    if (!seen) setCoach(true);
  };
  const pickAvatar = (a: Avatar) => {
    setAvatar(a);
    try {
      localStorage.setItem(AVATAR_KEY, a);
    } catch {
      /* abaikan */
    }
    const first = choosing === 'start';
    setChoosing(null);
    if (first) {
      pickedRef.current = true;
      open();
    }
  };

  const dismissCoach = useCallback(() => {
    setCoach(false);
    try {
      localStorage.setItem(COACH_KEY, '1');
    } catch {
      /* abaikan */
    }
  }, []);

  useEffect(() => {
    if (!coach) return;
    const id = window.setTimeout(dismissCoach, 7000);
    return () => window.clearTimeout(id);
  }, [coach, dismissCoach]);

  /* ---------- navigasi ---------- */
  const openPanel = useCallback(
    (id: StationId) => {
      setPanel(id);
      setVisited(v => new Set(v).add(id));
      controls.current.input = { x: 0, y: 0 };
      keys.current.clear();
      if (coach) dismissCoach();
    },
    [coach, dismissCoach]
  );

  const goTo = useCallback((id: StationId) => {
    const s = STATIONS.find(x => x.id === id);
    if (!s) return;
    setPanel(null);
    controls.current.target = { x: s.pad[0], z: s.pad[1], station: id };
  }, []);

  // keyboard: WASD / panah untuk jalan, E / Enter / Spasi untuk membuka
  useEffect(() => {
    if (!opened) return;
    const MAP: Record<string, [number, number]> = {
      arrowup: [0, 1],
      w: [0, 1],
      arrowdown: [0, -1],
      s: [0, -1],
      arrowleft: [-1, 0],
      a: [-1, 0],
      arrowright: [1, 0],
      d: [1, 0],
    };
    const sync = () => {
      let x = 0;
      let y = 0;
      keys.current.forEach(k => {
        x += MAP[k][0];
        y += MAP[k][1];
      });
      const m = Math.hypot(x, y) || 1;
      controls.current.input = { x: x / m, y: y / m };
    };
    const typing = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      return !!t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT');
    };
    const down = (e: KeyboardEvent) => {
      if (typing(e)) return;
      const k = e.key.toLowerCase();
      if (k === 'escape') {
        setPanel(null);
        return;
      }
      if (panel || choosing) return;
      if (MAP[k]) {
        e.preventDefault();
        keys.current.add(k);
        sync();
        if (coach) dismissCoach();
      } else if ((k === 'e' || k === 'enter' || k === ' ') && near) {
        e.preventDefault();
        openPanel(near);
      }
    };
    const up = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (keys.current.delete(k)) sync();
    };
    const blur = () => {
      keys.current.clear();
      sync();
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', blur);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', blur);
    };
  }, [opened, panel, choosing, near, coach, dismissCoach, openPanel]);

  /* ---------- ucapan & RSVP ---------- */
  const saveLocal = (w: SKWish) => {
    try {
      const raw = localStorage.getItem(WISH_KEY);
      const saved: SKWish[] = raw ? JSON.parse(raw) : [];
      localStorage.setItem(WISH_KEY, JSON.stringify([w, ...saved].slice(0, 50)));
    } catch {
      /* penyimpanan lokal tidak tersedia */
    }
  };
  const addRsvp = (w: SKWish, jumlah: number) => {
    if (w.pesan) setWishes(list => [w, ...list]);
    if (invitationId) {
      void dataLayer.submitRsvp({ invitationId, nama: w.nama, hadir: w.hadir ?? 'ragu', jumlah, catatan: w.pesan });
      if (w.pesan) void dataLayer.submitWish({ invitationId, nama: w.nama, isi: w.pesan });
    } else if (w.pesan) saveLocal(w);
  };
  const addWish = (w: SKWish) => {
    setWishes(list => [w, ...list]);
    if (invitationId) void dataLayer.submitWish({ invitationId, nama: w.nama, isi: w.pesan });
    else saveLocal(w);
  };

  const firstDate = data.acara[0]?.tanggal || data.waktuUtama.slice(0, 10);
  const [dd, mm, yy] = (() => {
    const d = new Date(firstDate);
    return Number.isNaN(d.getTime())
      ? ['', '', '']
      : [String(d.getDate()).padStart(2, '0'), String(d.getMonth() + 1).padStart(2, '0'), String(d.getFullYear()).slice(2)];
  })();

  const nearStation = near ? STATIONS.find(s => s.id === near) : null;

  return (
    <div className="dbv-root">
      <audio ref={audioRef} src={data.musik.url} loop preload="none" />

      <div className="dbv-canvas" aria-hidden={!opened}>
        <Suspense fallback={<div className="dbv-loading">Membangun desa…</div>}>
          <VillageCanvas
            controls={controls}
            stations={stations}
            near={near}
            outfit={OUTFITS[avatar]}
            active={opened}
            reducedMotion={reducedMotion}
            onNear={setNear}
            onArrive={openPanel}
            onGoTo={goTo}
          />
        </Suspense>
      </div>

      {showGreeting &&
        greeting?.(() => {
          greetingDoneRef.current = true;
          open();
        })}

      {/* ---------------- Sampul ---------------- */}
      <AnimatePresence>
        {!opened && choosing !== 'start' && !showGreeting && (
          <motion.section
            key="cover"
            className="dbv-cover"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.6 } }}
            aria-label="Sampul undangan"
          >
            <motion.div
              className="dbv-cover-inner"
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            >
              <p className="dbv-cover-pre">The Wedding of</p>
              <h1 className="dbv-cover-names">
                <span>{data.wanita.namaPanggilan}</span>
                <span className="amp">&amp;</span>
                <span>{data.pria.namaPanggilan}</span>
              </h1>
              {dd && (
                <p className="dbv-cover-date">
                  {dd} <b>·</b> {mm} <b>·</b> {yy}
                </p>
              )}
              <div className="dbv-guest">
                <span className="dbv-guest-label">Kepada Yth.</span>
                <span className="dbv-guest-name">{guest}</span>
                <span className="dbv-guest-loc">di Tempat</span>
              </div>
              <button type="button" className="dbv-btn dbv-btn-lg" onClick={open}>
                Masuk ke Desa
              </button>
              <p className="dbv-cover-hint">Undangan interaktif — jelajahi desa kami ✨</p>
            </motion.div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* ---------------- Pilih karakter ---------------- */}
      <AnimatePresence>
        {choosing && (
          <CharacterSelect
            key="select"
            initial={avatar}
            reducedMotion={reducedMotion}
            confirmLabel={choosing === 'start' ? 'Mulai Jelajah' : 'Pakai Karakter'}
            onPick={pickAvatar}
            onClose={choosing === 'change' ? () => setChoosing(null) : undefined}
          />
        )}
      </AnimatePresence>

      {/* ---------------- HUD ---------------- */}
      {opened && (
        <>
          <header className="dbv-hud-top">
            <div className="dbv-hud-names">
              {data.wanita.namaPanggilan} &amp; {data.pria.namaPanggilan}
            </div>
            <div className="dbv-hud-hint">
              {firstDate ? formatTanggalLengkap(firstDate) : ''} · {visited.size}/{stations.length} tempat dikunjungi
            </div>
          </header>

          <div className="dbv-hud-right">
            <button
              type="button"
              className={`dbv-round ${playing ? 'is-on' : ''}`}
              onClick={toggleMusic}
              aria-label={playing ? 'Matikan musik' : 'Putar musik'}
              title={data.musik.judul}
            >
              {playing ? <Music size={20} /> : <VolumeX size={20} />}
            </button>
            <button
              type="button"
              className="dbv-round"
              onClick={() => {
                controls.current.input = { x: 0, y: 0 };
                keys.current.clear();
                setChoosing('change');
              }}
              aria-label="Ganti karakter"
              title="Ganti karakter"
            >
              <Shirt size={20} />
            </button>
          </div>

          {!panel && !choosing && (
            <Joystick
              onMove={(x, y) => {
                controls.current.input = { x, y };
                if (coach && Math.hypot(x, y) > 0.3) dismissCoach();
              }}
            />
          )}

          <AnimatePresence>
            {nearStation && !panel && (
              <motion.button
                key={nearStation.id}
                type="button"
                className="dbv-action"
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.6, opacity: 0 }}
                onClick={() => openPanel(nearStation.id)}
              >
                {React.createElement(ICONS[nearStation.id], { size: 22 })}
                <span>Buka {nearStation.label}</span>
              </motion.button>
            )}
          </AnimatePresence>

          <nav className="dbv-nav" aria-label="Pergi ke tempat">
            {stations.map(s => {
              const Icon = ICONS[s.id];
              return (
                <button
                  key={s.id}
                  type="button"
                  className={`${near === s.id ? 'is-near' : ''} ${visited.has(s.id) ? 'is-visited' : ''}`}
                  onClick={() => goTo(s.id)}
                  aria-label={`Pergi ke ${s.label}`}
                  title={s.label}
                >
                  <Icon size={18} />
                </button>
              );
            })}
          </nav>

          <AnimatePresence>
            {coach && (
              <motion.div
                className="dbv-coach"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                onClick={dismissCoach}
              >
                <b>Cara bermain</b>
                <span>Geser joystick atau tekan W A S D untuk berjalan. Ketuk tanah untuk berpindah, atau pilih ikon di bawah untuk langsung menuju tempat.</span>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}

      {/* ---------------- Panel ---------------- */}
      <AnimatePresence>
        {panel && (
          <motion.div
            key="scrim"
            className="dbv-scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPanel(null)}
          >
            <motion.div
              className="dbv-panel"
              role="dialog"
              aria-modal="true"
              aria-labelledby="dbv-panel-title"
              initial={{ y: 40, scale: 0.96, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ y: 30, opacity: 0 }}
              transition={{ type: 'spring', damping: 24, stiffness: 300 }}
              onClick={e => e.stopPropagation()}
            >
              <div className="dbv-panel-head">
                <span className="dbv-panel-icon">{React.createElement(ICONS[panel], { size: 18 })}</span>
                <h2 id="dbv-panel-title">{TITLES[panel]}</h2>
                <button type="button" className="dbv-close" onClick={() => setPanel(null)} aria-label="Tutup">
                  <X size={18} />
                </button>
              </div>
              <div className="dbv-panel-body">
                {panel === 'sambutan' && <SambutanPanel data={data} guest={guest} />}
                {panel === 'pelaminan' && <PelaminanPanel data={data} />}
                {panel === 'acara' && <AcaraPanel data={data} showCountdown={show('countdown')} showEvents={show('events')} />}
                {panel === 'galeri' && <GaleriPanel data={data} showStory={show('loveStory')} showGallery={show('gallery')} />}
                {panel === 'rsvp' && <RsvpPanel guest={guest} onSubmit={addRsvp} />}
                {panel === 'ucapan' && <UcapanPanel guest={guest} wishes={wishes} onSubmit={addWish} />}
                {panel === 'kado' && <KadoPanel data={data} />}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DesaBahagiaInvitation;
