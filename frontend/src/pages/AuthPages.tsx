import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, KeyRound } from 'lucide-react';
import { dataLayer } from '../lib/dataLayer';
import { startInvitationPath } from '../lib/flow';
import { Button, Input, useToast } from '../components/ui';
import { BrandLogo } from '../legacy/components/BrandLogo';
import { TiltCard3D } from '../components/three-d';

/** Hanya izinkan redirect internal (mencegah open redirect ke situs lain). */
function safeRedirect(value: string | null): string | null {
  return value && value.startsWith('/') && !value.startsWith('//') ? value : null;
}

/** Tujuan setelah masuk/daftar: redirect eksplisit > template dipilih > dasbor. */
function nextPath(params: URLSearchParams, isAdmin = false): string {
  const redirect = safeRedirect(params.get('redirect'));
  if (redirect) return redirect;
  const template = params.get('template');
  if (template) return startInvitationPath(template);
  return isAdmin ? '/admin' : '/app';
}

const primaryBtn =
  '!bg-[#850F37] hover:!bg-[#700C2E] !text-white rounded-xl min-h-[44px] font-medium shadow-2xs';

const AuthCard: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="min-h-[calc(100vh-14rem)] flex items-center justify-center px-4 py-10 sm:py-14">
    <TiltCard3D maxTiltDeg={3} className="w-full max-w-md">
      <div className="rounded-3xl bg-white border border-[#F5D9E5] p-6 sm:p-8 space-y-6 shadow-xs w-full">{children}</div>
    </TiltCard3D>
  </div>
);

const AuthHeader: React.FC<{ title: string; subtitle: string }> = ({ title, subtitle }) => (
  <div className="flex flex-col items-center text-center space-y-2">
    <Link to="/" className="hover:opacity-90 transition-opacity pb-1">
      <BrandLogo size="md" variant="light" />
    </Link>
    <h1 className="font-display text-2xl font-semibold text-[#300715]">{title}</h1>
    <p className="text-xs text-[#784453] max-w-xs mx-auto leading-relaxed">{subtitle}</p>
  </div>
);

const ErrorBox: React.FC<{ message: string | null }> = ({ message }) =>
  message ? (
    <div role="alert" className="p-3 rounded-xl bg-danger/10 border border-danger/30 text-xs text-danger font-medium">
      {message}
    </div>
  ) : null;

/** Teks penjelas bila pengguna datang dari tombol "Pakai template". */
function contextHint(params: URLSearchParams): string | null {
  const redirect = params.get('redirect') || '';
  if (params.get('template') || redirect.includes('buat=')) {
    return 'Masuk atau daftar dulu supaya undangan Anda tersimpan. Setelah itu Anda langsung diarahkan ke pembuatan undangan.';
  }
  return null;
}

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();

  const [screen, setScreen] = useState<'login' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const hint = contextHint(searchParams);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    try {
      const user = await dataLayer.loginWithEmail(email.trim(), password);
      showToast({ judul: `Selamat datang, ${user.nama}!`, tipe: 'success' });
      navigate(nextPath(searchParams, user.peran === 'admin'), { replace: true });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal masuk ke akun.');
    } finally {
      setLoading(false);
    }
  };

  const registerLink = `/daftar${searchParams.toString() ? `?${searchParams.toString()}` : ''}`;

  if (screen === 'forgot') {
    return (
      <AuthCard>
        <button
          type="button"
          onClick={() => setScreen('login')}
          className="text-xs font-medium text-[#784453] hover:text-[#850F37] inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke halaman masuk</span>
        </button>
        <div className="w-11 h-11 rounded-2xl bg-[#F5D9E5] text-[#850F37] flex items-center justify-center">
          <KeyRound className="w-5 h-5" />
        </div>
        <div className="space-y-2">
          <h2 className="font-display text-2xl font-semibold text-[#300715]">Lupa Kata Sandi</h2>
          <p className="text-sm text-[#784453] leading-relaxed">
            Untuk saat ini pemulihan kata sandi dibantu oleh tim kami. Kirim email dari alamat yang terdaftar ke{' '}
            <a href="mailto:halo@undangin.id" className="font-semibold text-[#850F37] hover:underline">
              halo@undangin.id
            </a>{' '}
            dan kami akan membantu mengatur ulang akun Anda.
          </p>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard>
      <AuthHeader
        title="Masuk ke Akun Anda"
        subtitle="Kelola undangan pernikahan digital, daftar tamu, RSVP, dan ucapan dalam satu tempat."
      />
      {hint && <p className="rounded-xl bg-[#FFF5F0] border border-[#F5D9E5] p-3 text-xs text-[#784453]">{hint}</p>}

      <form onSubmit={handleLogin} className="space-y-4">
        <ErrorBox message={errorMsg} />
        <Input
          label="Alamat Email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="nama@email.com"
        />
        <div className="space-y-1">
          <Input
            label="Kata Sandi"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={() => setScreen('forgot')}
              className="text-xs font-medium text-[#850F37] hover:underline cursor-pointer"
            >
              Lupa kata sandi?
            </button>
          </div>
        </div>
        <Button type="submit" fullWidth size="lg" loading={loading} className={primaryBtn}>
          Masuk
        </Button>
      </form>

      <p className="text-xs text-center text-[#784453]">
        Belum punya akun?{' '}
        <Link to={registerLink} className="text-[#850F37] font-semibold hover:underline">
          Daftar gratis
        </Link>
      </p>
    </AuthCard>
  );
};

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();

  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const hint = contextHint(searchParams);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (password.length < 8) {
      setErrorMsg('Kata sandi minimal 8 karakter.');
      return;
    }
    setLoading(true);
    try {
      const user = await dataLayer.registerAccount({ nama: nama.trim(), email: email.trim(), password });
      showToast({ judul: 'Akun berhasil dibuat', deskripsi: `Selamat datang, ${user.nama}!`, tipe: 'success' });
      const target = nextPath(searchParams);
      // Pengguna baru tanpa tujuan khusus langsung diajak membuat undangan pertama.
      navigate(target === '/app' ? '/app?buat=' : target, { replace: true });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal membuat akun.');
    } finally {
      setLoading(false);
    }
  };

  const loginLink = `/masuk${searchParams.toString() ? `?${searchParams.toString()}` : ''}`;

  return (
    <AuthCard>
      <AuthHeader
        title="Daftar & Buat Undangan"
        subtitle="Gratis untuk mulai mendesain. Anda baru membayar saat siap menerbitkan undangan."
      />
      {hint && <p className="rounded-xl bg-[#FFF5F0] border border-[#F5D9E5] p-3 text-xs text-[#784453]">{hint}</p>}

      <form onSubmit={handleRegister} className="space-y-4">
        <ErrorBox message={errorMsg} />
        <Input
          label="Nama Anda"
          required
          autoComplete="name"
          value={nama}
          onChange={(e) => setNama(e.target.value)}
          placeholder="Contoh: Laras Ayuningtyas"
        />
        <Input
          label="Alamat Email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="nama@email.com"
        />
        <Input
          label="Kata Sandi"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          helperText="Minimal 8 karakter"
        />
        <Button type="submit" fullWidth size="lg" loading={loading} className={primaryBtn}>
          Buat Akun
        </Button>
      </form>

      <p className="text-xs text-center text-[#784453]">
        Sudah punya akun?{' '}
        <Link to={loginLink} className="text-[#850F37] font-semibold hover:underline">
          Masuk di sini
        </Link>
      </p>
    </AuthCard>
  );
};
