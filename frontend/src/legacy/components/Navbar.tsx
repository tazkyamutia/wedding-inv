import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Menu, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { dataLayer } from '../../lib/dataLayer';
import { AUTH_EVENT } from '../../lib/api';

export const Navbar: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState<'beranda' | 'harga' | null>(null);

  // Monitor scroll on homepage to smoothly highlight Beranda vs Paket & Biaya
  useEffect(() => {
    if (location.pathname !== '/') {
      setActiveSection(null);
      return;
    }

    const checkScrollPosition = () => {
      const hargaEl = document.getElementById('harga');
      if (!hargaEl) {
        setActiveSection('beranda');
        return;
      }
      const rect = hargaEl.getBoundingClientRect();
      // If the top of the #harga section is within the top 300px of viewport
      if (rect.top <= 260 && rect.bottom >= 180) {
        setActiveSection('harga');
      } else {
        setActiveSection('beranda');
      }
    };

    window.addEventListener('scroll', checkScrollPosition, { passive: true });
    checkScrollPosition();
    return () => window.removeEventListener('scroll', checkScrollPosition);
  }, [location.pathname]);

  // Navbar menyesuaikan status masuk: tamu melihat "Masuk", pengguna melihat "Dasbor".
  const [sessionUser, setSessionUser] = useState(() => dataLayer.getSessionSync());
  useEffect(() => {
    const sync = () => setSessionUser(dataLayer.getSessionSync());
    window.addEventListener(AUTH_EVENT, sync);
    return () => window.removeEventListener(AUTH_EVENT, sync);
  }, []);
  const dashboardPath = sessionUser?.peran === 'admin' ? '/admin' : '/app';

  const navLinks = [
    { label: 'Beranda', path: '/' },
    { label: 'Katalog Desain', path: '/template' },
    { label: 'Paket & Biaya', path: '/harga' },
    ...(sessionUser ? [{ label: 'Dasbor', path: dashboardPath }] : []),
  ];

  const isLinkActive = (path: string) => {
    if (path === '/') {
      return location.pathname === '/' && activeSection !== 'harga';
    }
    if (path === '/harga') {
      return location.pathname === '/harga' || (location.pathname === '/' && activeSection === 'harga');
    }
    if (path === '/template') {
      return location.pathname.startsWith('/template');
    }
    if (path === '/app' || path === '/admin') {
      return location.pathname.startsWith(path);
    }
    return location.pathname === path;
  };

  const handleLogout = async () => {
    await dataLayer.logout();
    navigate('/');
  };

  const handleNavClick = (path: string, e: React.MouseEvent) => {
    setIsMobileMenuOpen(false);

    if (path === '/' && location.pathname === '/') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setActiveSection('beranda');
      return;
    }

    if (path === '/harga' && location.pathname === '/') {
      e.preventDefault();
      const el = document.getElementById('harga');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        setActiveSection('harga');
      } else {
        navigate('/harga');
      }
      return;
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FFFDF9]/95 backdrop-blur-md border-b border-[#F5D9E5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
        {/* Brand Logo */}
        <Link to="/" onClick={(e) => handleNavClick('/', e)} className="group">
          <BrandLogo size="md" variant="light" />
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
          {navLinks.map((link) => {
            const active = isLinkActive(link.path);
            return (
              <Link
                key={link.path}
                to={link.path}
                onClick={(e) => handleNavClick(link.path, e)}
                className={`transition-colors relative py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#850F37] rounded-sm ${
                  active
                    ? 'text-[#850F37] font-bold'
                    : 'text-[#784453] hover:text-[#850F37]'
                }`}
              >
                {link.label}
                {active && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#850F37] rounded-full" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Action Buttons */}
        <div className="hidden md:flex items-center gap-3">
          {sessionUser ? (
            <button
              type="button"
              onClick={handleLogout}
              className="px-4 py-2 text-sm font-medium rounded-xl transition-colors min-h-[44px] inline-flex items-center text-[#850F37] hover:bg-[#FFF5F0] cursor-pointer"
            >
              Keluar
            </button>
          ) : (
            <Link
              to="/masuk"
              className={`px-4 py-2 text-sm font-medium rounded-xl transition-colors min-h-[44px] inline-flex items-center ${
                location.pathname === '/masuk'
                  ? 'bg-[#FFF5F0] text-[#850F37] font-bold'
                  : 'text-[#850F37] hover:bg-[#FFF5F0]'
              }`}
            >
              Masuk
            </Link>
          )}
          <Link
            to="/template"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#850F37] hover:bg-[#700C2E] text-[#FFF9E8] text-sm font-semibold shadow-md shadow-[#850F37]/20 hover:shadow-lg transition-all min-h-[44px]"
          >
            <span>Mulai Desain</span>
            <ArrowRight className="w-4 h-4 text-[#FDBEC0]" />
          </Link>
        </div>

        {/* Mobile Hamburger Button */}
        <button
          type="button"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="md:hidden min-w-[44px] min-h-[44px] p-2.5 rounded-xl text-[#850F37] hover:bg-[#FFF5F0] transition-colors cursor-pointer flex items-center justify-center"
          aria-label={isMobileMenuOpen ? 'Tutup navigasi' : 'Buka navigasi'}
          aria-expanded={isMobileMenuOpen}
        >
          {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-[#FFFDF9] border-b border-[#F5D9E5] px-4 pt-3 pb-6 space-y-3 animate-in fade-in slide-in-from-top-3">
          <div className="space-y-1">
            {navLinks.map((link) => {
              const active = isLinkActive(link.path);
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={(e) => {
                    handleNavClick(link.path, e);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`block px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors min-h-[44px] flex items-center ${
                    active
                      ? 'bg-[#FFF5F0] text-[#850F37] font-bold'
                      : 'text-[#784453] hover:bg-[#FFF9E8]'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          <div className="pt-3 border-t border-[#F5D9E5] flex flex-col gap-2">
            {sessionUser ? (
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  void handleLogout();
                }}
                className="w-full py-2.5 px-4 text-center rounded-xl text-sm font-medium text-[#850F37] bg-[#FFF5F0] hover:bg-[#FCE6EE] transition-colors min-h-[44px] flex items-center justify-center cursor-pointer"
              >
                Keluar
              </button>
            ) : (
              <Link
                to="/masuk"
                onClick={() => setIsMobileMenuOpen(false)}
                className="w-full py-2.5 px-4 text-center rounded-xl text-sm font-medium text-[#850F37] bg-[#FFF5F0] hover:bg-[#FCE6EE] transition-colors min-h-[44px] flex items-center justify-center"
              >
                Masuk ke Akun
              </Link>
            )}
            <Link
              to="/template"
              onClick={() => setIsMobileMenuOpen(false)}
              className="w-full py-2.5 px-4 text-center rounded-xl text-sm font-semibold text-[#FFF9E8] bg-[#850F37] hover:bg-[#700C2E] shadow-md shadow-[#850F37]/20 transition-all min-h-[44px] flex items-center justify-center gap-2"
            >
              <span>Mulai Desain</span>
              <ArrowRight className="w-4 h-4 text-[#FDBEC0]" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
