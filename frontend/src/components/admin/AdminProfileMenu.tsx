import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ChevronDown, KeyRound, LogOut } from 'lucide-react';
import { dataLayer } from '../../lib/dataLayer';
import { AccountSecurityModal } from '../account/AccountSecurityModal';

interface Props {
  onLogout: () => void;
}

/** Ikon profil di header admin: nama, email, peran, dan aksi akun. */
export const AdminProfileMenu: React.FC<Props> = ({ onLogout }) => {
  const user = dataLayer.getSessionSync();
  const [open, setOpen] = useState(false);
  const [securityOpen, setSecurityOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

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

  const nama = user?.nama || 'Admin';
  const inisial = nama.trim().charAt(0).toUpperCase() || 'A';

  const itemCls =
    'w-full px-4 py-2.5 text-left text-[13px] text-[#3B2418] hover:bg-[#FCF6EE] flex items-center gap-2.5 cursor-pointer';

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Profil admin"
        className="flex items-center gap-2 h-10 pl-1 pr-2 rounded-full border border-[#EBE0D3] bg-white hover:bg-[#FCF6EE] cursor-pointer"
      >
        <span className="h-8 w-8 rounded-full bg-[#3B2418] text-[#FCF6EE] grid place-items-center text-[13px] font-semibold">
          {inisial}
        </span>
        <span className="hidden sm:block text-[13px] font-semibold text-[#2B1A11] max-w-[140px] truncate">{nama}</span>
        <ChevronDown className="w-3.5 h-3.5 text-[#7A6455]" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-64 rounded-2xl border border-[#EBE0D3] bg-white shadow-lg overflow-hidden z-40"
        >
          <div className="px-4 py-3.5 flex items-center gap-3 border-b border-[#EFE6DC]">
            <span className="h-10 w-10 rounded-full bg-[#3B2418] text-[#FCF6EE] grid place-items-center text-sm font-semibold shrink-0">
              {inisial}
            </span>
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-[#2B1A11] truncate">{nama}</p>
              <p className="text-[11.5px] text-[#7A6455] truncate">{user?.email}</p>
              <span className="mt-1 inline-block text-[10px] uppercase tracking-[0.12em] text-[#C4652A]">Administrator</span>
            </div>
          </div>
          <div className="py-1">
            <button
              type="button"
              role="menuitem"
              className={itemCls}
              onClick={() => {
                setOpen(false);
                setSecurityOpen(true);
              }}
            >
              <KeyRound className="w-4 h-4" /> Keamanan Akun
            </button>
            <Link to="/app" role="menuitem" className={itemCls} onClick={() => setOpen(false)}>
              <ArrowUpRight className="w-4 h-4" /> Lihat Dasbor Pasangan
            </Link>
            <button
              type="button"
              role="menuitem"
              className={`${itemCls} border-t border-[#EFE6DC]`}
              onClick={() => {
                setOpen(false);
                onLogout();
              }}
            >
              <LogOut className="w-4 h-4" /> Keluar
            </button>
          </div>
        </div>
      )}

      <AccountSecurityModal open={securityOpen} onClose={() => setSecurityOpen(false)} />
    </div>
  );
};
