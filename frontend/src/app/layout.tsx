import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from '../components/marketing/Navbar';
import { Footer } from '../components/marketing/Footer';

/** Halaman masuk & daftar tampil pas satu layar, tanpa footer. */
const FULLSCREEN_PATHS = ['/masuk', '/daftar'];

export const PlatformLayout: React.FC = () => {
  const { pathname } = useLocation();
  const hideFooter = FULLSCREEN_PATHS.includes(pathname);
  return (
    <div className="min-h-screen flex flex-col bg-[#FFFDF9] text-[#300715]">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      {!hideFooter && <Footer />}
    </div>
  );
};
