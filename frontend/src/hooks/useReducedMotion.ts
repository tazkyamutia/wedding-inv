import { useEffect, useState } from 'react';
import { getDev3DSimulation } from '../lib/capability';

function computeReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  const osReduced =
    !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const simReduced = getDev3DSimulation().simulatedReducedMotion;
  return osReduced || simReduced;
}

/**
 * Centralized hook to respect user's prefers-reduced-motion setting
 * AND QA simulated reduced motion across all platform and invitation animations.
 */
export function useReducedMotion(): boolean {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(computeReducedMotion);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const sync = () => setPrefersReducedMotion(computeReducedMotion());

    const mediaQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    mediaQuery?.addEventListener('change', sync);
    window.addEventListener('undangin:3d-pref-change', sync);

    return () => {
      mediaQuery?.removeEventListener('change', sync);
      window.removeEventListener('undangin:3d-pref-change', sync);
    };
  }, []);

  return prefersReducedMotion;
}
