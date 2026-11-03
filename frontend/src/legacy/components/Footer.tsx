import React from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Mail, Phone, MapPin, ShieldCheck, Clock, Heart } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { APP_CONFIG } from '../data/constants';
import { Toggle3D } from '../../components/three-d/Toggle3D';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#2B0512] text-[#FFF9E8] pt-16 pb-12 border-t border-[#5E0824]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-[#5E0824]">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-3.5">
            <Link to="/">
              <BrandLogo size="lg" variant="dark" />
            </Link>
            <p className="text-xs text-[#F5D9E5]/90 max-w-sm leading-relaxed">
              Platform pembuatan undangan pernikahan online yang rapi, elegan, dan 100% bebas iklan. Memudahkan calon pengantin membagikan momen bahagia dengan tautan personal WhatsApp.
            </p>
            <div className="pt-1 flex items-center gap-3">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-full bg-[#5E0824] hover:bg-[#850F37] flex items-center justify-center text-[#FDBEC0] transition-colors"
                aria-label="Instagram Undangin"
              >
                <Instagram className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://wa.me/6281234567890"
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-full bg-[#5E0824] hover:bg-[#850F37] flex items-center justify-center text-[#FDBEC0] transition-colors"
                aria-label="WhatsApp CS Undangin"
              >
                <Phone className="w-3.5 h-3.5" />
              </a>
              <a
                href="mailto:halo@undangin.id"
                className="w-8 h-8 rounded-full bg-[#5E0824] hover:bg-[#850F37] flex items-center justify-center text-[#FDBEC0] transition-colors"
                aria-label="Email Undangin"
              >
                <Mail className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-[11px] uppercase tracking-[0.16em] font-sans font-semibold text-[#FDBEC0]">
              Koleksi Desain
            </h4>
            <ul className="space-y-2 text-xs text-[#F5D9E5]/80">
              <li>
                <Link to="/template" className="hover:text-white transition-colors">
                  Katalog Template
                </Link>
              </li>
              <li>
                <Link to="/template?kategori=Floral+%26+Elegan" className="hover:text-white transition-colors">
                  Amoresa The Seasons
                </Link>
              </li>
              <li>
                <Link to="/template?kategori=Minimalis" className="hover:text-white transition-colors">
                  Minimalist Editorial
                </Link>
              </li>
              <li>
                <Link to="/template?kategori=Adat+Nusantara" className="hover:text-white transition-colors">
                  Adat Nusantara Royal
                </Link>
              </li>
              <li>
                <Link to="/harga" className="hover:text-white transition-colors">
                  Paket &amp; Harga
                </Link>
              </li>
            </ul>
          </div>

          {/* Fitur Utama */}
          <div className="space-y-3">
            <h4 className="text-[11px] uppercase tracking-[0.16em] font-sans font-semibold text-[#FDBEC0]">
              Fitur Platform
            </h4>
            <ul className="space-y-2 text-xs text-[#F5D9E5]/80">
              <li>RSVP &amp; Buku Tamu Online</li>
              <li>Amplop Digital &amp; QRIS</li>
              <li>WhatsApp Blast 1-Klik</li>
              <li>Pilihan Musik Latar</li>
              <li>Navigasi Peta Google Maps</li>
              <li>
                <Link to="/dashboard" className="text-[#FDBEC0] hover:underline font-medium">
                  Dasbor Manajemen Tamu →
                </Link>
              </li>
            </ul>
          </div>

          {/* Kontak & Layanan */}
          <div className="space-y-3">
            <h4 className="text-[11px] uppercase tracking-[0.16em] font-sans font-semibold text-[#FDBEC0]">
              Bantuan &amp; CS
            </h4>
            <div className="space-y-2 text-xs text-[#F5D9E5]/80 leading-relaxed">
              <p className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#FDBEC0] shrink-0 mt-0.5" />
                <span>Bandung &amp; Jakarta, Indonesia</span>
              </p>
              <p className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-[#FDBEC0] shrink-0" />
                <span>Layanan Setiap Hari 08.00 - 22.00 WIB</span>
              </p>
              <p className="flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-[#FDBEC0] shrink-0" />
                <span>100% Bebas Iklan &amp; Aman</span>
              </p>
            </div>
          </div>
        </div>

        {/* Bottom copyright & 3D Toggle */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#F5D9E5]/60">
          <p>
            &copy; {new Date().getFullYear()} {APP_CONFIG.BRAND_NAME} Atelier. Hak Cipta Dilindungi Undang-Undang.
          </p>
          <div className="flex items-center gap-6">
            <Toggle3D className="!bg-[#5E0824] !border-[#850F37] !text-[#FFF9E8] hover:!border-[#FDBEC0]/60" />
            <span>Syarat &amp; Ketentuan</span>
            <span>Kebijakan Privasi</span>
            <span>Bantuan Pelanggan</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
