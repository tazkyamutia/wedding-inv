import React from 'react';
import { SambutanSuara } from '../types';
import { getThemeBySlug } from '../themes';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { hasPlayableGreeting, VoiceGreeting } from './VoiceGreeting';

/**
 * Untuk template khusus (Sekar Kencana, Desa Bahagia): siapkan layar sambutan
 * suara pengantin sebagai "slot" yang dirender template setelah sampulnya dibuka.
 * Mengembalikan undefined bila tidak ada sambutan yang bisa diputar.
 */
export function useVoiceGreetingSlot(opts: {
  sambutan?: SambutanSuara;
  namaPasangan: string;
  foto?: string;
  themeSlug: string;
  guestName: string;
}): ((onDone: () => void) => React.ReactNode) | undefined {
  const reducedMotion = useReducedMotion();
  const { sambutan } = opts;
  if (!hasPlayableGreeting(sambutan)) return undefined;
  const theme = getThemeBySlug(opts.themeSlug);
  return (onDone) => (
    <VoiceGreeting
      sambutan={sambutan}
      namaPasangan={opts.namaPasangan}
      foto={opts.foto}
      theme={theme}
      accentColor={theme.colors.accent}
      guestName={opts.guestName}
      reducedMotion={reducedMotion}
      onDone={onDone}
    />
  );
}
