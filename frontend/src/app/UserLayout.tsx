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
  Receipt,
} from 'lucide-react';
import { BrandLogo } from '../legacy/components/BrandLogo';
import { ProfileMenu } from '../components/account/ProfileMenu';
import { SidebarToggle } from '../components/ui/SidebarToggle';
import { useSidebarCollapsed } from '../lib/useSidebarCollapsed';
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
    to: '/app/katalog',
    label: 'Katalog Desain',
    icon: <LayoutGrid className="w-4 h-4" />,
    match: (p) => p.startsWith('/app/katalog'),
  },
  {
    to: '/app/undangan',
    label: 'Undangan Saya',
    icon: <FolderKanban className="w-4 h-4" />,
    match: (p) => p.startsWith('/app/undangan'),
  },
  {
    to: '/app/paket',
    label: 'Paket Undangan',
    icon: <CreditCard className="w-4 h-4" />,
    match: (p) => p.startsWith('/app/paket') || p.startsWith('/app/checkout'),
  },
  {
    to: '/app/transaksi',
    label: 'Riwayat Transaksi',
    icon: <Receipt className="w-4 h-4" />,
    match: (p) => p.startsWith('/app/transaksi'),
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
  const [collapsed, toggleCollapsed] = useSidebarCollapsed('undangin_sidebar_user');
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

  /** Sidebar penuh, atau hanya ikon saat dilipat (desktop). Di laci ponsel selalu penuh. */
  const renderSidebar = (mini: boolean) => {
    const footerBtn = `w-full min-h-[42px] py-2.5 rounded-full text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors ${
      mini ? 'justify-center px-0' : 'px-4'
    }`;
    const label = (text: string) => (mini ? <span className="sr-only">{text}</span> : <span>{text}</span>);
    return (
      <div className="flex flex-col h-full justify-between">
        <div className="space-y-6">
          <div className={mini ? 'flex justify-center' : 'px-3 space-y-1'}>
            <Link to="/" className="flex items-center gap-2.5" title={mini ? 'Beranda' : undefined}>
              <BrandLogo size="sm" variant="light" withTagline={false} iconOnly={mini} />
            </Link>
            {!mini && (
              <span className="block text-[11px] sm:text-[10px] uppercase tracking-[0.14em] text-[#C4652A]">Ruang Pasangan</span>
            )}
          </div>

          <nav aria-label="Menu Pengguna" className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const active = item.match(pathname);
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end
                  title={mini ? item.label : undefined}
                  aria-current={active ? 'page' : undefined}
                  className={`w-full min-h-[42px] py-2.5 rounded-full text-[13px] font-semibold flex items-center gap-2.5 transition-colors ${
                    mini ? 'justify-center px-0' : 'px-4'
                  } ${active ? 'bg-[#3B2418] text-[#FCF6EE]' : 'text-[#7A6455] hover:bg-[#FCEBDD]'}`}
                >
                  {item.icon}
                  {label(item.label)}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="pt-6 border-t border-[#EBE0D3] space-y-1">
          {user?.peran === 'admin' && (
            <Link
              to="/admin"
              title={mini ? 'Panel Admin' : undefined}
              className={`${footerBtn} ${mini ? '' : 'justify-between'} text-[#7A6455] hover:bg-[#FCF6EE]`}
            >
              {label('Panel Admin')}
              <ArrowUpRight className="w-4 h-4 text-[#3B2418]" />
            </Link>
          )}
          {/* Edit Profil & Keamanan Akun ada di menu profil (kanan atas). */}
          <button
            type="button"
            title={mini ? 'Keluar' : undefined}
            onClick={handleLogout}
            className={`${footerBtn} text-[#3B2418] hover:bg-[#FCEBDD]`}
          >
            <LogOut className="w-4 h-4" /> {label('Keluar')}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#FFFDF9] text-[#2B1A11] flex">
      <aside
        className={`hidden lg:flex lg:shrink-0 lg:flex-col border-r border-[#EBE0D3] bg-white sticky top-0 h-screen overflow-hidden transition-[width,padding] duration-300 ${
          collapsed ? 'lg:w-[76px] px-3 py-5' : 'lg:w-64 p-5'
        }`}
      >
        {renderSidebar(collapsed)}
      </aside>

      <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title="Menu" side="left">
        {renderSidebar(false)}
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
            <SidebarToggle collapsed={collapsed} onToggle={toggleCollapsed} />
            {/* Judul di header hanya untuk layar kecil (sidebar tersembunyi); di desktop menu aktif sudah terlihat di sidebar. */}
            <h1 className="lg:hidden type-title text-[#2B1A11] truncate">{headerTitle(pathname)}</h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <NotificationBell />
            <ProfileMenu onLogout={handleLogout} roleLabel={user?.peran === 'admin' ? 'Administrator' : 'Ruang Pasangan'} showEmail />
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
    </div>
  );
};
