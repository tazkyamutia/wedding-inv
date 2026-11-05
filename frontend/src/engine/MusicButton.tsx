import React, { useEffect, useRef, useState } from 'react';
import { Disc3, Volume2, VolumeX } from 'lucide-react';
import { InvitationConfig } from '../types';
import { ThemeDefinition } from '../themes/types';
import { engineDictionaries } from './i18n';

export interface MusicButtonProps {
  config: InvitationConfig;
  theme: ThemeDefinition;
  opened: boolean;
  reducedMotion: boolean;
  embedded?: boolean;
  mode?: 'live' | 'preview';
}

export const MusicButton: React.FC<MusicButtonProps> = ({
  config,
  theme,
  opened,
  reducedMotion,
  embedded = false,
  mode = 'preview',
}) => {
  const {
    url,
    judul,
    penyanyi,
    mulaiOtomatis,
    volume = 70,
    loop = true,
    mulaiDariDetik = 0,
    posisiTombol = 'top-right',
  } = config.musik || {};

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const hasAutoPlayedRef = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [localVolume, setLocalVolume] = useState<number>(volume ?? 70);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);

  const dict = engineDictionaries[config.bahasa || 'id'];
  const accentColor = config.tampilan.warnaAksen || theme.colors.accent;

  // Sinkronkan volume dan loop ke audio element
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = Math.max(0, Math.min(1, localVolume / 100));
      audioRef.current.loop = loop ?? true;
    }
  }, [localVolume, loop]);

  // Hanya putar otomatis di halaman undangan publik ('live' & bukan embedded)
  // saat tamu menekan "Buka Undangan" dan opsi mulaiOtomatis aktif.
  useEffect(() => {
    if (embedded || mode === 'preview') return;
    if (!opened || !mulaiOtomatis || !url) return;
    if (hasAutoPlayedRef.current) return;

    const audio = audioRef.current;
    if (!audio) return;

    hasAutoPlayedRef.current = true;
    audio.volume = Math.max(0, Math.min(1, localVolume / 100));
    audio.loop = loop ?? true;

    if (mulaiDariDetik && mulaiDariDetik > 0 && audio.currentTime < mulaiDariDetik) {
      audio.currentTime = mulaiDariDetik;
    }

    audio
      .play()
      .then(() => setPlaying(true))
      .catch(() => {
        setPlaying(false);
      });
  }, [opened, mulaiOtomatis, url, embedded, mode, localVolume, loop, mulaiDariDetik]);

  // Hentikan musik otomatis saat pengguna berpindah tab/aplikasi atau keluar dari halaman
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && audioRef.current) {
        audioRef.current.pause();
        setPlaying(false);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  if (!url && !judul) return null;

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) {
      setPlaying((prev) => !prev);
      return;
    }
    if (playing) {
      audio.pause();
      setPlaying(false);
    } else {
      audio.volume = Math.max(0, Math.min(1, localVolume / 100));
      audio.loop = loop ?? true;
      if (mulaiDariDetik && mulaiDariDetik > 0 && audio.currentTime < mulaiDariDetik) {
        audio.currentTime = mulaiDariDetik;
      }
      audio
        .play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false));
    }
  };

  // Posisi tombol
  let positionClasses = embedded
    ? 'sticky top-2.5 ml-auto mr-2.5 -mb-9 w-fit pointer-events-auto'
    : 'sticky top-3.5 ml-auto mr-3.5 -mb-10 w-fit pointer-events-auto';

  if (embedded) {
    if (posisiTombol === 'top-left') {
      positionClasses = 'sticky top-2.5 mr-auto ml-2.5 -mb-9 w-fit pointer-events-auto';
    } else if (posisiTombol === 'bottom-right') {
      positionClasses = 'sticky bottom-18 ml-auto mr-3 -mb-12 w-fit pointer-events-auto';
    }
  } else {
    if (posisiTombol === 'top-left') {
      positionClasses = 'fixed top-4 left-4 pointer-events-auto';
    } else if (posisiTombol === 'bottom-right') {
      positionClasses = 'fixed bottom-20 right-4 pointer-events-auto';
    } else {
      positionClasses = 'fixed top-4 right-4 pointer-events-auto';
    }
  }

  return (
    <div className={`${positionClasses} z-30 flex items-center gap-2 group`}>
      {url && (
        <audio
          ref={audioRef}
          src={url}
          preload="none"
          loop={loop ?? true}
          onEnded={() => {
            if (!loop) setPlaying(false);
          }}
          onPause={() => setPlaying(false)}
          onPlay={() => setPlaying(true)}
        />
      )}

      {/* Pill Judul Lagu Melayang saat Musik Berputar */}
      {playing && judul && (
        <div
          style={{
            backgroundColor: theme.colors.surfaceElevated,
            borderColor: theme.colors.border,
            color: theme.colors.text,
            boxShadow: theme.shadow.floating,
          }}
          className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-[11px] font-medium backdrop-blur-md max-w-[200px] truncate animate-in fade-in zoom-in-95 duration-300"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping shrink-0" />
          <span className="truncate">{judul}</span>
          {penyanyi && (
            <span style={{ color: theme.colors.textMuted }} className="truncate">
              · {penyanyi}
            </span>
          )}
        </div>
      )}

      {/* Slider Mini Volume saat Disorot */}
      {showVolumeSlider && (
        <div
          style={{
            backgroundColor: theme.colors.surfaceElevated,
            borderColor: theme.colors.border,
            boxShadow: theme.shadow.floating,
          }}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border backdrop-blur-md"
        >
          <Volume2 className="w-3.5 h-3.5 shrink-0" style={{ color: accentColor }} />
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={localVolume}
            onChange={(e) => setLocalVolume(Number(e.target.value))}
            aria-label="Atur volume musik"
            className="w-16 h-1 accent-current cursor-pointer"
            style={{ accentColor }}
          />
          <span className="text-[10px] tabular-nums font-semibold shrink-0 w-6 text-right">
            {localVolume}%
          </span>
        </div>
      )}

      {/* Tombol Utama Play / Pause Disc */}
      <button
        type="button"
        onClick={togglePlay}
        onContextMenu={(e) => {
          e.preventDefault();
          setShowVolumeSlider((prev) => !prev);
        }}
        aria-label={playing ? dict.musikJeda : dict.musikPutar}
        title={
          playing
            ? `Jeda musik: ${judul || 'Musik latar'} (Klik kanan untuk atur volume)`
            : `Putar musik: ${judul || dict.musikPutar}`
        }
        style={{
          backgroundColor: theme.colors.surfaceElevated,
          borderColor: theme.colors.border,
          color: playing ? accentColor : theme.colors.textMuted,
          boxShadow: theme.shadow.floating,
        }}
        className={`${
          embedded ? 'w-8 h-8' : 'w-9 h-9 sm:w-10 sm:h-10'
        } rounded-full border backdrop-blur-md flex items-center justify-center transition-all hover:scale-105 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-current shadow-md shrink-0`}
      >
        {playing ? (
          <Disc3
            className={`${embedded ? 'w-3.5 h-3.5' : 'w-4 h-4 sm:w-4.5 sm:h-4.5'} ${reducedMotion ? '' : 'animate-spin'}`}
            style={{ animationDuration: '5s' }}
            aria-hidden="true"
          />
        ) : (
          <VolumeX className={`${embedded ? 'w-3.5 h-3.5' : 'w-4 h-4 sm:w-4.5 sm:h-4.5'}`} aria-hidden="true" />
        )}
      </button>
    </div>
  );
};
