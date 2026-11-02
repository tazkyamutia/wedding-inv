import React, { useEffect, useRef, useState } from 'react';
import { Disc3, VolumeX } from 'lucide-react';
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
  const { url, judul, mulaiOtomatis } = config.musik || {};
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const hasAutoPlayedRef = useRef(false);
  const [playing, setPlaying] = useState(false);

  const dict = engineDictionaries[config.bahasa || 'id'];
  const accentColor = config.tampilan.warnaAksen || theme.colors.accent;

  // Hanya putar otomatis di halaman undangan publik ('live' & bukan embedded)
  // saat tamu menekan "Buka Undangan" dan opsi mulaiOtomatis aktif.
  useEffect(() => {
    if (embedded || mode === 'preview') return;
    if (!opened || !mulaiOtomatis || !url) return;
    if (hasAutoPlayedRef.current) return;

    const audio = audioRef.current;
    if (!audio) return;

    hasAutoPlayedRef.current = true;
    audio
      .play()
      .then(() => setPlaying(true))
      .catch(() => {
        setPlaying(false);
      });
  }, [opened, mulaiOtomatis, url, embedded, mode]);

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
      audio
        .play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false));
    }
  };

  return (
    <div
      className={`${
        embedded ? 'sticky bottom-16 ml-auto mr-3 w-fit' : 'fixed bottom-20 right-4'
      } z-30`}
    >
      {url && (
        <audio
          ref={audioRef}
          src={url}
          preload="none"
          onEnded={() => setPlaying(false)}
          onPause={() => setPlaying(false)}
          onPlay={() => setPlaying(true)}
        />
      )}
      <button
        type="button"
        onClick={togglePlay}
        aria-label={playing ? dict.musikJeda : dict.musikPutar}
        title={playing ? `Jeda musik: ${judul}` : `Putar musik: ${judul || dict.musikPutar}`}
        style={{
          backgroundColor: theme.colors.surfaceElevated,
          borderColor: theme.colors.border,
          color: playing ? accentColor : theme.colors.textMuted,
          boxShadow: theme.shadow.floating,
        }}
        className="w-11 h-11 rounded-full border flex items-center justify-center transition-transform hover:scale-105 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-current"
      >
        {playing ? (
          <Disc3
            className={`w-5 h-5 ${reducedMotion ? '' : 'animate-spin'}`}
            style={{ animationDuration: '5s' }}
            aria-hidden="true"
          />
        ) : (
          <VolumeX className="w-5 h-5" aria-hidden="true" />
        )}
      </button>
    </div>
  );
};
