import React, { Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { PlatformLayout } from './layout';
import { UserLayout } from './UserLayout';
import { ProtectedRoute } from '../components/auth/ProtectedRoute';
import { Skeleton } from '../components/ui';
import { LegacyShell } from '../legacy/LegacyShell';
import { dataLayer } from '../lib/dataLayer';
import { AUTH_EVENT } from '../lib/api';

/**
 * Akun admin langsung diarahkan ke panel admin, bukan halaman publik/pengguna.
 * Ikut memantau perubahan sesi: bila cache lokal masih menyimpan peran lama dan
 * refreshSession baru memperbaruinya menjadi admin, pengalihan tetap terjadi.
 */
const AdminToPanel: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const [isAdmin, setIsAdmin] = useState(() => dataLayer.getSessionSync()?.peran === 'admin');
  useEffect(() => {
    const sync = () => setIsAdmin(dataLayer.getSessionSync()?.peran === 'admin');
    window.addEventListener(AUTH_EVENT, sync);
    return () => window.removeEventListener(AUTH_EVENT, sync);
  }, []);
  return isAdmin ? <Navigate to="/admin" replace /> : <>{children ?? <Outlet />}</>;
};

// Route-level code splitting for optimal initial bundle size & fast LCP
const LegacyLanding = React.lazy(() =>
  import('../legacy/pages/LandingPage').then((m) => ({ default: m.LandingPage }))
);
const RedirectToWorkspace: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  return <Navigate to={`/app/undangan/${id}/kelola`} replace />;
};
/**
 * Skala UI ringkas untuk layar desktop (lihat `html.ui-compact` di index.css).
 * Halaman undangan & pratinjau template layar penuh dikecualikan agar desain
 * undangan tetap tampil sesuai ukuran aslinya.
 */
const FULL_INVITATION_ROUTE = /^\/(u|s|template|premium)\//;
const CompactUiScope: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    document.documentElement.classList.toggle('ui-compact', !FULL_INVITATION_ROUTE.test(pathname));
  }, [pathname]);
  return null;
};

/** Tautan bagikan /s/<slug>?to=... yang disajikan frontend → halaman undangan publik. */
const RedirectShareLink: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { search } = useLocation();
  return <Navigate to={`/u/${slug}${search}`} replace />;
};
const CatalogPage = React.lazy(() =>
  import('../pages/CatalogPage').then((m) => ({ default: m.CatalogPage }))
);
const TemplateDetailPage = React.lazy(() =>
  import('../pages/TemplateDetailPage').then((m) => ({ default: m.TemplateDetailPage }))
);
const PricingPage = React.lazy(() =>
  import('../pages/PricingPage').then((m) => ({ default: m.PricingPage }))
);
const PublicInvitationPage = React.lazy(() =>
  import('../pages/PublicInvitationPage').then((m) => ({ default: m.PublicInvitationPage }))
);
const InvitationEditorPage = React.lazy(() =>
  import('../pages/InvitationEditorPage').then((m) => ({ default: m.InvitationEditorPage }))
);
// Satu komponen untuk /masuk dan /daftar agar pindah tab tidak memasang ulang halaman.
const AuthPage = React.lazy(() =>
  import('../pages/AuthPages').then((m) => ({ default: m.AuthPage }))
);
const ResetPasswordPage = React.lazy(() =>
  import('../pages/AuthPages').then((m) => ({ default: m.ResetPasswordPage }))
);
const DashboardPage = React.lazy(() =>
  import('../pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const InvitationWorkspacePage = React.lazy(() =>
  import('../pages/InvitationWorkspacePage').then((m) => ({ default: m.InvitationWorkspacePage }))
);
const CheckoutPage = React.lazy(() =>
  import('../pages/CheckoutPage').then((m) => ({ default: m.CheckoutPage }))
);
const HelpPage = React.lazy(() =>
  import('../pages/HelpPage').then((m) => ({ default: m.HelpPage }))
);
const AdminPage = React.lazy(() =>
  import('../pages/AdminPage').then((m) => ({ default: m.AdminPage }))
);
// Hanya dev: di build produksi bernilai null sehingga halaman ikut dibuang dari bundel.
const Dev3DPage = import.meta.env.DEV
  ? React.lazy(() => import('../pages/Dev3DPage').then((m) => ({ default: m.Dev3DPage })))
  : null;
const SekarKencanaPage = React.lazy(() =>
  import('../pages/SekarKencanaPage').then((m) => ({ default: m.SekarKencanaPage }))
);
const DesaBahagiaPage = React.lazy(() =>
  import('../pages/DesaBahagiaPage').then((m) => ({ default: m.DesaBahagiaPage }))
);
const NotFoundPage = React.lazy(() =>
  import('../pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

const RouteLoadingFallback: React.FC = () => (
  <div className="max-w-5xl mx-auto px-4 py-12 space-y-6" aria-busy="true" aria-label="Memuat halaman">
    <Skeleton className="h-10 w-64 rounded-2xl" />
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <Skeleton className="h-56 w-full rounded-2xl" />
      <Skeleton className="h-56 w-full rounded-2xl" />
      <Skeleton className="h-56 w-full rounded-2xl" />
    </div>
  </div>
);

export const AppRouter: React.FC = () => {
  return (
    <BrowserRouter>
      <CompactUiScope />
      <Suspense fallback={<RouteLoadingFallback />}>
        <Routes>
          {/* Rute Beranda dan Dasbor Legacy (membawa Navbar/Footer sendiri, dibungkus LegacyShell) */}
          <Route
            path="/"
            element={
              <AdminToPanel>
                <LegacyShell>
                  <LegacyLanding />
                </LegacyShell>
              </AdminToPanel>
            }
          />
          {/* Tautan lama: dasbor statis diganti dasbor yang terhubung ke backend */}
          <Route path="/dashboard" element={<Navigate to="/app" replace />} />
          <Route path="/app/undangan/:id" element={<RedirectToWorkspace />} />

          {/* Rute undangan publik, editor layar penuh, & panel admin dengan sidebar khusus */}
          <Route path="/u/:slug" element={<PublicInvitationPage />} />
          <Route path="/s/:slug" element={<RedirectShareLink />} />
          {/* Pratinjau template layar penuh — sengaja di luar PlatformLayout (tanpa Navbar/Footer) */}
          <Route path="/template/:slug" element={<TemplateDetailPage />} />
          {/* Template premium beranimasi 2D (pratinjau mandiri, nama tamu via ?to=) */}
          <Route path="/premium/sekar-kencana" element={<SekarKencanaPage />} />
          {/* Template premium desa isometrik 3D yang bisa dijelajahi */}
          <Route path="/premium/desa-bahagia" element={<DesaBahagiaPage />} />
          <Route
            path="/app/undangan/:id/editor"
            element={
              <ProtectedRoute>
                <InvitationEditorPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminPage />
              </ProtectedRoute>
            }
          />

          {/* Ruang pengguna: sidebar menu + lonceng notifikasi (lihat UserLayout) */}
          <Route
            element={
              <ProtectedRoute>
                <AdminToPanel>
                  <UserLayout />
                </AdminToPanel>
              </ProtectedRoute>
            }
          >
            <Route path="/app" element={<DashboardPage view="ringkasan" />} />
            <Route path="/app/paket" element={<DashboardPage view="paket" />} />
            <Route path="/app/transaksi" element={<DashboardPage view="transaksi" />} />
            <Route path="/app/undangan" element={<DashboardPage view="undangan" />} />
            <Route path="/app/undangan/:id/kelola" element={<InvitationWorkspacePage />} />
            <Route path="/app/checkout/:orderId" element={<CheckoutPage />} />
            <Route path="/app/katalog" element={<CatalogPage embedded />} />
            <Route path="/app/bantuan" element={<HelpPage />} />
          </Route>

          {/* Rute platform dengan Navbar & Footer */}
          <Route element={<PlatformLayout />}>
            <Route path="/template" element={<AdminToPanel><CatalogPage /></AdminToPanel>} />
            <Route path="/harga" element={<AdminToPanel><PricingPage /></AdminToPanel>} />
            <Route path="/masuk" element={<AuthPage />} />
            <Route path="/daftar" element={<AuthPage />} />
            <Route path="/lupa-sandi" element={<AuthPage />} />
            <Route path="/reset-sandi" element={<ResetPasswordPage />} />
            {/* Halaman uji 3D khusus pengembang: tidak didaftarkan di build produksi */}
            {Dev3DPage && <Route path="/dev/3d" element={<Dev3DPage />} />}

            {/* Halaman 404 */}
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
};
