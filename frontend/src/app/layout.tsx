import React from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from '../components/marketing/Navbar';
import { Footer } from '../components/marketing/Footer';

export const PlatformLayout: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-[#FFFDF9] text-[#2B1A11]">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};
