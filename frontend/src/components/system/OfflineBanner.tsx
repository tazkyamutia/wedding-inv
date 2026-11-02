import React, { useEffect, useState } from 'react';
import { WifiOff, Wifi } from 'lucide-react';

export const OfflineBanner: React.FC = () => {
  const [isOffline, setIsOffline] = useState<boolean>(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const [justReconnected, setJustReconnected] = useState<boolean>(false);

  useEffect(() => {
    const handleOffline = () => {
      setIsOffline(true);
      setJustReconnected(false);
    };

    const handleOnline = () => {
      setIsOffline(false);
      setJustReconnected(true);
      const timer = window.setTimeout(() => {
        setJustReconnected(false);
      }, 3500);
      return () => window.clearTimeout(timer);
    };

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);

    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  if (!isOffline && !justReconnected) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`w-full px-4 py-2 text-xs font-medium flex items-center justify-center gap-2 transition-colors z-50 ${
        isOffline
          ? 'bg-amber-900 text-amber-50 border-b border-amber-800'
          : 'bg-emerald-800 text-emerald-50 border-b border-emerald-700'
      }`}
    >
      {isOffline ? (
        <>
          <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>
            Anda sedang luring (offline). Perubahan undangan tetap tersimpan otomatis di perangkat
            ini.
          </span>
        </>
      ) : (
        <>
          <Wifi className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Koneksi internet kembali terhubung.</span>
        </>
      )}
    </div>
  );
};
