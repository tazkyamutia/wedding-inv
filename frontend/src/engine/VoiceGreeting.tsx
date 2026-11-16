import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Pause, Play } from 'lucide-react';
import { InvitationConfig, SambutanSuara } from '../types';
import { ThemeDefinition } from '../themes/types';
import { resolveMediaUrl } from '../lib/api';
import { SafeImage } from '../components/ui';

export interface VoiceGreetingProps {
  sambutan: SambutanSuara;
  /** "Wanita & Pria" */
  namaPasangan: string;
  foto?: string;
  theme: ThemeDefinition;
  accentColor: string;
  inkAccent?: string;
  guestName: string;
  reducedMotion: boolean;
  /** Dipanggil saat sambutan selesai atau tamu memilih lanjut. */
  onDone: () => void;
  /** Tampil di dalam bingkai pratinjau (absolute) alih-alih layar penuh (fixed). */
  contained?: boolean;
  /** Lanjut otomatis setelah sambutan selesai (halaman tamu). Matikan untuk pratinjau. */
  autoContinue?: boolean;
  /** Label tombol penutup, mis. "Selesai" di pratinjau template. */
  doneLabel?: string;
}

/** Ambil properti layar sambutan dari konfigurasi undangan engine. */
export function greetingPropsFromConfig(config: InvitationConfig) {
  return {
    namaPasangan: `${config.mempelai.wanita.namaPanggilan} & ${config.mempelai.pria.namaPanggilan}`,
    foto: config.fotoSampul || config.mempelai.wanita.foto || config.galeri[0]?.url,
  };
}

/** Sambutan bisa ditampilkan bila ada rekaman, atau (untuk contoh) ada subtitle untuk dibacakan. */
export const hasPlayableGreeting = (s?: SambutanSuara): s is SambutanSuara =>
  Boolean(s?.aktif && (s.audioUrl || s.subtitle?.some((l) => l.teks.trim())));

const fmt = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(Math.max(0, sec) % 60)).padStart(2, '0')}`;
const RING_R = 88;
const RING_C = 2 * Math.PI * RING_R;
/** Perkiraan durasi baca satu baris (detik) untuk mode bacakan otomatis. */
const lineSeconds = (teks: string) => Math.max(2.2, teks.length / 13);

/** Suara bahasa Indonesia terbaik yang tersedia di peramban (utamakan suara "Natural"/online). */
function pickIndonesianVoice(): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis?.getVoices() ?? [];
  const id = voices.filter((v) => v.lang.toLowerCase().replace('_', '-').startsWith('id'));
  return id.find((v) => /natural|online/i.test(v.name)) || id.find((v) => /google/i.test(v.name)) || id[0] || null;
}

/**
 * Layar sambutan suara pengantin: tampil sesaat setelah sampul dibuka,
 * sebelum isi undangan. Lanjut otomatis saat sambutan selesai.
 *
 * Dengan `audioUrl` rekaman pengantin yang diputar. Tanpa rekaman (hanya untuk
 * contoh di pratinjau template), subtitle dibacakan oleh suara peramban.
 */
export const VoiceGreeting: React.FC<VoiceGreetingProps> = ({
  sambutan,
  namaPasangan,
  foto,
  theme,
  accentColor,
  inkAccent,
  guestName,
  reducedMotion,
  onDone,
  contained = false,
  autoContinue = true,
  doneLabel,
}) => {
  const src = resolveMediaUrl(sambutan.audioUrl);
  const subtitles = (sambutan.subtitle || []).filter((s) => s.teks.trim()).sort((a, b) => a.mulai - b.mulai);
  const isTts = !src && subtitles.length > 0;

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const doneRef = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(
    sambutan.durasi || (isTts ? subtitles.reduce((t, l) => t + lineSeconds(l.teks), 0) : 0)
  );
  const [finished, setFinished] = useState(false);

  // --- mode bacakan otomatis -------------------------------------------
  const [ttsIndex, setTtsIndex] = useState(-1);
  const ttsIndexRef = useRef(-1);
  const ttsTokenRef = useRef(0); // naik setiap dibatalkan, supaya callback lama diabaikan
  const ttsTimerRef = useRef<number | null>(null);

  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    audioRef.current?.pause();
    stopTts();
    onDone();
  };

  function stopTts() {
    ttsTokenRef.current += 1;
    if (ttsTimerRef.current) window.clearTimeout(ttsTimerRef.current);
    window.speechSynthesis?.cancel();
  }

  function speakFrom(i: number) {
    stopTts();
    const token = ttsTokenRef.current;
    if (i >= subtitles.length) {
      setPlaying(false);
      setFinished(true);
      return;
    }
    ttsIndexRef.current = i;
    setTtsIndex(i);
    setPlaying(true);
    const next = () => token === ttsTokenRef.current && speakFrom(i + 1);
    const voice = pickIndonesianVoice();
    if (!voice || !window.speechSynthesis) {
      // Tanpa suara bahasa Indonesia: subtitle tetap berjalan sesuai perkiraan waktu.
      ttsTimerRef.current = window.setTimeout(next, lineSeconds(subtitles[i].teks) * 1000);
      return;
    }
    const u = new SpeechSynthesisUtterance(subtitles[i].teks);
    u.voice = voice;
    u.lang = voice.lang;
    u.rate = 0.95;
    u.onend = next;
    u.onerror = next;
    window.speechSynthesis.speak(u);
  }

  // Tombol "Buka Undangan" adalah gestur pengguna, jadi biasanya suara boleh langsung diputar.
  useEffect(() => {
    if (!isTts) {
      void audioRef.current?.play().catch(() => setPlaying(false));
      return;
    }
    // Daftar suara peramban dimuat asinkron; tunggu sebentar bila belum siap.
    const synth = window.speechSynthesis;
    let started = false;
    const start = () => {
      if (started) return;
      started = true;
      speakFrom(0);
    };
    if (!synth || synth.getVoices().length) start();
    else {
      synth.addEventListener?.('voiceschanged', start, { once: true });
      window.setTimeout(start, 900);
    }
    return () => stopTts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Jam berjalan untuk mode bacakan otomatis (progres & subtitle).
  useEffect(() => {
    if (!isTts || !playing) return;
    const id = window.setInterval(() => setCurrent((c) => Math.min(duration, c + 0.25)), 250);
    return () => window.clearInterval(id);
  }, [isTts, playing, duration]);

  // Setelah selesai, beri jeda singkat lalu lanjut ke undangan.
  useEffect(() => {
    if (!finished) return;
    if (isTts) setCurrent(duration);
    if (!autoContinue) return;
    const t = window.setTimeout(finish, 1500);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished]);

  const toggle = () => {
    if (isTts) {
      if (playing) {
        stopTts();
        setPlaying(false);
      } else {
        setFinished(false);
        const from = finished ? 0 : Math.max(0, ttsIndexRef.current);
        if (finished) setCurrent(0);
        speakFrom(from);
      }
      return;
    }
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) {
      setFinished(false);
      void a.play().catch(() => setPlaying(false));
    } else a.pause();
  };

  const progress = duration > 0 ? Math.min(1, current / duration) : 0;

  let activeIndex = -1;
  if (isTts) activeIndex = ttsIndex;
  else
    subtitles.forEach((s, i) => {
      if (current + 0.05 >= s.mulai) activeIndex = i;
    });
  const activeLine = activeIndex >= 0 ? subtitles[activeIndex]?.teks.trim() : '';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Sambutan suara dari ${namaPasangan}`}
      style={{ backgroundColor: theme.colors.background, color: theme.colors.text, fontFamily: theme.fonts.body }}
      className={`${contained ? 'absolute' : 'fixed'} inset-0 z-[200] flex flex-col items-center justify-center px-6 py-10 text-center overflow-y-auto ${
        reducedMotion ? '' : 'animate-in fade-in duration-500'
      }`}
    >
      {src && (
        <audio
          ref={audioRef}
          src={src}
          preload="auto"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onTimeUpdate={(e) => setCurrent(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => {
            const d = e.currentTarget.duration;
            if (Number.isFinite(d) && d > 0) setDuration(d);
          }}
          onEnded={() => {
            setPlaying(false);
            setFinished(true);
          }}
          onError={finish}
        />
      )}

      <p style={{ color: theme.colors.textMuted }} className="text-sm max-w-xs">
        Pesan suara untuk <span style={{ color: theme.colors.text }} className="font-semibold">{guestName}</span>
      </p>

      {/* Foto pasangan dengan cincin progres pemutaran */}
      <div className={`relative mt-8 ${contained ? 'w-40 h-40' : 'w-48 h-48 sm:w-52 sm:h-52'}`}>
        <svg viewBox="0 0 200 200" className="absolute inset-0 w-full h-full -rotate-90" aria-hidden="true">
          <circle cx="100" cy="100" r={RING_R} fill="none" stroke={theme.colors.border} strokeWidth="3" />
          <circle
            cx="100"
            cy="100"
            r={RING_R}
            fill="none"
            stroke={accentColor}
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray={RING_C}
            strokeDashoffset={RING_C * (1 - progress)}
            style={{ transition: reducedMotion ? undefined : 'stroke-dashoffset 0.25s linear' }}
          />
        </svg>
        <div className="absolute inset-[14px] rounded-full overflow-hidden" style={{ boxShadow: theme.shadow.card }}>
          <SafeImage
            src={foto}
            alt={namaPasangan}
            fallbackColors={[theme.colors.surface, accentColor, theme.colors.background]}
            className="w-full h-full object-cover"
          />
        </div>
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? 'Jeda sambutan' : 'Putar sambutan'}
          style={{ backgroundColor: accentColor, color: theme.colors.accentContrast, boxShadow: theme.shadow.floating }}
          className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-14 h-14 rounded-full flex items-center justify-center cursor-pointer hover:scale-105 active:scale-95 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
        >
          {!playing && !reducedMotion && (
            <span className="absolute inset-0 rounded-full animate-ping opacity-25" style={{ backgroundColor: accentColor }} />
          )}
          {playing ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
        </button>
      </div>

      <h1
        style={{ fontFamily: theme.fonts.script || theme.fonts.heading, color: inkAccent || accentColor }}
        className={`mt-8 leading-tight ${contained ? 'text-3xl' : 'text-4xl sm:text-5xl'}`}
      >
        {namaPasangan}
      </h1>
      <p style={{ color: theme.colors.textMuted }} className="mt-2 text-xs tabular-nums">
        {fmt(current)} / {fmt(duration)}
      </p>

      {subtitles.length > 0 ? (
        // Subtitle bergantian mengikuti suara; ruangnya tetap supaya tata letak tidak melompat.
        <div className="mt-6 min-h-[5.5rem] max-w-md flex items-center justify-center" aria-live="polite">
          {activeLine && (
            <p
              key={activeIndex}
              style={{ color: theme.colors.text, fontFamily: theme.fonts.heading }}
              className={`${contained ? 'text-base' : 'text-lg sm:text-xl'} leading-snug ${
                reducedMotion ? '' : 'animate-in fade-in slide-in-from-bottom-1 duration-500'
              }`}
            >
              {activeLine}
            </p>
          )}
        </div>
      ) : (
        sambutan.teks?.trim() && (
          <p style={{ color: theme.colors.text }} className="mt-5 max-w-sm text-sm leading-relaxed whitespace-pre-line">
            {sambutan.teks.trim()}
          </p>
        )
      )}

      <button
        type="button"
        onClick={finish}
        style={{ borderColor: theme.colors.border, color: theme.colors.text, backgroundColor: theme.colors.surface }}
        className="mt-8 inline-flex items-center gap-2 px-5 py-2.5 rounded-full border text-sm font-medium cursor-pointer hover:opacity-90 transition-opacity"
      >
        {doneLabel || (finished ? 'Membuka undangan…' : 'Lanjut ke undangan')}
        {!doneLabel && <ArrowRight className="w-4 h-4" />}
      </button>

      {isTts && (
        <p style={{ color: theme.colors.textMuted }} className="mt-4 text-[10px] opacity-80">
          Contoh sambutan — dibacakan otomatis. Di undangan Anda, yang terdengar adalah suara rekaman pengantin.
        </p>
      )}
    </div>
  );
};
