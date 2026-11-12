import React, { useEffect, useRef, useState } from 'react';
import { Disc3, Music2, Volume2, VolumeX } from 'lucide-react';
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
  className?: string;
}

const DEFAULT_AUDIO_URL = '/assets/audio/di-akhir-perang.mp3';
const DEFAULT_AUDIO_TITLE = 'Nadin Amizah - Di Akhir Perang (Reff: Kan Kubisikkan)';
const DEFAULT_START_TIME = 54;

export const MusicButton: React.FC<MusicButtonProps> = ({
  config,
  theme,
  opened,
  reducedMotion,
  embedded = false,
  mode = 'preview',
  className = '',
}) => {
  const {
    url: rawUrl,
    judul: rawJudul,
    penyanyi,
    mulaiOtomatis = true,
    volume = 70,
    loop = true,
    mulaiDariDetik,
    mulaiDetik,
    posisiTombol = 'top-right',
  } = config.musik || {};

  // Fallback ke audio lokal Nadin Amizah jika URL kosong atau menggunakan CDN eksternal yang diblokir
  const url = !rawUrl || rawUrl.includes('pixabay') ? DEFAULT_AUDIO_URL : rawUrl;
  const judul = rawJudul || (url === DEFAULT_AUDIO_URL ? DEFAULT_AUDIO_TITLE : 'Lagu Latar Undangan');
  const customStart = mulaiDetik ?? mulaiDariDetik;
  const startTime =
    customStart !== undefined
      ? customStart
      : judul.toLowerCase().includes('nadin') || url.includes('nadin')
      ? DEFAULT_START_TIME
      : 0;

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

  // Set waktu mulai (timestamp reff) saat metadata audio siap
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const applyStartTime = () => {
      if (startTime > 0 && audio.currentTime < 1) {
        audio.currentTime = startTime;
      }
    };

    audio.addEventListener('loadedmetadata', applyStartTime);
    audio.addEventListener('canplay', applyStartTime);

    if (audio.readyState >= 1 && startTime > 0 && audio.currentTime < 1) {
      audio.currentTime = startTime;
    }

    return () => {
      audio.removeEventListener('loadedmetadata', applyStartTime);
      audio.removeEventListener('canplay', applyStartTime);
    };
  }, [startTime, url]);

  // Putar otomatis musik saat undangan dibuka: coba putar langsung,
  // jika diblokir oleh browser autoplay policy, pasang listener gestur pertama user.
  useEffect(() => {
    // Di editor/pratinjau musik hanya berbunyi lewat tombol piringan (togglePlay).
    if (mode !== 'live') return;
    if (!url || !opened || !mulaiOtomatis) return;
    if (hasAutoPlayedRef.current) return;

    const audio = audioRef.current;
    if (!audio) return;

    const attemptPlay = () => {
      if (hasAutoPlayedRef.current) return;
      if (startTime > 0 && audio.currentTime < 1) {
        audio.currentTime = startTime;
      }
      audio.volume = Math.max(0, Math.min(1, localVolume / 100));
      audio.loop = loop ?? true;

      audio
        .play()
        .then(() => {
          hasAutoPlayedRef.current = true;
          setPlaying(true);
        })
        .catch(() => {
          setPlaying(false);
        });
    };

    attemptPlay();

    const handleFirstInteraction = () => {
      if (hasAutoPlayedRef.current) return;
      attemptPlay();
      window.removeEventListener('pointerdown', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
      window.removeEventListener('scroll', handleFirstInteraction, true);
    };

    window.addEventListener('pointerdown', handleFirstInteraction, { once: true });
    window.addEventListener('keydown', handleFirstInteraction, { once: true });
    window.addEventListener('scroll', handleFirstInteraction, { capture: true, once: true });

    return () => {
      window.removeEventListener('pointerdown', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
      window.removeEventListener('scroll', handleFirstInteraction, true);
    };
  }, [mode, opened, mulaiOtomatis, url, startTime, localVolume, loop]);

  // Hentikan musik otomatis saat berpindah tab/aplikasi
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
      hasAutoPlayedRef.current = true;
      audio.volume = Math.max(0, Math.min(1, localVolume / 100));
      audio.loop = loop ?? true;
      if (startTime > 0 && audio.currentTime < 1) {
        audio.currentTime = startTime;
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

  const containerPositionClass = className || positionClasses;

  return (
    <div className={`${containerPositionClass} z-30 flex items-center gap-2 group`}>
      {url && (
        <audio
          ref={audioRef}
          src={url}
          preload="auto"
          loop={loop ?? true}
          onEnded={() => {
            if (!loop) setPlaying(false);
          }}
          onPause={() => setPlaying(false)}
          onPlay={() => setPlaying(true)}
          onError={() => setPlaying(false)}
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
          <span className="text-[10px] tabular-nums font-medium shrink-0 w-6 text-right">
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
          backgroundColor: playing ? accentColor : theme.colors.surfaceElevated,
          borderColor: playing ? accentColor : theme.colors.border,
          color: playing ? theme.colors.accentContrast : theme.colors.text,
          boxShadow: theme.shadow.floating,
        }}
        className={`${
          embedded ? 'w-8 h-8' : 'w-10 h-10 sm:w-11 sm:h-11'
        } relative rounded-full border backdrop-blur-md flex items-center justify-center transition-all hover:scale-105 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-current shadow-md shrink-0`}
      >
        {/* Soft pulsing ring when paused to invite the user to play */}
        {!playing && (
          <span
            className="absolute inset-0 rounded-full animate-ping opacity-25 pointer-events-none"
            style={{ backgroundColor: accentColor }}
          />
        )}

        {playing ? (
          <Disc3
            className={`${embedded ? 'w-4 h-4' : 'w-5 h-5'} ${reducedMotion ? '' : 'animate-spin'}`}
            style={{ animationDuration: '4s' }}
            aria-hidden="true"
          />
        ) : (
          <Music2 className={`${embedded ? 'w-4 h-4' : 'w-5 h-5'}`} aria-hidden="true" />
        )}
      </button>
    </div>
  );
};
