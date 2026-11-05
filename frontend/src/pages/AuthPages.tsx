import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  MailCheck,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { dataLayer } from '../lib/dataLayer';
import { Badge, Button, Input, Modal, useToast } from '../components/ui';
import { BrandLogo } from '../legacy/components/BrandLogo';
import { TiltCard3D } from '../components/three-d';

type LoginScreenState = 'login' | 'forgot-password' | 'forgot-sent' | 'verify-email';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();

  const redirect = searchParams.get('redirect') || '/app';

  const [screen, setScreen] = useState<LoginScreenState>('login');
  const [email, setEmail] = useState('laras.bima@contoh.id');
  const [password, setPassword] = useState('rahasia123');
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
    <div className="min-h-[calc(100vh-14rem)] flex items-center justify-center px-4 py-10 sm:py-14">
      <TiltCard3D maxTiltDeg={3} className="w-full max-w-md">
        <div className="rounded-3xl bg-white border border-[#F5D9E5] p-6 sm:p-8 space-y-6 shadow-xs w-full">
        {screen === 'login' && (
          <>
            {/* Brand Logo & Editorial Header */}
            <div className="flex flex-col items-center text-center space-y-2">
              <Link to="/" className="hover:opacity-90 transition-opacity pb-1">
                <BrandLogo size="md" variant="light" />
              </Link>
              <h1 className="font-['Cormorant_Garamond'] text-2xl sm:text-3xl font-semibold text-[#300715] tracking-tight leading-snug">
                Masuk ke Akun Anda
              </h1>
              <p className="text-xs sm:text-[13px] text-[#784453] max-w-xs mx-auto leading-relaxed font-normal">
                Kelola undangan pernikahan digital, daftar tamu, RSVP, dan amplop digital Anda.
              </p>
            </div>

            {/* Simulated Google Sign-in Button */}
            <button
              type="button"
              onClick={() => setGoogleModalOpen(true)}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#FFFDF9] border border-[#F5D9E5] hover:border-[#850F37]/50 text-xs sm:text-sm font-medium text-[#300715] flex items-center justify-center gap-2.5 transition-colors cursor-pointer shadow-2xs"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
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
              <span>Lanjut dengan Google</span>
            </button>

            <div className="relative flex py-0.5 items-center">
              <div className="flex-grow border-t border-[#F5D9E5]" />
              <span className="flex-shrink mx-3 text-[11px] text-[#784453]">
                atau dengan email
              </span>
              <div className="flex-grow border-t border-[#F5D9E5]" />
            </div>

            <form onSubmit={handleEmailLogin} className="space-y-4">
              {errorMsg && (
                <div className="p-3 rounded-xl bg-danger/10 border border-danger/30 text-xs text-danger font-medium">
                  {errorMsg}
                </div>
              )}

              <Input
                label="Alamat Email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
              />

              <div className="space-y-1">
                <Input
                  label="Kata Sandi"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => setScreen('verify-email')}
                    className="text-xs text-[#784453] hover:text-[#850F37] hover:underline cursor-pointer"
                  >
                    Simulasi Verifikasi Email
                  </button>
                  <button
                    type="button"
                    onClick={() => setScreen('forgot-password')}
                    className="text-xs font-medium text-[#850F37] hover:underline cursor-pointer"
                  >
                    Lupa kata sandi?
                  </button>
                </div>
              </div>

              <Button type="submit" fullWidth size="lg" loading={loading} className="!bg-[#850F37] hover:!bg-[#700C2E] !text-white rounded-xl min-h-[44px] font-medium shadow-2xs">
                Masuk Sekarang
              </Button>
            </form>

            {/* Quick Demo Accounts Helper */}
            <div className="rounded-2xl bg-[#FFFDF9] border border-[#F5D9E5] p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#850F37] inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#E7627D]" />
                  <span>Mode Demo (1-Klik)</span>
                </span>
                <span className="text-[10px] text-[#784453]">Tanpa login</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleDemoOneClick('pasangan')}
                  className="px-3 py-2 rounded-xl bg-white border border-[#F5D9E5] hover:border-[#850F37] text-left transition-colors cursor-pointer group"
                >
                  <p className="text-xs font-medium text-[#300715] flex items-center gap-1.5 group-hover:text-[#850F37]">
                    <UserCheck className="w-3.5 h-3.5 text-[#850F37]" />
                    <span>Pasangan</span>
                  </p>
                  <p className="text-[10px] text-[#784453] truncate mt-0.5">
                    Laras &amp; Bima
                  </p>
                </button>

                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleDemoOneClick('admin')}
                  className="px-3 py-2 rounded-xl bg-white border border-[#F5D9E5] hover:border-[#850F37] text-left transition-colors cursor-pointer group"
                >
                  <p className="text-xs font-medium text-[#300715] flex items-center gap-1.5 group-hover:text-[#850F37]">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#850F37]" />
                    <span>Admin</span>
                  </p>
                  <p className="text-[10px] text-[#784453] truncate mt-0.5">
                    Rani Prameswari
                  </p>
                </button>
              </div>
            </div>

            <p className="text-xs text-center text-[#784453] pt-0.5">
              Belum punya akun pasangan?{' '}
              <Link
                to={`/daftar${redirect !== '/app' ? `?redirect=${encodeURIComponent(redirect)}` : ''}`}
                className="text-[#850F37] font-semibold hover:underline"
              >
                Daftar sekarang
              </Link>
            </p>
          </>
        )}

        {/* Simulated Forgot Password Screen */}
        {screen === 'forgot-password' && (
          <div className="space-y-5">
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

            <div className="space-y-1">
              <h2 className="font-['Cormorant_Garamond'] text-xl sm:text-2xl font-semibold text-[#300715] tracking-tight">
                Atur Ulang Kata Sandi
              </h2>
              <p className="text-xs sm:text-[13px] text-[#784453] leading-relaxed">
                Masukkan alamat email terdaftar Anda. Kami akan mengirimkan tautan simulasi pemulihan kata sandi.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setScreen('forgot-sent');
              }}
              className="space-y-4"
            >
              <Input
                label="Email Terdaftar"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Button type="submit" fullWidth size="lg" className="!bg-[#850F37] hover:!bg-[#700C2E] !text-white rounded-xl min-h-[44px] font-medium shadow-2xs">
                Kirim Tautan Pemulihan
              </Button>
            </form>
          </div>
        )}

        {screen === 'forgot-sent' && (
          <div className="space-y-5 text-center py-2">
            <div className="w-12 h-12 rounded-2xl bg-[#F5D9E5] text-[#850F37] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h2 className="font-['Cormorant_Garamond'] text-xl sm:text-2xl font-semibold text-[#300715] tracking-tight">
                Tautan Pemulihan Terkirim
              </h2>
              <p className="text-xs sm:text-[13px] text-[#784453] leading-relaxed">
                Instruksi pengaturan ulang kata sandi telah dikirimkan secara simulasi ke{' '}
                <strong className="text-[#300715]">{email}</strong>.
              </p>
            </div>
            <Button
              type="button"
              fullWidth
              className="!bg-[#850F37] hover:!bg-[#700C2E] !text-white rounded-xl min-h-[44px] font-medium shadow-2xs"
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

        {/* Simulated Email Verification Screen */}
        {screen === 'verify-email' && (
          <div className="space-y-5">
            <button
              type="button"
              onClick={() => setScreen('login')}
              className="text-xs font-medium text-[#784453] hover:text-[#850F37] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali</span>
            </button>

            <div className="w-11 h-11 rounded-2xl bg-[#F5D9E5] text-[#850F37] flex items-center justify-center">
              <MailCheck className="w-5 h-5" />
            </div>

            <div className="space-y-1">
              <h2 className="font-['Cormorant_Garamond'] text-xl sm:text-2xl font-semibold text-[#300715] tracking-tight">
                Verifikasi Alamat Email
              </h2>
              <p className="text-xs sm:text-[13px] text-[#784453] leading-relaxed">
                Masukkan 6 digit kode OTP simulasi yang dikirimkan ke <strong className="text-[#300715]">{email}</strong>.
              </p>
            </div>

            <Input
              label="Kode Verifikasi (6 Digit)"
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value)}
              placeholder="842910"
            />

            <Button
              type="button"
              fullWidth
              size="lg"
              className="!bg-[#850F37] hover:!bg-[#700C2E] !text-white rounded-xl min-h-[44px] font-medium shadow-2xs"
              onClick={() => handleDemoOneClick('pasangan')}
            >
              Verifikasi &amp; Buka Dasbor
            </Button>
          </div>
        )}
      </div>
      </TiltCard3D>

      {/* Simulated Google OAuth Account Chooser Modal */}
      <Modal
        open={googleModalOpen}
        onClose={() => setGoogleModalOpen(false)}
        judul="Pilih Akun Google"
        deskripsi="Pilih akun untuk melanjutkan ke Undangin."
        ukuran="sm"
      >
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={() => handleSimulatedGoogleSelect('laras.bima@contoh.id', 'pasangan')}
            className="w-full p-3.5 rounded-2xl bg-[#FFFDF9] border border-[#F5D9E5] hover:border-[#850F37] flex items-center gap-3 text-left transition-colors cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-full bg-[#850F37] text-[#FFF9E8] font-semibold flex items-center justify-center shrink-0">
              LB
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#300715] group-hover:text-[#850F37] transition-colors">Laras &amp; Bima</p>
              <p className="text-xs text-[#784453] truncate">laras.bima@contoh.id • Pasangan</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleSimulatedGoogleSelect('admin.utama@undangin.id', 'admin')}
            className="w-full p-3.5 rounded-2xl bg-[#FFFDF9] border border-[#F5D9E5] hover:border-[#850F37] flex items-center gap-3 text-left transition-colors cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-full bg-[#300715] text-[#FFF9E8] font-semibold flex items-center justify-center shrink-0">
              RP
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#300715] group-hover:text-[#850F37] transition-colors">Rani Prameswari (Admin)</p>
              <p className="text-xs text-[#784453] truncate">admin.utama@undangin.id • Admin</p>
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
    <div className="min-h-[calc(100vh-14rem)] flex items-center justify-center px-4 py-10 sm:py-14">
      <TiltCard3D maxTiltDeg={3} className="w-full max-w-md">
        <div className="rounded-3xl bg-white border border-[#F5D9E5] p-6 sm:p-8 space-y-6 shadow-xs w-full">
        {step === 'form' ? (
          <>
            <div className="flex flex-col items-center text-center space-y-2">
              <Link to="/" className="hover:opacity-90 transition-opacity pb-1">
                <BrandLogo size="md" variant="light" />
              </Link>
              <h1 className="font-['Cormorant_Garamond'] text-2xl sm:text-3xl font-semibold text-[#300715] tracking-tight leading-snug">
                Daftar &amp; Buat Undangan
              </h1>
              <p className="text-xs sm:text-[13px] text-[#784453] max-w-xs mx-auto leading-relaxed font-normal">
                {templateSlug
                  ? `Melanjutkan dengan template "${templateSlug}".`
                  : planId
                  ? `Melanjutkan pembelian Paket ${planId.toUpperCase()}.`
                  : 'Coba gratis editor undangan digital dan pratinjau langsung.'}
              </p>
            </div>

            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <Input
                label="Nama Panggilan Pasangan"
                required
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Contoh: Laras & Bima"
              />
              <Input
                label="Alamat Email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Input
                label="Kata Sandi"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              <Button type="submit" fullWidth size="lg" className="!bg-[#850F37] hover:!bg-[#700C2E] !text-white rounded-xl min-h-[44px] font-medium shadow-2xs">
                Lanjut ke Verifikasi Email
              </Button>
            </form>

            <div className="pt-2 border-t border-[#F5D9E5] flex flex-col gap-2">
              <Button
                type="button"
                variant="outline"
                fullWidth
                className="rounded-xl min-h-[44px] text-xs font-medium border-[#F5D9E5] text-[#850F37] hover:bg-[#FFF5F0]"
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

            <p className="text-xs text-center text-[#784453]">
              Sudah punya akun?{' '}
              <Link to="/masuk" className="text-[#850F37] font-semibold hover:underline">
                Masuk di sini
              </Link>
            </p>
          </>
        ) : (
          <div className="space-y-5">
            <button
              type="button"
              onClick={() => setStep('form')}
              className="text-xs font-medium text-[#784453] hover:text-[#850F37] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali &amp; ubah email</span>
            </button>

            <div className="w-12 h-12 rounded-2xl bg-[#F5D9E5] text-[#850F37] flex items-center justify-center">
              <MailCheck className="w-6 h-6" />
            </div>

            <div className="space-y-1.5">
              <span className="text-[10px] uppercase tracking-wider font-semibold text-[#850F37] block">
                Langkah 2 dari 2
              </span>
              <h2 className="font-['Cormorant_Garamond'] text-xl sm:text-2xl font-semibold text-[#300715] tracking-tight">
                Verifikasi Email Anda
              </h2>
              <p className="text-xs sm:text-[13px] text-[#784453] leading-relaxed">
                Kami telah mengirimkan kode verifikasi 6 digit ke{' '}
                <strong className="text-[#300715] break-all">{email}</strong>. Kode simulasi sudah terisi
                otomatis di bawah ini.
              </p>
            </div>

            <Input
              label="Kode Verifikasi OTP (6 Digit)"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="481920"
            />

            <div className="pt-1 space-y-2.5">
              <Button
                type="button"
                fullWidth
                size="lg"
                loading={loading}
                className="!bg-[#850F37] hover:!bg-[#700C2E] !text-white rounded-xl min-h-[44px] font-medium shadow-2xs"
                onClick={handleCompleteVerification}
              >
                Verifikasi &amp; Lanjutkan
              </Button>
              <Button
                type="button"
                variant="outline"
                fullWidth
                size="sm"
                className="rounded-xl min-h-[40px] text-xs font-medium border-[#F5D9E5] text-[#784453] hover:bg-[#FFF5F0]"
                onClick={() => setStep('form')}
              >
                Ubah Alamat Email
              </Button>
            </div>
          </div>
        )}
      </div>
      </TiltCard3D>
    </div>
  );
};
