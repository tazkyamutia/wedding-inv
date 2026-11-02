import React from 'react';
import { ToastProvider } from '../components/ui';
import { AppErrorBoundary } from '../components/system/ErrorBoundary';
import { OfflineBanner } from '../components/system/OfflineBanner';

export const AppProviders: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <AppErrorBoundary>
      <ToastProvider>
        <OfflineBanner />
        {children}
      </ToastProvider>
    </AppErrorBoundary>
  );
};
