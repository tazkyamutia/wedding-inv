import React, { Suspense, useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  CreditCard,
  FolderKanban,
  LayoutDashboard,
  LayoutGrid,
  LifeBuoy,
  LogOut,
  Menu,
  ShieldCheck,
} from 'lucide-react';
import { BrandLogo } from '../legacy/components/BrandLogo';
import { AccountSecurityModal } from '../components/account/AccountSecurityModal';
import { NotificationBell } from '../components/system/NotificationBell';
import { Drawer, Skeleton, useToast } from '../components/ui';
import { dataLayer } from '../lib/dataLayer';
import { AUTH_EVENT } from '../lib/api';
import type { User } from '../types';

interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
  /** Rute lain yang juga menandai menu ini aktif (mis. halaman kelola satu undangan). */
  match: (path: string) => boolean;
}

const NAV_ITEMS: NavItem[] = [
  {
    to: '/app',
    label: 'Dashboard',
    icon: <LayoutDashboard className="w-4 h-4" />,
    match: (p) => p === '/app' || p === '/app/',
  },
  {
    to: '/app/paket',
    label: 'Paket Undangan',
    icon: <CreditCard className="w-4 h-4" />,
    match: (p) => p.startsWith('/app/paket') || p.startsWith('/app/checkout'),
  },
  {
    to: '/app/undangan',
    label: 'Kelola Undangan',
    icon: <FolderKanban className="w-4 h-4" />,
    match: (p) => p.startsWith('/app/undangan'),
  },
  {
    to: '/app/bantuan',
    label: 'Bantuan',
    icon: <LifeBuoy className="w-4 h-4" />,
    match: (p) => p.startsWith('/app/bantuan'),
  },
];

/** Judul header untuk halaman yang tidak punya menu sendiri. */
function headerTitle(path: string): string {
  if (/^\/app\/undangan\/[^/]+\/kelola/.test(path)) return 'Kelola Undangan';
  if (path.startsWith('/app/checkout')) return 'Pembayaran Paket';
  return NAV_ITEMS.find((n) => n.match(path))?.label || 'Dashboard';
}

/**
 * Kerangka halaman pengguna (pasangan): sidebar menu seperti panel admin,
 * header dengan lonceng notifikasi, dan area konten.
 */
export const UserLayout: React.FC = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { showToast } = useToast();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [securityOpen, setSecurityOpen] = useState(false);
  const [user, setUser] = useState<User | null>(() => dataLayer.getSessionSync());

  useEffect(() => {
    const sync = () => setUser(dataLayer.getSessionSync());
    window.addEventListener(AUTH_EVENT, sync);
    return () => window.removeEventListener(AUTH_EVENT, sync);
  }, []);

  useEffect(() => {
    setDrawerOpen(false);
    window.scrollTo({ top: 0 });
  }, [pathname]);

  const handleLogout = async () => {
    await dataLayer.logout();
    showToast({ judul: 'Anda telah keluar.', tipe: 'info' });
    navigate('/');
  };

  const footerBtn =
    'w-full min-h-[42px] px-4 py-2.5 rounded-full text-xs font-medium flex items-center gap-2 cursor-pointer transition-colors';

  const sidebar = (
    <div className="flex flex-col h-full justify-between">
      <div className="space-y-6">
        <div className="px-3 space-y-1">
          <Link to="/" className="flex items-center gap-2.5">
            <BrandLogo size="sm" variant="light" withTagline={false} />
          </Link>
          <span className="block text-[11px] sm:text-[10px] uppercase tracking-[0.14em] text-[#C4652A]">Ruang Pasangan</span>
        </div>

        <nav aria-label="Menu Pengguna" className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = item.match(pathname);
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end
                aria-current={active ? 'page' : undefined}
                className={`w-full min-h-[42px] px-4 py-2.5 rounded-full text-[13px] flex items-center gap-2.5 transition-colors ${
                  active ? 'bg-[#3B2418] text-[#FCF6EE]' : 'text-[#7A6455] hover:bg-[#FCEBDD]'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="pt-6 border-t border-[#EBE0D3] space-y-1">
        <Link to="/template" className={`${footerBtn} justify-between text-[#7A6455] hover:bg-[#FCF6EE]`}>
          <span className="flex items-center gap-2">
            <LayoutGrid className="w-4 h-4" /> Katalog Template
          </span>
          <ArrowUpRight className="w-4 h-4 text-[#3B2418]" />
        </Link>
        {user?.peran === 'admin' && (
          <Link to="/admin" className={`${footerBtn} justify-between text-[#7A6455] hover:bg-[#FCF6EE]`}>
            <span>Panel Admin</span>
            <ArrowUpRight className="w-4 h-4 text-[#3B2418]" />
          </Link>
        )}
        <button type="button" onClick={() => setSecurityOpen(true)} className={`${footerBtn} text-[#7A6455] hover:bg-[#FCF6EE]`}>
          <ShieldCheck className="w-4 h-4" /> Keamanan Akun
        </button>
        <button type="button" onClick={handleLogout} className={`${footerBtn} text-[#3B2418] hover:bg-[#FCEBDD]`}>
          <LogOut className="w-4 h-4" /> Keluar
        </button>
      </div>
    </div>
  );

  const initial = (user?.nama || user?.email || '?').trim().charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-[#FFFDF9] text-[#2B1A11] flex">
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col border-r border-[#EBE0D3] bg-white p-5 sticky top-0 h-screen">
        {sidebar}
      </aside>

      <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title="Menu" side="left">
        {sidebar}
      </Drawer>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-[#EBE0D3] px-4 sm:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Buka menu"
              className="lg:hidden min-h-[44px] min-w-[44px] rounded-xl border border-[#EBE0D3] flex items-center justify-center hover:bg-[#FCF6EE] cursor-pointer"
            >
              <Menu className="w-5 h-5 text-[#3B2418]" />
            </button>
            <h1 className="type-title text-[#2B1A11] truncate">{headerTitle(pathname)}</h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <NotificationBell />
            <div className="hidden sm:flex items-center gap-2.5">
              <span className="h-9 w-9 rounded-full bg-[#3B2418] text-[#FCF6EE] grid place-items-center text-sm font-medium">
                {initial}
              </span>
              <span className="leading-tight max-w-[180px]">
                <span className="block text-[12.5px] font-medium text-[#2B1A11] truncate">{user?.nama}</span>
                <span className="block text-[11px] text-[#7A6455] truncate">{user?.email}</span>
              </span>
            </div>
          </div>
        </header>

        <main className="flex-1">
          <Suspense
            fallback={
              <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8 space-y-4" aria-busy="true">
                <Skeleton className="h-8 w-56" />
                <Skeleton className="h-40 w-full" />
              </div>
            }
          >
            <Outlet />
          </Suspense>
        </main>
      </div>

      <AccountSecurityModal open={securityOpen} onClose={() => setSecurityOpen(false)} />
    </div>
  );
};
