import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { notificationApi, type AppNotification } from '../../lib/supportApi';
import { formatWaktuRelatif } from '../../lib/date';

const POLL_MS = 60_000;

/**
 * Ikon lonceng di header pengguna dan admin: jumlah belum dibaca, daftar
 * notifikasi terbaru, tandai dibaca satu per satu atau sekaligus.
 */
export const NotificationBell: React.FC = () => {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<AppNotification[]>([]);
  const [unread, setUnread] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    try {
      const res = await notificationApi.list();
      setItems(res.items);
      setUnread(res.belumDibaca);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat notifikasi.');
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    load();
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') load();
    }, POLL_MS);
    return () => window.clearInterval(timer);
  }, [load]);

  // Tutup saat klik di luar panel atau tekan Escape.
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onClick);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const toggle = () => {
    setOpen((v) => !v);
    if (!open) load();
  };

  const openItem = async (item: AppNotification) => {
    setOpen(false);
    if (!item.dibaca) {
      setItems((prev) => prev.map((n) => (n.id === item.id ? { ...n, dibaca: true } : n)));
      setUnread((u) => Math.max(0, u - 1));
      notificationApi.markRead(item.id).catch(() => load());
    }
    if (item.tautan) navigate(item.tautan);
  };

  const markAll = async () => {
    setItems((prev) => prev.map((n) => ({ ...n, dibaca: true })));
    setUnread(0);
    try {
      await notificationApi.markAllRead();
    } catch {
      load();
    }
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={toggle}
        aria-label={unread > 0 ? `Notifikasi, ${unread} belum dibaca` : 'Notifikasi'}
        aria-expanded={open}
        aria-haspopup="dialog"
        className="relative min-h-[40px] min-w-[40px] rounded-full border border-[#EBE0D3] bg-white flex items-center justify-center text-[#3B2418] hover:bg-[#FCF6EE] cursor-pointer"
      >
        <Bell className="w-[18px] h-[18px]" />
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#C4652A] text-white text-[10px] font-semibold leading-[18px] text-center">
            {unread > 99 ? '99+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Notifikasi"
          className="absolute right-0 top-[calc(100%+8px)] z-50 w-[min(92vw,360px)] rounded-2xl border border-[#EBE0D3] bg-white shadow-[0_24px_48px_-24px_rgba(43,26,17,0.35)] overflow-hidden"
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-[#EFE6DC]">
            <p className="text-[13px] font-medium text-[#2B1A11]">Notifikasi</p>
            <button
              type="button"
              onClick={markAll}
              disabled={unread === 0}
              className="inline-flex items-center gap-1 text-[11.5px] text-[#C4652A] disabled:text-[#B2A091] disabled:cursor-default cursor-pointer"
            >
              <CheckCheck className="w-3.5 h-3.5" /> Tandai semua dibaca
            </button>
          </div>

          <div className="max-h-[420px] overflow-y-auto">
            {!loaded ? (
              <p className="px-4 py-8 text-center text-xs text-[#7A6455]">Memuat…</p>
            ) : error && items.length === 0 ? (
              <p className="px-4 py-8 text-center text-xs text-red-700">{error}</p>
            ) : items.length === 0 ? (
              <div className="px-4 py-10 text-center space-y-1">
                <Bell className="w-6 h-6 mx-auto text-[#DCCFC2]" />
                <p className="text-xs text-[#7A6455]">Belum ada notifikasi.</p>
              </div>
            ) : (
              <ul className="divide-y divide-[#F3ECE4]">
                {items.map((n) => (
                  <li key={n.id}>
                    <button
                      type="button"
                      onClick={() => openItem(n)}
                      className={`w-full text-left px-4 py-3 flex gap-3 hover:bg-[#FCF6EE] cursor-pointer ${
                        n.dibaca ? '' : 'bg-[#FFF7EF]'
                      }`}
                    >
                      <span
                        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.dibaca ? 'bg-transparent' : 'bg-[#C4652A]'}`}
                        aria-hidden="true"
                      />
                      <span className="min-w-0 flex-1">
                        <span className={`block text-[12.5px] ${n.dibaca ? 'text-[#3B2418]' : 'font-medium text-[#2B1A11]'}`}>
                          {n.judul}
                        </span>
                        <span className="block text-[12px] text-[#7A6455] line-clamp-2">{n.isi}</span>
                        <span className="block mt-0.5 text-[11px] text-[#B2A091]">{formatWaktuRelatif(n.waktu)}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
