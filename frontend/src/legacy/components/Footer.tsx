import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Mail, Phone } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { APP_CONFIG } from '../data/constants';
import { Modal } from './Modal';
import { CONTACT, hasAnyContact } from '../../lib/contactConfig';

export const Footer: React.FC = () => {
  const [activeModal, setActiveModal] = useState<'terms' | 'privacy' | null>(null);

  return (
    <footer className="bg-[#1C020B] text-[#FCF6EE] py-8 sm:py-9 border-t border-[#380616]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Row: Minimalist Atelier Branding & Quick Contacts */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-5 text-center sm:text-left">
          {/* Brand Info */}
          <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4">
            <Link to="/" className="inline-block">
              <BrandLogo size="md" variant="on-wine" withTagline={false} />
            </Link>
            <span className="hidden sm:inline text-[#24150D]">•</span>
            <p className="text-xs text-[#EBE0D3]/80 font-normal">
              Atelier undangan pernikahan digital editorial • 100% Bebas Iklan
            </p>
          </div>

          {/* Social Channels: dari VITE_CONTACT_*; yang belum diisi disembunyikan */}
          {hasAnyContact && (
            <div className="flex items-center gap-3 text-[#F7C9A3]">
              {CONTACT.instagramUrl && (
                <a
                  href={CONTACT.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors p-1"
                  aria-label="Instagram Sakralin"
                >
                  <Instagram className="w-4 h-4" />
                </a>
              )}
              {CONTACT.whatsappUrl && (
                <a
                  href={CONTACT.whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors p-1"
                  aria-label="WhatsApp CS Sakralin"
                >
                  <Phone className="w-4 h-4" />
                </a>
              )}
              {CONTACT.emailUrl && (
                <a
                  href={CONTACT.emailUrl}
                  className="hover:text-white transition-colors p-1"
                  aria-label="Email Resmi Sakralin"
                >
                  <Mail className="w-4 h-4" />
                </a>
              )}
            </div>
          )}
        </div>

        {/* Quiet Sub-bar: Copyright & Policies */}
        <div className="mt-6 pt-5 border-t border-[#1A0F09] flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#EBE0D3]/65">
          <p>
            &copy; {new Date().getFullYear()} {APP_CONFIG.BRAND_NAME} Atelier. Hak Cipta Dilindungi Undang-Undang.
          </p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveModal('terms')}
              className="tap-target hover:text-[#FCF6EE] transition-colors cursor-pointer"
            >
              Syarat &amp; Ketentuan
            </button>
            <span className="text-[#24150D]">•</span>
            <button
              type="button"
              onClick={() => setActiveModal('privacy')}
              className="tap-target hover:text-[#FCF6EE] transition-colors cursor-pointer"
            >
              Kebijakan Privasi
            </button>
          </div>
        </div>
      </div>

      {/* Lightweight Modals for Terms & Privacy */}
      <Modal
        isOpen={activeModal === 'terms'}
        onClose={() => setActiveModal(null)}
        title="Syarat & Ketentuan Layanan"
        subtitle="Transparansi & Komitmen Bebas Iklan"
      >
        <div className="space-y-3 text-xs text-[#4A4A48] leading-relaxed">
          <p>
            <strong>1. Bebas Iklan:</strong> Sakralin menjamin seluruh undangan Anda bebas dari banner promosi pihak ketiga dan video sponsor.
          </p>
          <p>
            <strong>2. 0% Potongan Hadiah:</strong> Seluruh amplop digital dan transfer masuk 100% langsung ke rekening bank atau QRIS pribadi calon pengantin tanpa potongan platform.
          </p>
          <p>
            <strong>3. Masa Aktif:</strong> Undangan aktif sesuai paket yang dipilih (3 bulan, 1 tahun, atau selamanya) dengan data arsip yang aman.
          </p>
        </div>
      </Modal>

      <Modal
        isOpen={activeModal === 'privacy'}
        onClose={() => setActiveModal(null)}
        title="Kebijakan Privasi"
        subtitle="Perlindungan Data Calon Pengantin & Tamu"
      >
        <div className="space-y-3 text-xs text-[#4A4A48] leading-relaxed">
          <p>
            <strong>1. Privasi Kontak:</strong> Nama dan nomor WhatsApp tamu Anda hanya digunakan untuk kebutuhan pengiriman undangan Anda dan tidak pernah diperjualbelikan kepada pihak ketiga.
          </p>
          <p>
            <strong>2. Tanpa Pelacak Iklan:</strong> Tidak ada cookie pelacak iklan komersial pihak ketiga yang disematkan pada undangan Anda.
          </p>
        </div>
      </Modal>
    </footer>
  );
};
