import React, { useEffect, useRef, useState } from 'react';
import { Disc3, Music2 } from 'lucide-react';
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
  const rawUrl = config.musik?.url;
  const rawJudul = config.musik?.judul;
  const mulaiOtomatis = config.musik?.mulaiOtomatis ?? true;
  const customMulaiDetik = config.musik?.mulaiDetik;

  // Fallback ke audio lokal Nadin Amizah jika URL kosong atau menggunakan CDN eksternal yang diblokir
  const url = !rawUrl || rawUrl.includes('pixabay') ? DEFAULT_AUDIO_URL : rawUrl;
  const judul = rawJudul || DEFAULT_AUDIO_TITLE;
  const startTime =
    customMulaiDetik !== undefined
      ? customMulaiDetik
      : judul.toLowerCase().includes('nadin') || url.includes('nadin')
      ? DEFAULT_START_TIME
      : 0;

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const hasAutoPlayedRef = useRef(false);
  const [playing, setPlaying] = useState(false);

  const dict = engineDictionaries[config.bahasa || 'id'];
  const accentColor = config.tampilan.warnaAksen || theme.colors.accent;

  // Set waktu mulai (timestamp reff detik 54) saat metadata audio siap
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

  // Putar otomatis musik: coba putar langsung, jika diblokir oleh browser autoplay policy,
  // pasang listener pada gestur interaksi pertama user (klik/scroll/sentuh) di halaman.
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

      audio
        .play()
        .then(() => {
          hasAutoPlayedRef.current = true;
          setPlaying(true);
        })
        .catch(() => {
          // Autoplay dicegah oleh browser, tunggu interaksi pertama pengguna
          setPlaying(false);
        });
    };

    // Jalankan segera
    attemptPlay();

    // Listener interaksi pertama untuk membuka blokir autoplay browser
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
  }, [mode, opened, mulaiOtomatis, url, startTime]);

  // Hentikan musik otomatis saat pengguna berpindah tab/aplikasi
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
      if (startTime > 0 && audio.currentTime < 1) {
        audio.currentTime = startTime;
      }
      audio
        .play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false));
    }
  };

  const containerPositionClass =
    className ||
    (embedded
      ? 'relative pointer-events-auto'
      : 'fixed bottom-24 right-8 sm:right-10 z-30 pointer-events-auto');

  return (
    <div className={containerPositionClass}>
      <audio
        ref={audioRef}
        src={url}
        loop
        preload="auto"
        onEnded={() => setPlaying(false)}
        onPause={() => setPlaying(false)}
        onPlay={() => setPlaying(true)}
        onError={() => setPlaying(false)}
      />

      <button
        type="button"
        onClick={togglePlay}
        aria-label={playing ? dict.musikJeda : dict.musikPutar}
        style={{
          backgroundColor: playing ? accentColor : theme.colors.surfaceElevated,
          borderColor: playing ? accentColor : theme.colors.border,
          color: playing ? theme.colors.accentContrast : theme.colors.text,
          boxShadow: theme.shadow.floating,
        }}
        className="relative w-12 h-12 rounded-full border flex items-center justify-center transition-all hover:scale-105 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-current"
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
            className={`w-6 h-6 ${reducedMotion ? '' : 'animate-spin'}`}
            style={{ animationDuration: '4s' }}
            aria-hidden="true"
          />
        ) : (
          <Music2 className="w-5 h-5" aria-hidden="true" />
        )}
      </button>
    </div>
  );
};
