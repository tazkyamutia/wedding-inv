import React, { useEffect, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ShieldAlert, UserCheck } from 'lucide-react';
import { User, UserRole } from '../../types';
import { dataLayer } from '../../lib/dataLayer';
import { Button, useToast } from '../ui';

export interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: UserRole;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiredRole,
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [sessionUser, setSessionUser] = useState<User | null>(() =>
    dataLayer.getSessionSync()
  );

  useEffect(() => {
    const syncAuth = () => {
      setSessionUser(dataLayer.getSessionSync());
    };
    window.addEventListener('undangin:auth-change', syncAuth);
    return () => window.removeEventListener('undangin:auth-change', syncAuth);
  }, []);

  if (!sessionUser) {
    const targetRedirect = `${location.pathname}${location.search}`;
    return <Navigate to={`/masuk?redirect=${encodeURIComponent(targetRedirect)}`} replace />;
  }

  if (requiredRole && sessionUser.peran !== requiredRole) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16">
        <div className="rounded-3xl bg-surface border border-border-warm p-8 text-center space-y-5 shadow-[var(--shadow-soft)]">
          <div className="w-12 h-12 rounded-2xl bg-rose-clay/10 text-rose-clay flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <h1 className="font-display text-2xl font-semibold text-ink">
              Halaman Khusus {requiredRole === 'admin' ? 'Administrator' : 'Pasangan'}
            </h1>
            <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
              Saat ini Anda masuk sebagai <strong>{sessionUser.nama}</strong> (peran:{' '}
              <span className="uppercase font-semibold">{sessionUser.peran}</span>). Untuk membuka
              halaman ini, silakan beralih ke akun {requiredRole}.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/app')}
            >
              Ke Dasbor Pasangan
            </Button>
            <Button
              type="button"
              leftIcon={<UserCheck className="w-4 h-4" />}
              onClick={async () => {
                const switched = await dataLayer.loginDemoAccount(
                  requiredRole === 'admin' ? 'admin' : 'pasangan'
                );
                setSessionUser(switched);
                showToast({
                  judul: `Beralih ke akun ${switched.nama}`,
                  deskripsi: `Peran aktif: ${switched.peran.toUpperCase()}`,
                  tipe: 'success',
                });
              }}
            >
              Masuk Akun Demo {requiredRole === 'admin' ? 'Admin' : 'Pasangan'} (1-Klik)
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
