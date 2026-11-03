import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Home, LayoutGrid } from 'lucide-react';
import { Button } from '../components/ui';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-lg w-full bg-white border border-stone-200/80 rounded-3xl p-8 sm:p-10 text-center shadow-sm space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-800 flex items-center justify-center mx-auto">
          <Compass className="w-8 h-8" aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <span className="inline-block text-xs font-semibold uppercase tracking-widest text-amber-800">
            Kesalahan 404
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-stone-900">
            Halaman tidak ditemukan
          </h1>
          <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
            Maaf, tautan yang Anda tuju sudah berpindah, salah ketik, atau tidak lagi tersedia.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link to="/" className="w-full sm:w-auto">
            <Button variant="primary" className="w-full sm:w-auto">
              <Home className="w-4 h-4" aria-hidden="true" />
              Kembali ke Beranda
            </Button>
          </Link>
          <Link to="/template" className="w-full sm:w-auto">
            <Button variant="outline" className="w-full sm:w-auto">
              <LayoutGrid className="w-4 h-4" aria-hidden="true" />
              Lihat Katalog Template
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};
export default NotFoundPage;
