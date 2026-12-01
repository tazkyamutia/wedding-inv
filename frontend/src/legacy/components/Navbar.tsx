import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, LayoutDashboard, LogOut, Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { BrandLogo } from './BrandLogo';
import { AccountMenu, MENU_ITEM, initials, useLogout, useSessionUser } from './AccountMenu';

/** Section di beranda yang punya tautan di navbar (urut dari atas ke bawah). */
const SECTION_IDS = ['keunggulan', 'fitur', 'katalog', 'harga', 'faq'] as const;
type SectionId = (typeof SECTION_IDS)[number];

export const Navbar: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState<SectionId | 'beranda' | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const user = useSessionUser();
  const logout = useLogout();

  // Navbar menjadi solid & sedikit mengecil setelah halaman digulir
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Di beranda, sorot menu sesuai section yang sedang terlihat (scroll-spy).
  useEffect(() => {
    if (location.pathname !== '/') {
      setActiveSection(null);
      return;
    }

    const checkScrollPosition = () => {
      let current: SectionId | 'beranda' = 'beranda';
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 160) current = id;
      }
      setActiveSection(current);
    };

    window.addEventListener('scroll', checkScrollPosition, { passive: true });
    checkScrollPosition();
    return () => window.removeEventListener('scroll', checkScrollPosition);
  }, [location.pathname]);

  // Datang dari halaman lain lewat menu section → gulir ke section setelah beranda dimuat.
  useEffect(() => {
    const target = (location.state as { scrollTo?: string } | null)?.scrollTo;
    if (location.pathname !== '/' || !target) return;
    let tries = 0;
    const timer = window.setInterval(() => {
      const el = document.getElementById(target);
      if (el || ++tries > 20) {
        window.clearInterval(timer);
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
    return () => window.clearInterval(timer);
  }, [location.pathname, location.state]);

  // `section`: tautan yang menggulir ke bagian di beranda. `wide`: hanya tampil di layar lebar
  // pada navbar desktop agar pil tidak sesak di tablet (tetap ada di menu seluler).
  const navLinks: { label: string; path: string; section?: SectionId; wide?: boolean }[] = [
    { label: 'Beranda', path: '/' },
    { label: 'Keunggulan', path: '/#keunggulan', section: 'keunggulan', wide: true },
    { label: 'Fitur', path: '/#fitur', section: 'fitur', wide: true },
    // Katalog & Paket menggulir ke ringkasannya di beranda; halaman lengkapnya
    // (/template, /harga) tetap dibuka dari tombol "Lihat semua" di section tersebut.
    { label: 'Katalog Desain', path: '/template', section: 'katalog' },
    { label: 'Paket & Biaya', path: '/harga', section: 'harga' },
    { label: 'FAQ', path: '/#faq', section: 'faq', wide: true },
    // Dasbor tidak di sini: sudah ada di menu profil (kanan atas) setelah masuk.
  ];

  const isLinkActive = (path: string, section?: SectionId) => {
    if (section) {
      if (location.pathname === '/') return activeSection === section;
      // Di halaman lengkap katalog/harga, menu yang sesuai tetap disorot.
      return !path.startsWith('/#') && location.pathname.startsWith(path);
    }
    if (path === '/') {
      return location.pathname === '/' && (activeSection === 'beranda' || activeSection === null);
    }
    return location.pathname === path;
  };

  const handleNavClick = (path: string, e: React.MouseEvent, section?: SectionId) => {
    setIsMobileMenuOpen(false);

    if (section) {
      e.preventDefault();
      if (location.pathname === '/') {
        document.getElementById(section)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setActiveSection(section);
      } else {
        navigate('/', { state: { scrollTo: section } });
      }
      return;
    }

    if (path === '/' && location.pathname === '/') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setActiveSection('beranda');
      return;
    }
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-500 ${
        scrolled || isMobileMenuOpen
          ? 'bg-[#FFFDF9]/90 backdrop-blur-xl border-b border-[#EBE0D3] shadow-[0_8px_24px_-18px_rgba(43, 26, 17,0.25)]'
          : 'bg-[#FFFDF9]/0 border-b border-transparent'
      }`}
    >
      <div className={`max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between transition-all duration-500 ${scrolled ? 'h-16' : 'h-18'}`}>
        {/* Brand Logo */}
        <Link to="/" onClick={(e) => handleNavClick('/', e)} className="group shrink-0">
          <BrandLogo size="md" variant="light" />
        </Link>

        {/* Desktop Navigation: pill terpusat dengan indikator yang bergeser */}
        <nav className="hidden md:flex items-center gap-1 p-1 rounded-full bg-white/80 border border-[#EBE0D3] text-[13px] font-semibold">
          {navLinks.map((link) => {
            const active = isLinkActive(link.path, link.section);
            return (
              <Link
                key={link.path}
                to={link.section ? '/' : link.path}
                onClick={(e) => handleNavClick(link.path, e, link.section)}
                aria-current={active ? (link.section ? 'location' : 'page') : undefined}
                className={`relative px-3.5 py-2 rounded-full transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B2418] ${
                  link.wide ? 'hidden lg:inline-flex' : 'inline-flex'
                } ${active ? 'text-[#3B2418]' : 'text-[#7A6455] hover:text-[#3B2418]'}`}
              >
                {active && (
                  <motion.span
                    layoutId="navActivePill"
                    className="absolute inset-0 rounded-full bg-[#FCEBDD] border border-[#EBE0D3]"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
                <span className="relative z-10">{link.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Desktop Action Button */}
        <div className="hidden md:flex items-center">
          {user ? (
            <AccountMenu user={user} />
          ) : (
          <Link
            to="/masuk"
            className="group inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#3B2418] hover:bg-[#2E1C12] text-[#FCF6EE] text-[13px] font-medium transition-all duration-300 min-h-[38px]"
          >
            <span>Masuk</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#F7C9A3] transition-transform duration-300 group-hover:translate-x-0.5" />
          </Link>
          )}
        </div>

        {/* Mobile Hamburger Button */}
        <button
          type="button"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="md:hidden min-w-[44px] min-h-[44px] p-2.5 rounded-full text-[#3B2418] hover:bg-[#FCEBDD] transition-colors cursor-pointer flex items-center justify-center"
          aria-label={isMobileMenuOpen ? 'Tutup navigasi' : 'Buka navigasi'}
          aria-expanded={isMobileMenuOpen}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={isMobileMenuOpen ? 'close' : 'open'}
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </motion.span>
          </AnimatePresence>
        </button>
      </div>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            key="mobile-menu"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="md:hidden overflow-hidden"
          >
            <motion.div
              className="px-4 pt-2 pb-6 space-y-1"
              initial="hidden"
              animate="show"
              variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05, delayChildren: 0.05 } } }}
            >
              {navLinks.map((link) => {
                const active = isLinkActive(link.path, link.section);
                return (
                  <motion.div
                    key={link.path}
                    variants={{ hidden: { opacity: 0, x: -12 }, show: { opacity: 1, x: 0 } }}
                  >
                    <Link
                      to={link.section ? '/' : link.path}
                      onClick={(e) => {
                        handleNavClick(link.path, e, link.section);
                        setIsMobileMenuOpen(false);
                      }}
                      className={`px-4 py-3 rounded-2xl text-sm font-semibold transition-colors min-h-[48px] flex items-center ${
                        active ? 'bg-[#FCEBDD] text-[#3B2418]' : 'text-[#7A6455] hover:bg-[#FCF6EE]'
                      }`}
                    >
                      {link.label}
                    </Link>
                  </motion.div>
                );
              })}

              <motion.div
                variants={{ hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } }}
                className="pt-3 mt-2 border-t border-[#EBE0D3]"
              >
                {user ? (
                  <div className="space-y-1">
                    <div className="flex items-center gap-3 px-4 py-2">
                      <span className="w-9 h-9 rounded-full bg-[#3B2418] text-[#FCF6EE] text-xs uppercase flex items-center justify-center shrink-0">
                        {initials(user.nama)}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm text-[#2B1A11] truncate">{user.nama}</p>
                        <p className="text-xs text-[#7A6455] truncate">{user.email}</p>
                      </div>
                    </div>
                    <Link
                      to={user.peran === 'admin' ? '/admin' : '/app'}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={`${MENU_ITEM} min-h-[48px] !px-4 !text-sm`}
                    >
                      <LayoutDashboard className="w-4 h-4 text-[#3B2418]" />
                      {user.peran === 'admin' ? 'Panel Admin' : 'Dasbor Saya'}
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        logout();
                      }}
                      className={`${MENU_ITEM} min-h-[48px] !px-4 !text-sm !text-[#3B2418]`}
                    >
                      <LogOut className="w-4 h-4" />
                      Keluar
                    </button>
                  </div>
                ) : (
                <Link
                  to="/masuk"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full py-3 px-4 rounded-full text-sm font-medium text-[#FCF6EE] bg-[#3B2418] hover:bg-[#2E1C12] transition-all min-h-[48px] flex items-center justify-center gap-2"
                >
                  <span>Masuk</span>
                  <ArrowRight className="w-4 h-4 text-[#F7C9A3]" />
                </Link>
                )}
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
