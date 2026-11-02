import { useCallback, useEffect, useState } from 'react';
import {
  Capability3DReport,
  evaluateCapability3D,
  setUserDisabled3D,
} from '../lib/capability';

export interface UseCapability3DResult {
  /** Apakah efek CSS 3D aktif (false jika prefers-reduced-motion aktif atau dimatikan pengguna) */
  css3d: boolean;
  /** Apakah efek WebGL 3D aktif (false jika Save-Data, RAM/CPU <= 2, In-App Browser, atau WebGL tidak tersedia) */
  webgl: boolean;
  /** Alias untuk kompatibilitas mundur */
  canUse3D: boolean;
  report: Capability3DReport;
  toggleUser3D: (enable: boolean) => void;
}

/**
 * Hook terpusat sistem 3D:
 * Mengembalikan { css3d: boolean, webgl: boolean } beserta detail laporan perangkat
 * dan fungsi toggle preferensi pengguna di localStorage.
 */
export function useCapability3D(configEfek3D = true): UseCapability3DResult {
  const [report, setReport] = useState<Capability3DReport>(() => evaluateCapability3D());

  useEffect(() => {
    const refresh = () => setReport(evaluateCapability3D());

    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    mq?.addEventListener('change', refresh);
    window.addEventListener('undangin:3d-pref-change', refresh);

    return () => {
      mq?.removeEventListener('change', refresh);
      window.removeEventListener('undangin:3d-pref-change', refresh);
    };
  }, []);

  const toggleUser3D = useCallback((enable: boolean) => {
    setUserDisabled3D(!enable);
    setReport(evaluateCapability3D());
  }, []);

  const css3d = Boolean(configEfek3D && report.css3d);
  const webgl = Boolean(configEfek3D && report.webgl);

  return {
    css3d,
    webgl,
    canUse3D: css3d,
    report,
    toggleUser3D,
  };
}
