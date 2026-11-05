import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Home, LayoutGrid } from 'lucide-react';
import { Button } from '../components/ui';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-lg w-full bg-[#FFFFFF] border border-[#F5D9E5] rounded-3xl p-8 sm:p-10 text-center shadow-xs space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-[#FFF9E8] text-[#850F37] border border-[#F5D9E5] flex items-center justify-center mx-auto">
          <Compass className="w-7 h-7 text-[#850F37]" aria-hidden="true" />
        </div>

        <div className="space-y-1.5">
          <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-[#850F37] bg-[#FFF9E8] px-2.5 py-0.5 rounded-full border border-[#F5D9E5]">
            Kesalahan 404
          </span>
          <h1 className="font-['Cormorant_Garamond'] text-2xl sm:text-3xl font-semibold text-[#300715] tracking-tight leading-snug">
            Halaman Tidak Ditemukan
          </h1>
          <p className="text-xs sm:text-[13px] text-[#784453] leading-relaxed max-w-sm mx-auto font-normal">
            Maaf, tautan yang Anda tuju sudah berpindah, salah ketik, atau tidak lagi tersedia.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-1">
          <Link to="/" className="w-full sm:w-auto">
            <Button
              variant="primary"
              className="w-full sm:w-auto !bg-[#850F37] hover:!bg-[#700C2E] !text-[#FFF9E8] rounded-xl min-h-[44px] text-xs font-medium shadow-2xs"
            >
              <Home className="w-4 h-4 text-[#FFF9E8]" aria-hidden="true" />
              <span>Kembali ke Beranda</span>
            </Button>
          </Link>
          <Link to="/template" className="w-full sm:w-auto">
            <Button
              variant="outline"
              className="w-full sm:w-auto border-[#F5D9E5] !text-[#850F37] hover:!bg-[#FFF5F0] rounded-xl min-h-[44px] text-xs font-medium"
            >
              <LayoutGrid className="w-4 h-4 text-[#850F37]" aria-hidden="true" />
              <span>Lihat Katalog Template</span>
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};
export default NotFoundPage;
