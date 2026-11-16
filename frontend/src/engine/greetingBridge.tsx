import React, { useEffect, useRef, useState } from 'react';
import { SambutanSuara } from '../types';
import { getThemeBySlug } from '../themes';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { VoiceGreeting } from './VoiceGreeting';

/**
 * Jembatan sambutan suara untuk template yang dipratinjau di dalam iframe
 * (Sekar Kencana, Desa Bahagia). Iframe hanya selebar kolom ponsel, jadi layar
 * sambutan ditampilkan oleh halaman induk agar bisa layar penuh.
 *
 *   iframe  --SHOW-->  induk (tampilkan sambutan)
 *   iframe  <--DONE--  induk (tombol "Selesai" ditekan)
 */
export const GREETING_MSG_SHOW = 'undangin:sambutan-show';
export const GREETING_MSG_DONE = 'undangin:sambutan-done';

/** Dirender di dalam iframe sebagai "slot" sambutan: minta induk menampilkannya. */
export const ParentGreetingBridge: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const doneRef = useRef(onDone);
  doneRef.current = onDone;
  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== window.parent) return;
      if (e.data?.type === GREETING_MSG_DONE) doneRef.current();
    };
    window.addEventListener('message', onMsg);
    window.parent.postMessage({ type: GREETING_MSG_SHOW }, window.location.origin);
    return () => window.removeEventListener('message', onMsg);
  }, []);
  return null;
};

/** Di halaman induk: tampilkan sambutan layar penuh saat iframe memintanya. */
export function useIframeGreeting(
  frameRef: React.RefObject<HTMLIFrameElement | null>,
  opts: { sambutan?: SambutanSuara; namaPasangan: string; foto?: string; themeSlug: string; guestName: string }
): React.ReactNode {
  const [show, setShow] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== frameRef.current?.contentWindow) return;
      if (e.data?.type === GREETING_MSG_SHOW) setShow(true);
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, [frameRef]);

  if (!show || !opts.sambutan) return null;
  const theme = getThemeBySlug(opts.themeSlug);
  return (
    <VoiceGreeting
      sambutan={opts.sambutan}
      namaPasangan={opts.namaPasangan}
      foto={opts.foto}
      theme={theme}
      accentColor={theme.colors.accent}
      guestName={opts.guestName}
      reducedMotion={reducedMotion}
      autoContinue={false}
      doneLabel="Selesai"
      onDone={() => {
        setShow(false);
        frameRef.current?.contentWindow?.postMessage({ type: GREETING_MSG_DONE }, window.location.origin);
      }}
    />
  );
}
