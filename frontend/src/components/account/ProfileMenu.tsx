import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, KeyRound, LogOut, UserPen } from 'lucide-react';
import { dataLayer } from '../../lib/dataLayer';
import { AUTH_EVENT } from '../../lib/api';
import type { User } from '../../types';
import { AccountSecurityModal } from './AccountSecurityModal';
import { ProfileModal } from './ProfileModal';

interface Props {
  onLogout: () => void;
  /** Label kecil di bawah email, mis. "Administrator" / "Ruang Pasangan". */
  roleLabel: string;
  /** Tampilkan email di tombol (header pengguna) atau hanya nama (header admin). */
  showEmail?: boolean;
}

/** Tombol profil di header: nama, email, dan aksi akun (edit profil, keamanan, keluar). */
export const ProfileMenu: React.FC<Props> = ({ onLogout, roleLabel, showEmail = false }) => {
  const [user, setUser] = useState<User | null>(() => dataLayer.getSessionSync());
  const [open, setOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [securityOpen, setSecurityOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  // Nama di header ikut berubah setelah profil disimpan.
  useEffect(() => {
    const sync = () => setUser(dataLayer.getSessionSync());
    window.addEventListener(AUTH_EVENT, sync);
    return () => window.removeEventListener(AUTH_EVENT, sync);
  }, []);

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

  const nama = user?.nama || user?.email || 'Akun';
  const inisial = nama.trim().charAt(0).toUpperCase() || '?';

  const itemCls =
    'w-full px-4 py-2.5 text-left text-[13px] text-[#3B2418] hover:bg-[#FCF6EE] flex items-center gap-2.5 cursor-pointer';

  const pick = (fn: () => void) => () => {
    setOpen(false);
    fn();
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Menu profil"
        className="flex items-center gap-2 h-10 pl-1 pr-2 rounded-full border border-[#EBE0D3] bg-white hover:bg-[#FCF6EE] cursor-pointer"
      >
        <span className="h-8 w-8 rounded-full bg-[#3B2418] text-[#FCF6EE] grid place-items-center text-[13px] font-semibold shrink-0">
          {inisial}
        </span>
        <span className="hidden sm:block text-left leading-tight max-w-[180px]">
          <span className="block text-[13px] font-semibold text-[#2B1A11] truncate">{nama}</span>
          {showEmail && <span className="block text-[11px] text-[#7A6455] truncate">{user?.email}</span>}
        </span>
        <ChevronDown className="w-3.5 h-3.5 text-[#7A6455]" />
      </button>

      {open && (
        <div role="menu" className="absolute right-0 mt-2 w-64 rounded-2xl border border-[#EBE0D3] bg-white shadow-lg overflow-hidden z-40">
          <div className="px-4 py-3.5 flex items-center gap-3 border-b border-[#EFE6DC]">
            <span className="h-10 w-10 rounded-full bg-[#3B2418] text-[#FCF6EE] grid place-items-center text-sm font-semibold shrink-0">
              {inisial}
            </span>
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-[#2B1A11] truncate">{nama}</p>
              <p className="text-[11.5px] text-[#7A6455] truncate">{user?.email}</p>
              <span className="mt-1 inline-block text-[10px] uppercase tracking-[0.12em] text-[#C4652A]">{roleLabel}</span>
            </div>
          </div>
          <div className="py-1">
            <button type="button" role="menuitem" className={itemCls} onClick={pick(() => setProfileOpen(true))}>
              <UserPen className="w-4 h-4" /> Edit Profil
            </button>
            <button type="button" role="menuitem" className={itemCls} onClick={pick(() => setSecurityOpen(true))}>
              <KeyRound className="w-4 h-4" /> Keamanan Akun
            </button>
            <button type="button" role="menuitem" className={`${itemCls} border-t border-[#EFE6DC]`} onClick={pick(onLogout)}>
              <LogOut className="w-4 h-4" /> Keluar
            </button>
          </div>
        </div>
      )}

      <ProfileModal open={profileOpen} onClose={() => setProfileOpen(false)} />
      <AccountSecurityModal open={securityOpen} onClose={() => setSecurityOpen(false)} />
    </div>
  );
};
