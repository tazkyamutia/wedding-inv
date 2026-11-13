import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Pause, Play } from 'lucide-react';
import { InvitationConfig } from '../types';
import { ThemeDefinition } from '../themes/types';
import { resolveMediaUrl } from '../lib/api';
import { SafeImage } from '../components/ui';

export interface VoiceGreetingProps {
  config: InvitationConfig;
  theme: ThemeDefinition;
  accentColor: string;
  inkAccent: string;
  guestName: string;
  reducedMotion: boolean;
  /** Dipanggil saat sambutan selesai atau tamu memilih lanjut. */
  onDone: () => void;
}

const fmt = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
const RING_R = 88;
const RING_C = 2 * Math.PI * RING_R;

/**
 * Layar sambutan suara pengantin: tampil sesaat setelah sampul dibuka,
 * sebelum isi undangan. Lanjut otomatis saat rekaman selesai.
 */
export const VoiceGreeting: React.FC<VoiceGreetingProps> = ({
  config,
  theme,
  accentColor,
  inkAccent,
  guestName,
  reducedMotion,
  onDone,
}) => {
  const sambutan = config.sambutan!;
  const src = resolveMediaUrl(sambutan.audioUrl);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const doneRef = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(sambutan.durasi || 0);
  const [finished, setFinished] = useState(false);

  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    audioRef.current?.pause();
    onDone();
  };

  // Tombol "Buka Undangan" adalah gestur pengguna, jadi biasanya suara boleh langsung diputar.
  useEffect(() => {
    void audioRef.current?.play().catch(() => setPlaying(false));
  }, []);

  // Setelah selesai, beri jeda singkat lalu lanjut ke undangan.
  useEffect(() => {
    if (!finished) return;
    const t = window.setTimeout(finish, 1500);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished]);

  const toggle = () => {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) {
      setFinished(false);
      void a.play().catch(() => setPlaying(false));
    } else a.pause();
  };

  const progress = duration > 0 ? Math.min(1, current / duration) : 0;
  const photo = config.fotoSampul || config.mempelai.wanita.foto || config.galeri[0]?.url;
  const couple = `${config.mempelai.wanita.namaPanggilan} & ${config.mempelai.pria.namaPanggilan}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Sambutan suara dari ${couple}`}
      style={{ backgroundColor: theme.colors.background, color: theme.colors.text, fontFamily: theme.fonts.body }}
      className={`fixed inset-0 z-[200] flex flex-col items-center justify-center px-6 py-10 text-center overflow-y-auto ${
        reducedMotion ? '' : 'animate-in fade-in duration-500'
      }`}
    >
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

      <p style={{ color: theme.colors.textMuted }} className="text-sm max-w-xs">
        Pesan suara untuk <span style={{ color: theme.colors.text }} className="font-semibold">{guestName}</span>
      </p>

      {/* Foto pasangan dengan cincin progres pemutaran */}
      <div className="relative mt-8 w-48 h-48 sm:w-52 sm:h-52">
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
            src={photo}
            alt={couple}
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

      <h1 style={{ fontFamily: theme.fonts.script || theme.fonts.heading, color: inkAccent }} className="mt-8 text-4xl sm:text-5xl leading-tight">
        {couple}
      </h1>
      <p style={{ color: theme.colors.textMuted }} className="mt-2 text-xs tabular-nums">
        {fmt(current)} / {fmt(duration)}
      </p>

      {sambutan.teks?.trim() && (
        <p style={{ color: theme.colors.text }} className="mt-5 max-w-sm text-sm leading-relaxed whitespace-pre-line">
          {sambutan.teks.trim()}
        </p>
      )}

      <button
        type="button"
        onClick={finish}
        style={{ borderColor: theme.colors.border, color: theme.colors.text, backgroundColor: theme.colors.surface }}
        className="mt-10 inline-flex items-center gap-2 px-5 py-2.5 rounded-full border text-sm font-medium cursor-pointer hover:opacity-90 transition-opacity"
      >
        {finished ? 'Membuka undangan…' : 'Lanjut ke undangan'}
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
};
