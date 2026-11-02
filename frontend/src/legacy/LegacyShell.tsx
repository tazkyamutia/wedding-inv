import React from 'react';
import { ToastProvider } from './components/Toast';

export interface LegacyShellProps {
  children: React.ReactNode;
}

export const LegacyShell: React.FC<LegacyShellProps> = ({ children }) => {
  return (
    <div className="legacy-theme">
      <ToastProvider>
        {children}
      </ToastProvider>
    </div>
  );
};
