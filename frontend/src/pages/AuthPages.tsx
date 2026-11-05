import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Box,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  MailCheck,
  ShieldCheck,
  Sparkles,
  Star,
  UserCheck,
} from 'lucide-react';
import { dataLayer } from '../lib/dataLayer';
import { Button, Modal, SafeImage, useToast } from '../components/ui';
import { BrandLogo } from '../legacy/components/BrandLogo';

type LoginScreenState = 'login' | 'forgot-password' | 'forgot-sent' | 'verify-email';

/**
 * Compact & Proportional Editorial Showcase Panel (Left Column)
 * Fits perfectly above the fold alongside the form without causing vertical scrollbars.
 */
const AuthShowcasePanel: React.FC<{
  mode: 'login' | 'register';
}> = ({ mode }) => {
  return (
    <div className="relative hidden lg:flex lg:col-span-5 flex-col justify-between p-6 xl:p-8 rounded-3xl bg-[#FFF9E8] border border-[#F5D9E5] overflow-hidden select-none">
      {/* Soft ambient lighting */}
      <div
        aria-hidden="true"
        className="absolute -top-16 -left-16 w-56 h-56 rounded-full bg-[#FDBEC0]/35 blur-2xl pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-16 -right-16 w-64 h-64 rounded-full bg-[#F5D9E5]/50 blur-2xl pointer-events-none"
      />

      {/* Top: Brand Identity */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <Link to="/" className="inline-block hover:opacity-90 transition-opacity">
          <BrandLogo size="sm" variant="light" />
        </Link>
        <span className="text-[10px] uppercase tracking-[0.2em] text-[#850F37] font-semibold bg-[#850F37]/10 px-2.5 py-0.5 rounded-full">
          Atelier
        </span>
      </div>

      {/* Center: Compact Arched Portal with Haute-Couture Portrait */}
      <div className="relative z-10 my-auto py-3 flex flex-col items-center">
        <div className="relative w-36 xl:w-40 aspect-[3/4] rounded-t-full rounded-b-2xl p-1.5 bg-white/90 border border-[#850F37]/20 shadow-[0_12px_28px_-8px_rgba(48,7,21,0.14)] group">
          <div className="w-full h-full rounded-t-full rounded-b-xl overflow-hidden bg-[#F5D9E5]/50 relative">
            <SafeImage
              src="https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=600&q=85"
              alt="Atelier Wedding Romance"
              className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#300715]/40 via-transparent to-transparent pointer-events-none" />
          </div>

          {/* Floating Curated Rating Pill */}
          <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-white/95 backdrop-blur-md px-2.5 py-0.5 rounded-full border border-[#F5D9E5] shadow-2xs flex items-center gap-1.5 whitespace-nowrap">
            <div className="flex items-center gap-0.5 text-amber-500">
              <Star className="w-3 h-3 fill-current" />
            </div>
            <span className="text-[11px] font-bold text-[#300715]">4.9</span>
            <span className="text-[#A87B8A] text-[10px]" aria-hidden="true">·</span>
            <span className="text-[10px] text-[#784453] font-medium">3.400+ Pasangan</span>
          </div>
        </div>

        {/* Poetic Headline */}
        <div className="text-center space-y-1 pt-5 max-w-xs">
          <h2 className="font-['Cormorant_Garamond'] text-lg xl:text-xl font-semibold text-[#300715] tracking-tight leading-snug">
            {mode === 'login'
              ? 'Menyulam Kisah Cinta Abadi'
              : 'Wujudkan Undangan Impian Anda'}
          </h2>
          <p className="text-[11px] text-[#784453] leading-relaxed line-clamp-2">
            {mode === 'login'
              ? 'Kelola buku tamu, RSVP real-time, dan amplop digital dalam satu dasbor eksklusif bebas iklan.'
              : 'Nikmati editor skema interaktif dengan sampul 3D WebGL dan kemudahan sebar undangan personal.'}
          </p>
        </div>
      </div>

      {/* Bottom: 3 Core Pillars */}
      <div className="relative z-10 pt-2.5 border-t border-[#F5D9E5] flex items-center justify-between text-center text-[10px] text-[#784453]">
        <span className="inline-flex items-center gap-1 font-medium">
          <Sparkles className="w-3 h-3 text-[#850F37]" />
          Bebas Iklan
        </span>
        <span className="text-[#F5D9E5]" aria-hidden="true">|</span>
        <span className="inline-flex items-center gap-1 font-medium">
          <Box className="w-3 h-3 text-[#850F37]" />
          Sampul 3D
        </span>
        <span className="text-[#F5D9E5]" aria-hidden="true">|</span>
        <span className="inline-flex items-center gap-1 font-medium">
          <ShieldCheck className="w-3 h-3 text-[#850F37]" />
          RSVP Aman
        </span>
      </div>
    </div>
  );
};

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();

  const redirect = searchParams.get('redirect') || '/app';

  const [screen, setScreen] = useState<LoginScreenState>('login');
  const [email, setEmail] = useState('laras.bima@contoh.id');
  const [password, setPassword] = useState('rahasia123');
  const [showPassword, setShowPassword] = useState(false);
  const [otpCode, setOtpCode] = useState('842910');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [googleModalOpen, setGoogleModalOpen] = useState(false);

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!email.trim() || !password.trim()) {
      setErrorMsg('Email dan kata sandi wajib diisi.');
      return;
    }
    setLoading(true);
    try {
      const user = await dataLayer.loginWithEmail(email, password);
      showToast({
        judul: `Selamat datang, ${user.nama}!`,
        deskripsi: `Berhasil masuk sebagai ${user.peran}.`,
        tipe: 'success',
      });
      navigate(user.peran === 'admin' && redirect === '/app' ? '/admin' : redirect);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal masuk ke akun.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoOneClick = async (peran: 'pasangan' | 'admin') => {
    setLoading(true);
    const user = await dataLayer.loginDemoAccount(peran);
    setLoading(false);
    showToast({
      judul: `Akun Demo ${peran === 'admin' ? 'Admin' : 'Pasangan'} Aktif`,
      deskripsi: `Masuk sebagai ${user.nama} (${user.email})`,
      tipe: 'success',
    });
    if (peran === 'admin') {
      navigate(redirect.startsWith('/admin') ? redirect : '/admin');
    } else {
      navigate(redirect);
    }
  };

  const handleSimulatedGoogleSelect = async (selectedEmail: string, peran: 'pasangan' | 'admin') => {
    setGoogleModalOpen(false);
    setLoading(true);
    const user = await dataLayer.loginDemoAccount(peran);
    setLoading(false);
    showToast({
      judul: 'Berhasil masuk dengan Google (Simulasi)',
      deskripsi: `Terhubung sebagai ${selectedEmail}`,
      tipe: 'success',
    });
    navigate(peran === 'admin' ? '/admin' : redirect);
  };

  return (
    <div className="min-h-[calc(100dvh-5rem)] flex items-center justify-center px-4 py-3 sm:py-6 relative overflow-hidden">
      {/* Background ambient lighting */}
      <div
        aria-hidden="true"
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] rounded-full bg-radial from-[#FDBEC0]/20 via-[#F5D9E5]/10 to-transparent blur-3xl pointer-events-none"
      />

      <div className="w-full max-w-4xl xl:max-w-[940px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 xl:gap-6 items-stretch relative z-10">
        {/* Left Editorial Showcase Column (Matches right card height perfectly) */}
        <AuthShowcasePanel mode="login" />

        {/* Right Form Card: Compact, Focused, Zero Scroll Required */}
        <div className="lg:col-span-7 flex flex-col justify-center">
          <div className="rounded-3xl bg-white border border-[#F5D9E5] p-5 sm:p-7 space-y-3.5 sm:space-y-4 shadow-[0_10px_35px_-8px_rgba(48,7,21,0.07)]">
            {screen === 'login' && (
              <>
                {/* Mobile-only compact logo */}
                <div className="flex lg:hidden items-center justify-between pb-0.5 border-b border-[#F5D9E5]">
                  <Link to="/" className="hover:opacity-90 transition-opacity">
                    <BrandLogo size="sm" variant="light" />
                  </Link>
                  <span className="text-[10px] uppercase tracking-wider text-[#850F37] font-semibold bg-[#850F37]/10 px-2 py-0.5 rounded-full">
                    Masuk
                  </span>
                </div>

                {/* Header Mode Switcher Tab Bar */}
                <div className="flex items-center justify-between border-b border-[#F5D9E5] pb-2">
                  <div className="flex items-center gap-3">
                    <span className="text-xs sm:text-sm font-semibold text-[#850F37] pb-1 border-b-2 border-[#850F37]">
                      Masuk ke Akun
                    </span>
                    <Link
                      to={`/daftar${redirect !== '/app' ? `?redirect=${encodeURIComponent(redirect)}` : ''}`}
                      className="text-xs sm:text-sm font-medium text-[#784453] hover:text-[#850F37] pb-1 transition-colors"
                    >
                      Daftar Baru
                    </Link>
                  </div>
                  <span className="text-[11px] text-[#A87B8A] hidden sm:inline font-serif italic">
                    Undangin Atelier
                  </span>
                </div>

                {/* Concise Heading */}
                <div className="space-y-0.5">
                  <h1 className="font-['Cormorant_Garamond'] text-xl sm:text-2xl font-semibold text-[#300715] tracking-tight leading-tight">
                    Selamat Datang Kembali
                  </h1>
                  <p className="text-[11.5px] sm:text-xs text-[#784453] leading-relaxed">
                    Masuk untuk mengelola undangan dan memantau konfirmasi kehadiran tamu.
                  </p>
                </div>

                {/* Google 1-Click Fast Button */}
                <button
                  type="button"
                  onClick={() => setGoogleModalOpen(true)}
                  className="w-full min-h-[40px] px-3.5 py-2 rounded-xl bg-[#FFFDF9] border border-[#F5D9E5] hover:border-[#850F37]/50 hover:bg-[#FFF9E8]/60 text-xs font-medium text-[#300715] flex items-center justify-center gap-2.5 transition-all cursor-pointer shadow-2xs group"
                >
                  <svg className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-hover:scale-110" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#EA4335"
                      d="M12 5c1.6 0 3 .6 4.1 1.7l3.1-3.1C17.3 1.8 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5z"
                    />
                    <path
                      fill="#4285F4"
                      d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.7z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.3 14.8c-.2-.8-.4-1.6-.4-2.5s.2-1.7.4-2.5L1.6 7C.6 9 0 11.2 0 13.5s.6 4.5 1.6 6.5l3.7-2.9z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5l-3.7 2.9C3.5 21.4 7.4 24 12 24z"
                    />
                  </svg>
                  <span>Lanjutkan dengan Google</span>
                </button>

                {/* Sleek Minimal Divider */}
                <div className="relative flex items-center py-0.5">
                  <div className="flex-grow border-t border-[#F5D9E5]" />
                  <span className="flex-shrink mx-2.5 text-[10.5px] text-[#A87B8A] tracking-wider uppercase font-medium">
                    atau email
                  </span>
                  <div className="flex-grow border-t border-[#F5D9E5]" />
                </div>

                {/* Ergonomic Form */}
                <form onSubmit={handleEmailLogin} className="space-y-3">
                  {errorMsg && (
                    <div
                      role="alert"
                      className="p-2.5 rounded-xl bg-[#FFF5F0] border border-red-200 text-xs text-red-700 font-medium flex items-center gap-2"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-red-600 shrink-0" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  {/* Email Field */}
                  <div className="space-y-1">
                    <label htmlFor="login-email" className="block text-[11px] font-medium text-[#300715]">
                      Alamat Email <span className="text-[#850F37]">*</span>
                    </label>
                    <div className="relative flex items-center">
                      <span className="absolute left-3 text-[#784453] pointer-events-none">
                        <Mail className="w-3.5 h-3.5" />
                      </span>
                      <input
                        id="login-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="nama@email.com"
                        className="w-full min-h-[40px] pl-9 pr-3.5 py-2 rounded-xl bg-white border border-[#F5D9E5] text-xs sm:text-sm text-[#300715] placeholder:text-[#A87B8A] focus:outline-none focus:border-[#850F37] focus:ring-2 focus:ring-[#850F37]/20 transition-all shadow-2xs"
                      />
                    </div>
                  </div>

                  {/* Password Field with Eye Toggle */}
                  <div className="space-y-1">
                    <label htmlFor="login-password" className="block text-[11px] font-medium text-[#300715]">
                      Kata Sandi <span className="text-[#850F37]">*</span>
                    </label>
                    <div className="relative flex items-center">
                      <span className="absolute left-3 text-[#784453] pointer-events-none">
                        <Lock className="w-3.5 h-3.5" />
                      </span>
                      <input
                        id="login-password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full min-h-[40px] pl-9 pr-10 py-2 rounded-xl bg-white border border-[#F5D9E5] text-xs sm:text-sm text-[#300715] placeholder:text-[#A87B8A] focus:outline-none focus:border-[#850F37] focus:ring-2 focus:ring-[#850F37]/20 transition-all shadow-2xs"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        title={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                        className="absolute right-2.5 p-1 text-[#784453] hover:text-[#850F37] transition-colors cursor-pointer"
                      >
                        {showPassword ? (
                          <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                      </button>
                    </div>

                    <div className="flex items-center justify-between pt-0.5 text-[11px]">
                      <button
                        type="button"
                        onClick={() => setScreen('verify-email')}
                        className="text-[#784453] hover:text-[#850F37] hover:underline cursor-pointer"
                      >
                        Simulasi OTP
                      </button>
                      <button
                        type="button"
                        onClick={() => setScreen('forgot-password')}
                        className="font-medium text-[#850F37] hover:underline cursor-pointer"
                      >
                        Lupa kata sandi?
                      </button>
                    </div>
                  </div>

                  {/* Primary Submit Button */}
                  <Button
                    type="submit"
                    fullWidth
                    size="md"
                    loading={loading}
                    rightIcon={
                      <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 shrink-0" />
                    }
                    className="!bg-[#850F37] hover:!bg-[#700C2E] !text-[#FFF9E8] rounded-xl min-h-[46px] font-semibold text-xs sm:text-sm shadow-xs transition-all hover:shadow-md cursor-pointer"
                  >
                    Masuk ke Dasbor
                  </Button>
                </form>

                {/* Ultra-Effective Horizontal 1-Click Demo Quick Bar */}
                <div className="rounded-xl bg-[#FFFDF9] border border-[#F5D9E5] p-2 sm:p-2.5 flex items-center justify-between gap-2 shadow-2xs">
                  <span className="text-[11px] font-semibold text-[#850F37] inline-flex items-center gap-1 shrink-0">
                    <Sparkles className="w-3 h-3 text-[#E7627D]" />
                    <span className="hidden sm:inline">Mode Demo:</span>
                  </span>

                  <div className="flex items-center gap-1.5 flex-1 justify-end">
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => handleDemoOneClick('pasangan')}
                      title="Masuk langsung sebagai Pasangan (Laras & Bima)"
                      className="px-2.5 py-1 rounded-lg bg-white border border-[#F5D9E5] hover:border-[#850F37] hover:bg-[#FFF5F0] text-[11px] font-medium text-[#300715] inline-flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs"
                    >
                      <span className="w-4 h-4 rounded-full bg-[#850F37] text-white text-[8.5px] font-bold flex items-center justify-center shrink-0">
                        LB
                      </span>
                      <span className="truncate">Laras &amp; Bima</span>
                    </button>

                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => handleDemoOneClick('admin')}
                      title="Masuk langsung sebagai Wedding Organizer / Admin"
                      className="px-2.5 py-1 rounded-lg bg-white border border-[#F5D9E5] hover:border-[#850F37] hover:bg-[#FFF5F0] text-[11px] font-medium text-[#300715] inline-flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs"
                    >
                      <span className="w-4 h-4 rounded-full bg-[#300715] text-white text-[8.5px] font-bold flex items-center justify-center shrink-0">
                        RP
                      </span>
                      <span className="truncate">Admin WO</span>
                    </button>
                  </div>
                </div>

                {/* Footer Switcher */}
                <p className="text-[11.5px] text-center text-[#784453] pt-0.5">
                  Belum memiliki akun pasangan?{' '}
                  <Link
                    to={`/daftar${redirect !== '/app' ? `?redirect=${encodeURIComponent(redirect)}` : ''}`}
                    className="text-[#850F37] font-semibold hover:underline"
                  >
                    Daftar di sini
                  </Link>
                </p>
              </>
            )}

            {/* Screen: Forgot Password */}
            {screen === 'forgot-password' && (
              <div className="space-y-4 py-1">
                <button
                  type="button"
                  onClick={() => setScreen('login')}
                  className="text-xs font-medium text-[#784453] hover:text-[#850F37] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Kembali ke halaman masuk</span>
                </button>

                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#F5D9E5] text-[#850F37] flex items-center justify-center shrink-0">
                    <KeyRound className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-['Cormorant_Garamond'] text-xl font-semibold text-[#300715] tracking-tight">
                      Atur Ulang Kata Sandi
                    </h2>
                    <p className="text-[11px] text-[#784453]">
                      Kirim tautan simulasi pemulihan ke email Anda.
                    </p>
                  </div>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setScreen('forgot-sent');
                  }}
                  className="space-y-3 pt-1"
                >
                  <div className="space-y-1">
                    <label htmlFor="forgot-email" className="block text-[11px] font-medium text-[#300715]">
                      Email Terdaftar <span className="text-[#850F37]">*</span>
                    </label>
                    <input
                      id="forgot-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nama@email.com"
                      className="w-full min-h-[40px] px-3.5 py-2 rounded-xl bg-white border border-[#F5D9E5] text-xs sm:text-sm text-[#300715] focus:outline-none focus:border-[#850F37] focus:ring-2 focus:ring-[#850F37]/20 shadow-2xs"
                    />
                  </div>

                  <Button
                    type="submit"
                    fullWidth
                    size="md"
                    rightIcon={
                      <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 shrink-0" />
                    }
                    className="!bg-[#850F37] hover:!bg-[#700C2E] !text-[#FFF9E8] rounded-xl min-h-[44px] font-semibold text-xs sm:text-sm shadow-xs transition-all hover:shadow-md cursor-pointer"
                  >
                    Kirim Tautan Pemulihan
                  </Button>
                </form>
              </div>
            )}

            {/* Screen: Forgot Sent */}
            {screen === 'forgot-sent' && (
              <div className="space-y-4 text-center py-2">
                <div className="w-12 h-12 rounded-full bg-[#EDF1EC] text-[#5F7A61] flex items-center justify-center mx-auto border border-[#7C8F7A]/30">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h2 className="font-['Cormorant_Garamond'] text-xl font-semibold text-[#300715] tracking-tight">
                    Tautan Pemulihan Terkirim
                  </h2>
                  <p className="text-[11.5px] text-[#784453] leading-relaxed max-w-sm mx-auto">
                    Instruksi telah dikirimkan secara simulasi ke{' '}
                    <strong className="text-[#300715]">{email}</strong>.
                  </p>
                </div>
                <Button
                  type="button"
                  fullWidth
                  size="md"
                  rightIcon={
                    <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 shrink-0" />
                  }
                  className="!bg-[#850F37] hover:!bg-[#700C2E] !text-[#FFF9E8] rounded-xl min-h-[44px] font-semibold text-xs sm:text-sm shadow-xs transition-all hover:shadow-md cursor-pointer"
                  onClick={() => {
                    setPassword('rahasia-baru-2026');
                    setScreen('login');
                    showToast({
                      judul: 'Kata sandi simulasi diperbarui',
                      deskripsi: 'Silakan masuk menggunakan kata sandi baru.',
                      tipe: 'success',
                    });
                  }}
                >
                  Simulasikan Klik Tautan &amp; Masuk
                </Button>
              </div>
            )}

            {/* Screen: Verify Email OTP */}
            {screen === 'verify-email' && (
              <div className="space-y-4 py-1">
                <button
                  type="button"
                  onClick={() => setScreen('login')}
                  className="text-xs font-medium text-[#784453] hover:text-[#850F37] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Kembali ke halaman masuk</span>
                </button>

                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#F5D9E5] text-[#850F37] flex items-center justify-center shrink-0">
                    <MailCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-['Cormorant_Garamond'] text-xl font-semibold text-[#300715] tracking-tight">
                      Verifikasi OTP Email
                    </h2>
                    <p className="text-[11px] text-[#784453]">
                      Kode 6 digit simulasi untuk <strong className="text-[#300715]">{email}</strong>.
                    </p>
                  </div>
                </div>

                <div className="space-y-1">
                  <label htmlFor="verify-otp" className="block text-[11px] font-medium text-[#300715]">
                    Kode Verifikasi OTP
                  </label>
                  <input
                    id="verify-otp"
                    type="text"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="842910"
                    className="w-full min-h-[40px] px-3.5 py-2 rounded-xl bg-white border border-[#F5D9E5] text-xs sm:text-sm text-[#300715] font-mono tracking-widest text-center focus:outline-none focus:border-[#850F37] focus:ring-2 focus:ring-[#850F37]/20 shadow-2xs"
                  />
                </div>

                <Button
                  type="button"
                  fullWidth
                  size="md"
                  rightIcon={
                    <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 shrink-0" />
                  }
                  className="!bg-[#850F37] hover:!bg-[#700C2E] !text-[#FFF9E8] rounded-xl min-h-[44px] font-semibold text-xs sm:text-sm shadow-xs transition-all hover:shadow-md cursor-pointer"
                  onClick={() => handleDemoOneClick('pasangan')}
                >
                  Verifikasi &amp; Buka Dasbor
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Simulated Google OAuth Account Chooser Modal */}
      <Modal
        open={googleModalOpen}
        onClose={() => setGoogleModalOpen(false)}
        judul="Pilih Akun Google"
        deskripsi="Pilih akun untuk melanjutkan ke Undangin Wedding Atelier."
        ukuran="sm"
      >
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => handleSimulatedGoogleSelect('laras.bima@contoh.id', 'pasangan')}
            className="w-full p-3 rounded-2xl bg-[#FFFDF9] border border-[#F5D9E5] hover:border-[#850F37] hover:bg-[#FFF5F0]/50 flex items-center gap-3 text-left transition-colors cursor-pointer group shadow-2xs"
          >
            <div className="w-9 h-9 rounded-full bg-[#850F37] text-[#FFF9E8] font-bold text-xs flex items-center justify-center shrink-0 shadow-xs">
              LB
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs sm:text-sm font-semibold text-[#300715] group-hover:text-[#850F37] transition-colors">
                Laras &amp; Bima
              </p>
              <p className="text-[11px] text-[#784453] truncate">
                laras.bima@contoh.id • Pasangan Pengantin
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleSimulatedGoogleSelect('admin.utama@undangin.id', 'admin')}
            className="w-full p-3 rounded-2xl bg-[#FFFDF9] border border-[#F5D9E5] hover:border-[#850F37] hover:bg-[#FFF5F0]/50 flex items-center gap-3 text-left transition-colors cursor-pointer group shadow-2xs"
          >
            <div className="w-9 h-9 rounded-full bg-[#300715] text-[#FFF9E8] font-bold text-xs flex items-center justify-center shrink-0 shadow-xs">
              RP
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs sm:text-sm font-semibold text-[#300715] group-hover:text-[#850F37] transition-colors">
                Rani Prameswari
              </p>
              <p className="text-[11px] text-[#784453] truncate">
                admin.utama@undangin.id • Wedding Organizer
              </p>
            </div>
          </button>
        </div>
      </Modal>
    </div>
  );
};

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();

  const templateSlug = searchParams.get('template');
  const planId = searchParams.get('plan');
  const redirect = searchParams.get('redirect');

  const [step, setStep] = useState<'form' | 'verify'>('form');
  const [nama, setNama] = useState('Laras & Bima');
  const [email, setEmail] = useState('pasangan.bahagia@contoh.id');
  const [password, setPassword] = useState('rahasia123');
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState('481920');
  const [loading, setLoading] = useState(false);

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStep('verify');
  };

  const handleCompleteVerification = async () => {
    setLoading(true);
    const user = await dataLayer.registerAccount({ nama, email, password });

    if (planId && (planId === 'basic' || planId === 'premium' || planId === 'eksklusif')) {
      const order = await dataLayer.createOrder({
        userId: user.id,
        invitationId: 'inv-laras-bima',
        planId,
        jumlah: planId === 'eksklusif' ? 299000 : planId === 'premium' ? 179000 : 99000,
        metode: 'QRIS',
      });
      setLoading(false);
      showToast({
        judul: 'Akun berhasil diverifikasi',
        deskripsi: `Melanjutkan ke checkout Paket ${planId.toUpperCase()}.`,
        tipe: 'success',
      });
      navigate(`/app/checkout/${order.id}`);
      return;
    }

    setLoading(false);
    showToast({
      judul: 'Selamat datang di Undangin!',
      deskripsi: `Akun ${user.nama} telah aktif.`,
      tipe: 'success',
    });

    if (redirect) {
      navigate(redirect);
    } else if (templateSlug) {
      navigate(`/app/undangan/inv-laras-bima/editor?template=${encodeURIComponent(templateSlug)}`);
    } else {
      navigate('/app');
    }
  };

  return (
    <div className="min-h-[calc(100dvh-5rem)] flex items-center justify-center px-4 py-3 sm:py-6 relative overflow-hidden">
      {/* Background ambient lighting */}
      <div
        aria-hidden="true"
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] rounded-full bg-radial from-[#FDBEC0]/20 via-[#F5D9E5]/10 to-transparent blur-3xl pointer-events-none"
      />

      <div className="w-full max-w-4xl xl:max-w-[940px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 xl:gap-6 items-stretch relative z-10">
        {/* Left Editorial Showcase Column */}
        <AuthShowcasePanel mode="register" />

        {/* Right Form Card */}
        <div className="lg:col-span-7 flex flex-col justify-center">
          <div className="rounded-3xl bg-white border border-[#F5D9E5] p-5 sm:p-7 space-y-3.5 sm:space-y-4 shadow-[0_10px_35px_-8px_rgba(48,7,21,0.07)]">
            {step === 'form' ? (
              <>
                {/* Mobile-only compact logo */}
                <div className="flex lg:hidden items-center justify-between pb-0.5 border-b border-[#F5D9E5]">
                  <Link to="/" className="hover:opacity-90 transition-opacity">
                    <BrandLogo size="sm" variant="light" />
                  </Link>
                  <span className="text-[10px] uppercase tracking-wider text-[#850F37] font-semibold bg-[#850F37]/10 px-2 py-0.5 rounded-full">
                    Daftar
                  </span>
                </div>

                {/* Header Mode Switcher Tab Bar */}
                <div className="flex items-center justify-between border-b border-[#F5D9E5] pb-2">
                  <div className="flex items-center gap-3">
                    <Link
                      to={`/masuk${redirect ? `?redirect=${encodeURIComponent(redirect)}` : ''}`}
                      className="text-xs sm:text-sm font-medium text-[#784453] hover:text-[#850F37] pb-1 transition-colors"
                    >
                      Masuk ke Akun
                    </Link>
                    <span className="text-xs sm:text-sm font-semibold text-[#850F37] pb-1 border-b-2 border-[#850F37]">
                      Daftar Baru
                    </span>
                  </div>
                  <span className="text-[11px] text-[#A87B8A] hidden sm:inline font-serif italic">
                    Undangin Atelier
                  </span>
                </div>

                <div className="space-y-0.5">
                  <h1 className="font-['Cormorant_Garamond'] text-xl sm:text-2xl font-semibold text-[#300715] tracking-tight leading-tight">
                    Daftar &amp; Wujudkan Undangan Impian
                  </h1>
                  <p className="text-[11.5px] sm:text-xs text-[#784453] leading-relaxed">
                    {templateSlug
                      ? `Melanjutkan perancangan dengan tema "${templateSlug}".`
                      : planId
                      ? `Melanjutkan registrasi untuk Paket ${planId.toUpperCase()}.`
                      : 'Coba gratis editor undangan digital berestetika haute couture.'}
                  </p>
                </div>

                <form onSubmit={handleRegisterSubmit} className="space-y-3">
                  <div className="space-y-1">
                    <label htmlFor="reg-nama" className="block text-[11px] font-medium text-[#300715]">
                      Nama Panggilan Pasangan <span className="text-[#850F37]">*</span>
                    </label>
                    <div className="relative flex items-center">
                      <span className="absolute left-3 text-[#784453] pointer-events-none">
                        <UserCheck className="w-3.5 h-3.5" />
                      </span>
                      <input
                        id="reg-nama"
                        type="text"
                        required
                        value={nama}
                        onChange={(e) => setNama(e.target.value)}
                        placeholder="Contoh: Laras & Bima"
                        className="w-full min-h-[40px] pl-9 pr-3.5 py-2 rounded-xl bg-white border border-[#F5D9E5] text-xs sm:text-sm text-[#300715] placeholder:text-[#A87B8A] focus:outline-none focus:border-[#850F37] focus:ring-2 focus:ring-[#850F37]/20 shadow-2xs"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="reg-email" className="block text-[11px] font-medium text-[#300715]">
                      Alamat Email <span className="text-[#850F37]">*</span>
                    </label>
                    <div className="relative flex items-center">
                      <span className="absolute left-3 text-[#784453] pointer-events-none">
                        <Mail className="w-3.5 h-3.5" />
                      </span>
                      <input
                        id="reg-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="pasangan@email.com"
                        className="w-full min-h-[40px] pl-9 pr-3.5 py-2 rounded-xl bg-white border border-[#F5D9E5] text-xs sm:text-sm text-[#300715] placeholder:text-[#A87B8A] focus:outline-none focus:border-[#850F37] focus:ring-2 focus:ring-[#850F37]/20 shadow-2xs"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="reg-password" className="block text-[11px] font-medium text-[#300715]">
                      Kata Sandi <span className="text-[#850F37]">*</span>
                    </label>
                    <div className="relative flex items-center">
                      <span className="absolute left-3 text-[#784453] pointer-events-none">
                        <Lock className="w-3.5 h-3.5" />
                      </span>
                      <input
                        id="reg-password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Minimal 6 karakter"
                        className="w-full min-h-[40px] pl-9 pr-10 py-2 rounded-xl bg-white border border-[#F5D9E5] text-xs sm:text-sm text-[#300715] placeholder:text-[#A87B8A] focus:outline-none focus:border-[#850F37] focus:ring-2 focus:ring-[#850F37]/20 shadow-2xs"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        title={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                        className="absolute right-2.5 p-1 text-[#784453] hover:text-[#850F37] transition-colors cursor-pointer"
                      >
                        {showPassword ? (
                          <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    fullWidth
                    size="md"
                    loading={loading}
                    rightIcon={
                      <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 shrink-0" />
                    }
                    className="!bg-[#850F37] hover:!bg-[#700C2E] !text-[#FFF9E8] rounded-xl min-h-[46px] font-semibold text-xs sm:text-sm shadow-xs transition-all hover:shadow-md cursor-pointer"
                  >
                    Lanjut ke Verifikasi Email
                  </Button>
                </form>

                <div className="pt-1.5 border-t border-[#F5D9E5]">
                  <Button
                    type="button"
                    variant="outline"
                    fullWidth
                    size="sm"
                    className="rounded-xl min-h-[38px] text-xs font-semibold border-[#F5D9E5] text-[#850F37] hover:bg-[#FFF5F0]"
                    onClick={async () => {
                      await dataLayer.loginDemoAccount('pasangan');
                      showToast({
                        judul: 'Masuk dengan Akun Demo Pasangan',
                        deskripsi: 'Anda langsung terhubung ke Dasbor Laras & Bima.',
                        tipe: 'success',
                      });
                      navigate(redirect || '/app');
                    }}
                  >
                    Lewati &amp; Pakai Akun Demo (1-Klik)
                  </Button>
                </div>

                <p className="text-[11.5px] text-center text-[#784453]">
                  Sudah memiliki akun pasangan?{' '}
                  <Link to="/masuk" className="text-[#850F37] font-semibold hover:underline">
                    Masuk di sini
                  </Link>
                </p>
              </>
            ) : (
              <div className="space-y-4 py-1">
                <button
                  type="button"
                  onClick={() => setStep('form')}
                  className="text-xs font-medium text-[#784453] hover:text-[#850F37] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Kembali &amp; ubah data</span>
                </button>

                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#F5D9E5] text-[#850F37] flex items-center justify-center shrink-0">
                    <MailCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-['Cormorant_Garamond'] text-xl font-semibold text-[#300715] tracking-tight">
                      Verifikasi Email Anda
                    </h2>
                    <p className="text-[11px] text-[#784453]">
                      Kode simulasi 6 digit untuk <strong className="text-[#300715]">{email}</strong>.
                    </p>
                  </div>
                </div>

                <div className="space-y-1">
                  <label htmlFor="reg-otp" className="block text-[11px] font-medium text-[#300715]">
                    Kode Verifikasi OTP
                  </label>
                  <input
                    id="reg-otp"
                    type="text"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="481920"
                    className="w-full min-h-[40px] px-3.5 py-2 rounded-xl bg-white border border-[#F5D9E5] text-xs sm:text-sm text-[#300715] font-mono tracking-widest text-center focus:outline-none focus:border-[#850F37] focus:ring-2 focus:ring-[#850F37]/20 shadow-2xs"
                  />
                </div>

                <div className="pt-1 space-y-2">
                  <Button
                    type="button"
                    fullWidth
                    size="md"
                    loading={loading}
                    rightIcon={
                      <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 shrink-0" />
                    }
                    className="!bg-[#850F37] hover:!bg-[#700C2E] !text-[#FFF9E8] rounded-xl min-h-[44px] font-semibold text-xs sm:text-sm shadow-xs transition-all hover:shadow-md cursor-pointer"
                    onClick={handleCompleteVerification}
                  >
                    Verifikasi &amp; Lanjutkan ke Dasbor
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    fullWidth
                    size="sm"
                    className="rounded-xl min-h-[36px] text-xs font-medium border-[#F5D9E5] text-[#784453] hover:bg-[#FFF5F0]"
                    onClick={() => setStep('form')}
                  >
                    Ubah Alamat Email
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
