import React, { useEffect } from 'react';
import { dataLayer } from '../lib/dataLayer';
import { ToastProvider } from '../components/ui';
import { AppErrorBoundary } from '../components/system/ErrorBoundary';
import { OfflineBanner } from '../components/system/OfflineBanner';

export const AppProviders: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Validasi ulang sesi tersimpan ke server sekali saat aplikasi dibuka.
  useEffect(() => {
    void dataLayer.refreshSession();
  }, []);

  return (
    <AppErrorBoundary>
      <ToastProvider>
        <OfflineBanner />
        {children}
      </ToastProvider>
    </AppErrorBoundary>
  );
};
