import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, LayoutDashboard, LogOut, ShieldCheck } from 'lucide-react';
import { dataLayer } from '../../lib/dataLayer';
import type { User } from '../../types';

/** Status login terkini; ikut berubah saat masuk/keluar di tab yang sama. */
export function useSessionUser(): User | null {
  const [user, setUser] = useState<User | null>(() => dataLayer.getSessionSync());
  useEffect(() => {
    const sync = () => setUser(dataLayer.getSessionSync());
    window.addEventListener('undangin:auth-change', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('undangin:auth-change', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);
  return user;
}

export function initials(nama: string): string {
  const parts = nama.replace(/&/g, ' ').split(/\s+/).filter(Boolean);
  return (parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '');
}

export const MENU_ITEM =
  'w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13px] text-[#2B1A11] hover:bg-[#FCEBDD] transition-colors cursor-pointer';

/** Keluar lalu kembali ke beranda. */
export function useLogout() {
  const navigate = useNavigate();
  return async () => {
    // Pindah ke beranda dulu agar halaman terlindungi tidak mengalihkan ke /masuk
    navigate('/', { replace: true });
    await dataLayer.logout();
  };
}

/**
 * Menu akun di navbar (pola umum: avatar → menu).
 * Keluar diletakkan di sini, jauh dari tombol aksi utama, agar tidak tertekan tanpa sengaja.
 */
export const AccountMenu: React.FC<{ user: User }> = ({ user }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const logout = useLogout();
  const isAdmin = user.peran === 'admin';

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center gap-2 pl-1 pr-3 py-1 rounded-full bg-white border border-[#EBE0D3] hover:border-[#3B2418]/30 transition-colors cursor-pointer min-h-[40px]"
      >
        <span className="w-8 h-8 rounded-full bg-[#3B2418] text-[#FCF6EE] text-[11px] uppercase flex items-center justify-center">
          {initials(user.nama)}
        </span>
        <span className="text-[13px] text-[#2B1A11] max-w-[120px] truncate">{user.nama}</span>
        <ChevronDown className={`w-3.5 h-3.5 text-[#7A6455] transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            className="absolute right-0 mt-2 w-60 rounded-[1.25rem] bg-white border border-[#EBE0D3] shadow-[0_24px_50px_-24px_rgba(43, 26, 17,0.35)] p-2 z-50"
          >
            <div className="px-3 py-2.5">
              <p className="text-[13px] text-[#2B1A11] truncate">{user.nama}</p>
              <p className="text-[11.5px] text-[#7A6455] truncate">{user.email}</p>
            </div>
            <div className="h-px bg-[#EBE0D3]/70 my-1" />
            <Link role="menuitem" to={isAdmin ? '/admin' : '/app'} onClick={() => setOpen(false)} className={MENU_ITEM}>
              <LayoutDashboard className="w-4 h-4 text-[#3B2418]" />
              {isAdmin ? 'Panel Admin' : 'Dasbor Saya'}
            </Link>
            {!isAdmin && (
              <button
                role="menuitem"
                type="button"
                onClick={async () => {
                  setOpen(false);
                  await dataLayer.loginDemoAccount('admin');
                  navigate('/admin');
                }}
                className={MENU_ITEM}
              >
                <ShieldCheck className="w-4 h-4 text-[#3B2418]" />
                Coba Mode Admin
              </button>
            )}
            <div className="h-px bg-[#EBE0D3]/70 my-1" />
            <button
              role="menuitem"
              type="button"
              onClick={() => {
                setOpen(false);
                logout();
              }}
              className={`${MENU_ITEM} !text-[#3B2418]`}
            >
              <LogOut className="w-4 h-4" />
              Keluar
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
