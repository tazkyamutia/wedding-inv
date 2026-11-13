import React from 'react';
import { InvitationConfig } from '../types';
import { getThemeBySlug } from '../themes';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { VoiceGreeting } from './VoiceGreeting';

/**
 * Untuk template khusus (Sekar Kencana, Desa Bahagia): siapkan layar sambutan
 * suara pengantin sebagai "slot" yang dirender template setelah sampulnya dibuka.
 * Hanya aktif di halaman tamu dan bila pengantin sudah merekam sambutan.
 */
export function useVoiceGreetingSlot(
  config: InvitationConfig,
  themeSlug: string,
  guestName: string,
  enabled: boolean
): ((onDone: () => void) => React.ReactNode) | undefined {
  const reducedMotion = useReducedMotion();
  if (!enabled || !config.sambutan?.aktif || !config.sambutan.audioUrl) return undefined;
  const theme = getThemeBySlug(themeSlug);
  const accent = config.tampilan.warnaAksen || theme.colors.accent;
  return (onDone) => (
    <VoiceGreeting
      config={config}
      theme={theme}
      accentColor={accent}
      inkAccent={accent}
      guestName={guestName}
      reducedMotion={reducedMotion}
      onDone={onDone}
    />
  );
}
