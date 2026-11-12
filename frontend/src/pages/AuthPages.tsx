import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  MailCheck,
  Sparkles,
  Star,
  UserCheck,
} from 'lucide-react';
import { MotionConfig, motion } from 'motion/react';
import { dataLayer } from '../lib/dataLayer';
import { DEMO_ACCOUNTS } from '../data/users';
import { Ornament } from '../legacy/components/Reveal';
import { Button, Modal, SafeImage, useToast } from '../components/ui';

type LoginScreenState = 'login' | 'forgot-password' | 'forgot-sent' | 'verify-email';

/* ==========================================================================
   Komponen bersama halaman Masuk & Daftar
   ========================================================================== */

const INPUT =
  'w-full h-10 rounded-full bg-white border border-[#EBE0D3] text-base sm:text-sm text-[#2B1A11] placeholder:text-[#A8968A] focus:outline-none focus:border-[#3B2418] focus:ring-4 focus:ring-[#3B2418]/10 transition-[border-color,box-shadow] duration-200';

const PRIMARY_BTN =
  '!bg-[#3B2418] hover:!bg-[#2E1C12] !text-[#FCF6EE] !rounded-full !min-h-[42px] font-medium text-sm transition-colors cursor-pointer';

const withRedirect = (path: string, redirect: string | null) =>
  `${path}${redirect && redirect !== '/app' ? `?redirect=${encodeURIComponent(redirect)}` : ''}`;

const PANEL_EASE = [0.22, 1, 0.36, 1] as const;

const panelText = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.35 } },
};
const panelItem = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: PANEL_EASE } },
};

/** Panel foto di sisi kiri (desktop saja) dengan animasi halus. */
const AuthShowcasePanel: React.FC<{ mode: 'login' | 'register' }> = ({ mode }) => (
  <MotionConfig reducedMotion="user">
    <div className="relative hidden lg:flex lg:col-span-5 flex-col justify-between rounded-[1.75rem] overflow-hidden p-8 select-none bg-[#2B1A11]">
      {/* Foto: masuk dengan zoom-out lalu bergerak sangat pelan (efek Ken Burns) */}
      <motion.div
        className="absolute inset-0"
        initial={{ scale: 1.15, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1.6, ease: PANEL_EASE }}
      >
        <motion.div
          className="absolute inset-0"
          animate={{ scale: [1, 1.07, 1], x: [0, -12, 0], y: [0, -8, 0] }}
          transition={{ duration: 24, ease: 'easeInOut', repeat: Infinity, delay: 1.6 }}
        >
          <SafeImage
            src="https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80"
            alt=""
            className="absolute inset-0 w-full h-full object-cover"
          />
        </motion.div>
      </motion.div>
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#2B1A11]/90 via-[#2B1A11]/35 to-[#2B1A11]/20" />

      {/* Cahaya lembut yang bergerak perlahan */}
      <motion.div
        aria-hidden
        className="absolute -top-24 -left-24 w-80 h-80 rounded-full bg-[#F7C9A3]/25 blur-3xl pointer-events-none"
        animate={{ x: [0, 120, 40, 0], y: [0, 60, 160, 0], opacity: [0.5, 0.8, 0.6, 0.5] }}
        transition={{ duration: 18, ease: 'easeInOut', repeat: Infinity }}
      />

      <motion.div
        className="relative z-10 mt-auto space-y-4 text-[#FCF6EE]"
        variants={panelText}
        initial="hidden"
        animate="show"
      >
        <motion.div
          variants={panelItem}
          className="inline-flex items-center gap-1.5 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 px-3 py-1 text-xs"
        >
          <motion.span
            className="inline-flex"
            animate={{ scale: [1, 1.25, 1], rotate: [0, 12, 0] }}
            transition={{ duration: 1.2, ease: 'easeInOut', repeat: Infinity, repeatDelay: 3.5, delay: 1.2 }}
          >
            <Star className="w-3.5 h-3.5 fill-[#F7C9A3] text-[#F7C9A3]" />
          </motion.span>
          <span className="font-medium">4.9</span>
          <span className="opacity-80">· 3.400+ pasangan</span>
        </motion.div>
        <motion.h2 variants={panelItem} className="font-serif-elegant text-[1.6rem] leading-[1.2] font-medium text-[#FCF6EE]">
          {mode === 'login' ? 'Menyulam Kisah Cinta Abadi' : 'Wujudkan Undangan Impian Anda'}
        </motion.h2>
      </motion.div>
    </div>
  </MotionConfig>
);

/** Tombol segmen Masuk / Daftar dengan indikator yang bergeser. */
const AuthModeSwitch: React.FC<{ active: 'login' | 'register'; redirect: string | null }> = ({ active, redirect }) => {
  const items = [
    { key: 'login' as const, label: 'Masuk', to: withRedirect('/masuk', redirect) },
    { key: 'register' as const, label: 'Daftar', to: withRedirect('/daftar', redirect) },
  ];
  return (
    <div className="grid grid-cols-2 p-1 rounded-full bg-[#FFFDF9] border border-[#EBE0D3] text-[13px]" role="tablist">
      {items.map((item) => {
        const isActive = item.key === active;
        return (
          <Link
            key={item.key}
            to={item.to}
            role="tab"
            aria-selected={isActive}
            className={`relative h-8 rounded-full flex items-center justify-center transition-colors ${
              isActive ? 'text-[#FCF6EE]' : 'text-[#7A6455] hover:text-[#3B2418]'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId="authModePill"
                className="absolute inset-0 rounded-full bg-[#3B2418]"
                transition={{ type: 'spring', stiffness: 400, damping: 34 }}
              />
            )}
            <span className="relative z-10">{item.label}</span>
          </Link>
        );
      })}
    </div>
  );
};

interface AuthFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  icon?: React.ElementType;
  hint?: React.ReactNode;
  trailing?: React.ReactNode;
}

/** Label + input dengan ikon, ukuran sentuh 44px, dan font 16px di HP (mencegah auto-zoom iOS). */
const AuthField: React.FC<AuthFieldProps> = ({ id, label, icon: Icon, hint, trailing, className = '', ...input }) => (
  <div className="space-y-1.5">
    <div className="flex items-center justify-between gap-2">
      <label htmlFor={id} className="text-[13px] font-medium text-[#2B1A11]">
        {label}
      </label>
      {hint}
    </div>
    <div className="relative">
      {Icon && <Icon aria-hidden className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A8968A] pointer-events-none" />}
      <input id={id} className={`${INPUT} ${Icon ? 'pl-10' : 'pl-3.5'} ${trailing ? 'pr-11' : 'pr-3.5'} ${className}`} {...input} />
      {trailing && <div className="absolute right-1.5 top-1/2 -translate-y-1/2">{trailing}</div>}
    </div>
  </div>
);

const PasswordToggle: React.FC<{ shown: boolean; onToggle: () => void }> = ({ shown, onToggle }) => (
  <button
    type="button"
    onClick={onToggle}
    aria-label={shown ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
    className="w-9 h-9 rounded-full flex items-center justify-center text-[#7A6455] hover:text-[#3B2418] hover:bg-[#FCEBDD] transition-colors cursor-pointer"
  >
    {shown ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
  </button>
);

const GoogleButton: React.FC<{ onClick: () => void; disabled?: boolean }> = ({ onClick, disabled }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className="w-full h-10 rounded-full bg-white border border-[#EBE0D3] hover:border-[#3B2418]/40 hover:bg-[#FFFDF9] text-sm font-medium text-[#2B1A11] flex items-center justify-center gap-2.5 transition-colors cursor-pointer disabled:opacity-60"
  >
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.7l3.1-3.1C17.3 1.8 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5z" />
      <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.7z" />
      <path fill="#FBBC05" d="M5.3 14.8c-.2-.8-.4-1.6-.4-2.5s.2-1.7.4-2.5L1.6 7C.6 9 0 11.2 0 13.5s.6 4.5 1.6 6.5l3.7-2.9z" />
      <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5l-3.7 2.9C3.5 21.4 7.4 24 12 24z" />
    </svg>
    Lanjutkan dengan Google
  </button>
);

const OrDivider: React.FC<{ label: string }> = ({ label }) => (
  <div className="flex items-center gap-3 text-xs text-[#A8968A]">
    <span className="h-px flex-1 bg-[#EBE0D3]" />
    {label}
    <span className="h-px flex-1 bg-[#EBE0D3]" />
  </div>
);

const BackLink: React.FC<{ onClick: () => void; children: React.ReactNode }> = ({ onClick, children }) => (
  <button
    type="button"
    onClick={onClick}
    className="-ml-1 px-1 py-1 text-[13px] font-medium text-[#7A6455] hover:text-[#3B2418] inline-flex items-center gap-1.5 cursor-pointer"
  >
    <ArrowLeft className="w-4 h-4" />
    {children}
  </button>
);

const StepHeader: React.FC<{ icon: React.ElementType; title: string; children: React.ReactNode }> = ({ icon: Icon, title, children }) => (
  <div className="space-y-3">
    <div className="w-11 h-11 rounded-full border border-[#D9773A]/30 text-[#3B2418] flex items-center justify-center">
      <Icon className="w-[18px] h-[18px] stroke-[1.5]" />
    </div>
    <div className="space-y-1">
      <h1 className="type-elegant text-[#2B1A11]">{title}</h1>
      <p className="type-lead text-[#7A6455]">{children}</p>
    </div>
  </div>
);

/** Kerangka halaman: panel foto + kartu form, logo ringkas di HP. */
const AuthLayout: React.FC<{ mode: 'login' | 'register'; children: React.ReactNode }> = ({ mode, children }) => (
  <div className="min-h-[calc(100dvh-73px)] flex items-start lg:items-center justify-center px-4 pt-6 pb-10 lg:py-3">
    <div className="w-full max-w-[920px] grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
      <AuthShowcasePanel mode={mode} />
      <div className="lg:col-span-7 flex flex-col justify-center">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-md lg:max-w-none mx-auto rounded-[1.75rem] bg-white border border-[#EBE0D3]/80 px-6 py-5 sm:px-8 lg:px-10 shadow-[0_30px_60px_-35px_rgba(59, 36, 24,0.3)]"
        >
          {children}
        </motion.div>
      </div>
    </div>
  </div>
);

/* ==========================================================================
   Halaman Masuk
   ========================================================================== */

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();

  const redirect = searchParams.get('redirect') || '/app';

  const [screen, setScreen] = useState<LoginScreenState>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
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
    <AuthLayout mode="login">
      {screen === 'login' && (
        <div className="space-y-3">
          <AuthModeSwitch active="login" redirect={redirect} />

          <div className="space-y-1.5 text-center">
            <Ornament />
            <h1 className="type-elegant text-[#2B1A11]">Masuk ke Akun Anda</h1>
          </div>

          <form onSubmit={handleEmailLogin} className="space-y-3" noValidate>
            {errorMsg && (
              <div role="alert" className="px-4 py-2.5 rounded-2xl bg-red-50 border border-red-200 text-[13px] text-red-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {errorMsg}
              </div>
            )}

            <AuthField
              id="login-email"
              label="Email"
              icon={Mail}
              type="email"
              autoComplete="email"
              inputMode="email"
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              aria-invalid={!!errorMsg && !email.trim()}
            />

            <AuthField
              id="login-password"
              label="Kata Sandi"
              icon={Lock}
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan kata sandi"
              aria-invalid={!!errorMsg && !password.trim()}
              trailing={<PasswordToggle shown={showPassword} onToggle={() => setShowPassword((v) => !v)} />}
            />

            <div className="flex items-center justify-between gap-3">
              <label className="flex items-center gap-2 w-fit text-[13px] text-[#7A6455] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="w-4 h-4 rounded border-[#EBE0D3] accent-[#3B2418] cursor-pointer"
                />
                Ingat saya
              </label>
              <button
                type="button"
                onClick={() => setScreen('forgot-password')}
                className="text-[13px] font-medium text-[#3B2418] hover:underline cursor-pointer"
              >
                Lupa kata sandi?
              </button>
            </div>

            <Button
              type="submit"
              fullWidth
              loading={loading}
              rightIcon={<ArrowRight className="w-4 h-4 shrink-0" />}
              className={PRIMARY_BTN}
            >
              Masuk
            </Button>
          </form>

          <OrDivider label="atau" />

          <GoogleButton onClick={() => setGoogleModalOpen(true)} disabled={loading} />

          {/* Akun demo: email & kata sandi, klik untuk mengisi form */}
          <div className="pt-2 border-t border-[#EBE0D3]">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.email}
                type="button"
                disabled={loading}
                onClick={() => {
                  setEmail(acc.email);
                  setPassword(acc.password);
                  setErrorMsg(null);
                }}
                title="Klik untuk mengisi email & kata sandi"
                className="w-full flex items-center justify-between gap-3 px-3 py-1 rounded-full text-xs hover:bg-[#FCEBDD] transition-colors cursor-pointer disabled:opacity-60"
              >
                <span className="text-[#3B2418] text-left whitespace-nowrap shrink-0">Demo {acc.label}</span>
                <span className="text-[#7A6455] truncate">{acc.email}</span>
                <span className="font-mono text-[#2B1A11] shrink-0">{acc.password}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {screen === 'forgot-password' && (
        <div className="space-y-5">
          <BackLink onClick={() => setScreen('login')}>Kembali</BackLink>
          <StepHeader icon={KeyRound} title="Lupa Kata Sandi">
            Kami kirim tautan untuk membuat kata sandi baru.
          </StepHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setScreen('forgot-sent');
            }}
            className="space-y-4"
          >
            <AuthField
              id="forgot-email"
              label="Email Terdaftar"
              icon={Mail}
              type="email"
              required
              autoComplete="email"
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
            />
            <Button type="submit" fullWidth rightIcon={<ArrowRight className="w-4 h-4 shrink-0" />} className={PRIMARY_BTN}>
              Kirim Tautan Pemulihan
            </Button>
          </form>
        </div>
      )}

      {screen === 'forgot-sent' && (
        <div className="space-y-5 text-center py-2">
          <div className="w-12 h-12 rounded-full bg-[#EDF1EC] text-[#1E7145] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h1 className="type-elegant text-[#2B1A11]">Cek Email Anda</h1>
            <p className="type-lead text-[#7A6455] max-w-sm mx-auto">
              Tautan dikirim ke <strong className="text-[#2B1A11]">{email || 'email Anda'}</strong>.
            </p>
          </div>
          <Button
            type="button"
            fullWidth
            rightIcon={<ArrowRight className="w-4 h-4 shrink-0" />}
            className={PRIMARY_BTN}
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
            Lanjut Masuk
          </Button>
          <BackLink onClick={() => setScreen('login')}>Kembali</BackLink>
        </div>
      )}

      {screen === 'verify-email' && (
        <div className="space-y-5">
          <BackLink onClick={() => setScreen('login')}>Kembali</BackLink>
          <StepHeader icon={MailCheck} title="Verifikasi Email">
            Masukkan kode 6 digit dari email Anda.
          </StepHeader>
          <AuthField
            id="verify-otp"
            label="Kode Verifikasi"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={otpCode}
            onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
            placeholder="000000"
            className="font-mono tracking-[0.5em] text-center !text-lg"
          />
          <Button
            type="button"
            fullWidth
            rightIcon={<ArrowRight className="w-4 h-4 shrink-0" />}
            className={PRIMARY_BTN}
            onClick={() => handleDemoOneClick('pasangan')}
          >
            Verifikasi
          </Button>
        </div>
      )}

      {/* Simulasi pemilih akun Google */}
      <Modal
        open={googleModalOpen}
        onClose={() => setGoogleModalOpen(false)}
        judul="Pilih Akun Google"
        deskripsi="Pilih akun untuk melanjutkan ke Undangin Wedding Atelier."
        ukuran="sm"
      >
        <div className="space-y-2">
          {[
            { email: 'laras.bima@contoh.id', peran: 'pasangan' as const, initials: 'LB', name: 'Laras & Bima', role: 'Pasangan Pengantin', color: 'bg-[#3B2418]' },
            { email: 'admin.utama@undangin.id', peran: 'admin' as const, initials: 'RP', name: 'Rani Prameswari', role: 'Wedding Organizer', color: 'bg-[#2B1A11]' },
          ].map((a) => (
            <button
              key={a.email}
              type="button"
              onClick={() => handleSimulatedGoogleSelect(a.email, a.peran)}
              className="w-full p-3 rounded-[1.25rem] bg-[#FFFDF9] border border-[#EBE0D3] hover:border-[#3B2418] hover:bg-[#FCEBDD]/50 flex items-center gap-3 text-left transition-colors cursor-pointer group"
            >
              <div className={`w-9 h-9 rounded-full ${a.color} text-[#FCF6EE] font-medium text-xs flex items-center justify-center shrink-0`}>
                {a.initials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-[#2B1A11] group-hover:text-[#3B2418] transition-colors">{a.name}</p>
                <p className="text-xs text-[#7A6455] truncate">
                  {a.email} • {a.role}
                </p>
              </div>
            </button>
          ))}
        </div>
      </Modal>
    </AuthLayout>
  );
};

/* ==========================================================================
   Halaman Daftar
   ========================================================================== */

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();

  const templateSlug = searchParams.get('template');
  const planId = searchParams.get('plan');
  const redirect = searchParams.get('redirect');

  const [step, setStep] = useState<'form' | 'verify'>('form');
  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
    <AuthLayout mode="register">
      {step === 'form' ? (
        <div className="space-y-4">
          <AuthModeSwitch active="register" redirect={redirect} />

          <div className="space-y-1.5 text-center">
            <Ornament />
            <h1 className="type-elegant text-[#2B1A11]">Buat Akun</h1>
            {(templateSlug || planId) && (
              <p className="type-lead text-[#7A6455]">
                {templateSlug ? `Tema: ${templateSlug}` : `Paket ${planId?.toUpperCase()}`}
              </p>
            )}
          </div>

          <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
            <AuthField
              id="reg-nama"
              label="Nama Pasangan"
              icon={UserCheck}
              type="text"
              required
              autoComplete="name"
              autoFocus
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder="Contoh: Laras & Bima"
            />
            <AuthField
              id="reg-email"
              label="Email"
              icon={Mail}
              type="email"
              required
              autoComplete="email"
              inputMode="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="pasangan@email.com"
            />
            <AuthField
              id="reg-password"
              label="Kata Sandi"
              icon={Lock}
              type={showPassword ? 'text' : 'password'}
              required
              minLength={6}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 6 karakter"
              trailing={<PasswordToggle shown={showPassword} onToggle={() => setShowPassword((v) => !v)} />}
            />
            <Button
              type="submit"
              fullWidth
              loading={loading}
              rightIcon={<ArrowRight className="w-4 h-4 shrink-0" />}
              className={PRIMARY_BTN}
            >
              Buat Akun
            </Button>
          </form>

          <OrDivider label="atau" />

          <Button
            type="button"
            variant="outline"
            fullWidth
            className="!rounded-full !min-h-[44px] text-sm font-medium !border-[#3B2418]/25 text-[#3B2418] hover:!bg-[#FCEBDD]"
            leftIcon={<Sparkles className="w-4 h-4 text-[#D9773A]" />}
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
            Pakai Akun Demo
          </Button>

        </div>
      ) : (
        <div className="space-y-5">
          <BackLink onClick={() => setStep('form')}>Kembali</BackLink>
          <StepHeader icon={MailCheck} title="Verifikasi Email">
            Kode dikirim ke <strong className="text-[#2B1A11]">{email}</strong>.
          </StepHeader>
          <AuthField
            id="reg-otp"
            label="Kode Verifikasi"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
            placeholder="000000"
            className="font-mono tracking-[0.5em] text-center !text-lg"
          />
          <div className="space-y-2">
            <Button
              type="button"
              fullWidth
              loading={loading}
              rightIcon={<ArrowRight className="w-4 h-4 shrink-0" />}
              className={PRIMARY_BTN}
              onClick={handleCompleteVerification}
            >
              Verifikasi
            </Button>
            <Button
              type="button"
              variant="ghost"
              fullWidth
              className="!rounded-full text-[13px] font-medium text-[#7A6455]"
              onClick={() => setStep('form')}
            >
              Ubah Alamat Email
            </Button>
          </div>
        </div>
      )}
    </AuthLayout>
  );
};
