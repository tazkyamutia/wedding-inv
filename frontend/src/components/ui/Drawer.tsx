import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { handleEscapeKey } from '../../lib/a11y';

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  side?: 'left' | 'right';
}

export const Drawer: React.FC<DrawerProps> = ({
  open,
  onClose,
  title,
  children,
  side = 'right',
}) => {
  useEffect(() => {
    if (!open) return;
    const listener = (e: KeyboardEvent) => handleEscapeKey(e, onClose);
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex bg-ink/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <div
        className={[
          'relative z-10 w-full max-w-md bg-surface h-full shadow-[var(--shadow-modal)] flex flex-col border-border-warm',
          side === 'right' ? 'ml-auto border-l' : 'mr-auto border-r',
        ].join(' ')}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-border-warm">
          <h2 className="font-display text-lg font-semibold text-ink">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panel"
            className="min-w-[44px] min-h-[44px] -mr-2 inline-flex items-center justify-center rounded-xl text-ink-muted hover:text-ink hover:bg-ivory-dark transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-6">{children}</div>
      </div>
    </div>
  );
};
