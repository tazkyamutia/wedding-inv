import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { getFocusableElements, handleEscapeKey, handleTabFocusTrap } from '../../lib/a11y';

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  judul?: string;
  description?: string;
  deskripsi?: string;
  ukuran?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidthClass?: string;
}

const ukuranMap: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-3xl',
};

export const Modal: React.FC<ModalProps> = ({
  open,
  onClose,
  title,
  judul,
  description,
  deskripsi,
  ukuran,
  children,
  footer,
  maxWidthClass,
}) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  // onClose sering berupa fungsi inline yang berubah tiap render. Disimpan di ref
  // supaya efek fokus di bawah tidak berjalan ulang setiap kali isi form diketik
  // (dulu ini membuat fokus lompat keluar dari input setelah tiap ketukan).
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const effectiveTitle = title || judul || '';
  const effectiveDescription = description || deskripsi;
  const effectiveMaxWidth = maxWidthClass || (ukuran ? ukuranMap[ukuran] : 'max-w-lg');

  useEffect(() => {
    if (!open) return;
    triggerRef.current = document.activeElement as HTMLElement | null;

    const timer = setTimeout(() => {
      if (modalRef.current) {
        const focusables = getFocusableElements(modalRef.current);
        if (focusables.length > 0) {
          focusables[0].focus();
        }
      }
    }, 50);

    const handleKeyDown = (e: KeyboardEvent) => {
      handleEscapeKey(e, () => onCloseRef.current());
      if (modalRef.current) {
        handleTabFocusTrap(e, modalRef.current);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      clearTimeout(timer);
      triggerRef.current?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  // Dirender ke <body> lewat portal: induk dengan backdrop-filter/transform (mis. header
  // yang sticky + blur) membuat `position: fixed` terkunci ke induk itu, sehingga latar
  // gelap hanya menutupi header dan dialog terpotong.
  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={modalRef}
        className={`w-full ${effectiveMaxWidth} rounded-[1.75rem] bg-surface border border-border-warm shadow-[var(--shadow-modal)] overflow-hidden`}
      >
        <div className="flex items-start justify-between gap-4 px-6 pt-6 pb-4 border-b border-border-warm">
          <div>
            <h2 id="modal-title" className="type-section text-ink">
              {effectiveTitle}
            </h2>
            {effectiveDescription && (
              <p className="text-sm text-ink-muted mt-1">{effectiveDescription}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="min-w-[44px] min-h-[44px] -mr-2 -mt-2 inline-flex items-center justify-center rounded-full text-ink-muted hover:text-ink hover:bg-ivory-dark transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-clay"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 max-h-[75vh] overflow-y-auto">{children}</div>
        {footer && (
          <div className="px-6 py-4 bg-ivory border-t border-border-warm flex items-center justify-end gap-3">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};
