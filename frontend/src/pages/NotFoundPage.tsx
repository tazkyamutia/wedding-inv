import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Home, LayoutGrid } from 'lucide-react';
import { Button } from '../components/ui';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-lg w-full bg-[#FFFFFF] border border-[#EBE0D3] rounded-3xl p-8 sm:p-10 text-center shadow-xs space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-[#FCF6EE] text-[#3B2418] border border-[#EBE0D3] flex items-center justify-center mx-auto">
          <Compass className="w-7 h-7 text-[#3B2418]" aria-hidden="true" />
        </div>

        <div className="space-y-1.5">
          <span className="inline-block text-[11px] font-medium uppercase tracking-wider text-[#3B2418] bg-[#FCF6EE] px-2.5 py-0.5 rounded-full border border-[#EBE0D3]">
            Kesalahan 404
          </span>
          <h1 className="type-title text-[#2B1A11]">
            Halaman Tidak Ditemukan
          </h1>
          <p className="type-lead text-[#7A6455] max-w-sm mx-auto">
            Maaf, tautan yang Anda tuju sudah berpindah, salah ketik, atau tidak lagi tersedia.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-1">
          <Link to="/" className="w-full sm:w-auto">
            <Button
              variant="primary"
              className="w-full sm:w-auto !bg-[#3B2418] hover:!bg-[#2E1C12] !text-[#FCF6EE] rounded-xl min-h-[44px] text-xs font-medium shadow-2xs"
            >
              <Home className="w-4 h-4 text-[#FCF6EE]" aria-hidden="true" />
              <span>Kembali ke Beranda</span>
            </Button>
          </Link>
          <Link to="/template" className="w-full sm:w-auto">
            <Button
              variant="outline"
              className="w-full sm:w-auto border-[#EBE0D3] !text-[#3B2418] hover:!bg-[#FCEBDD] rounded-xl min-h-[44px] text-xs font-medium"
            >
              <LayoutGrid className="w-4 h-4 text-[#3B2418]" aria-hidden="true" />
              <span>Lihat Katalog Template</span>
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};
export default NotFoundPage;
