import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle } from 'lucide-react';
import { handleEscapeKey, handleTabFocusTrap } from '../../lib/a11y';
import { Button } from './Button';

export interface AlertDialogProps {
  open: boolean;
  /** Dipanggil saat Batal / Escape. Tidak ditutup lewat klik latar agar tidak terhapus/terbatal tanpa sengaja. */
  onCancel: () => void;
  onConfirm: () => void;
  judul: string;
  deskripsi?: React.ReactNode;
  /** Pesan galat dari server, tampil di dalam dialog. */
  error?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  busy?: boolean;
  busyLabel?: string;
  variant?: 'danger' | 'primary';
}

/**
 * Dialog konfirmasi untuk tindakan penting (mis. hapus permanen).
 * role="alertdialog"; fokus awal di tombol Batal sebagai pilihan aman.
 */
export const AlertDialog: React.FC<AlertDialogProps> = ({
  open,
  onCancel,
  onConfirm,
  judul,
  deskripsi,
  error,
  confirmLabel = 'Hapus',
  cancelLabel = 'Batal',
  busy = false,
  busyLabel = 'Memproses…',
  variant = 'danger',
}) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const onCancelRef = useRef(onCancel);
  onCancelRef.current = onCancel;
  const busyRef = useRef(busy);
  busyRef.current = busy;

  useEffect(() => {
    if (!open) return;
    const trigger = document.activeElement as HTMLElement | null;
    const timer = setTimeout(() => panelRef.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus(), 30);
    const onKeyDown = (e: KeyboardEvent) => {
      if (!busyRef.current) handleEscapeKey(e, () => onCancelRef.current());
      if (panelRef.current) handleTabFocusTrap(e, panelRef.current);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
      trigger?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  const danger = variant === 'danger';
  // Portal ke <body> agar latar & posisi tidak terkunci oleh induk yang memakai blur/transform.
  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-ink/45 backdrop-blur-[2px]">
      <div
        ref={panelRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="alert-dialog-title"
        aria-describedby={deskripsi ? 'alert-dialog-desc' : undefined}
        className="w-full max-w-sm rounded-[1.5rem] bg-surface border border-border-warm shadow-[var(--shadow-modal)] p-6 text-center"
      >
        <span
          className={`mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full ${
            danger ? 'bg-rose-50 text-rose-700' : 'bg-ivory-dark text-ink'
          }`}
          aria-hidden="true"
        >
          <AlertTriangle className="h-6 w-6" />
        </span>
        <h2 id="alert-dialog-title" className="type-section text-ink">
          {judul}
        </h2>
        {deskripsi && (
          <div id="alert-dialog-desc" className="mt-2 text-[13px] leading-relaxed text-ink-muted">
            {deskripsi}
          </div>
        )}
        {error && (
          <p role="alert" className="mt-3 rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-800 text-left">
            {error}
          </p>
        )}
        <div className="mt-6 grid grid-cols-2 gap-2">
          <Button data-autofocus type="button" variant="outline" onClick={onCancel} disabled={busy}>
            {cancelLabel}
          </Button>
          <Button type="button" variant={danger ? 'danger' : 'primary'} onClick={onConfirm} loading={busy}>
            {busy ? busyLabel : confirmLabel}
          </Button>
        </div>
      </div>
    </div>,
    document.body
  );
};
