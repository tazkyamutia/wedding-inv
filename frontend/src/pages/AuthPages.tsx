import React, { useEffect, useId, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Eye, EyeOff, Mail, X } from 'lucide-react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { dataLayer } from '../lib/dataLayer';
import { startInvitationPath } from '../lib/flow';
import { GoogleCancelled, prepareGoogle, requestGoogleToken } from '../lib/googleAuth';
import { Button, Modal, SafeImage } from '../components/ui';
import { LottiePlayer, preloadLottie } from '../components/marketing/LottiePlayer';

/* ==========================================================================
   Konstanta & util
   ========================================================================== */

type Tab = 'login' | 'register';
type View = 'form' | 'forgot' | 'forgot-sent' | 'login-success' | 'register-success';
type Errors = Record<string, string>;

const TAB_PATH: Record<Tab, string> = { login: '/masuk', register: '/daftar' };

/** File Lottie di public/lottie. Hanya ornamen yang dimuat sejak awal. */
const LOTTIE = {
  ornament: 'ornament.json',
  loading: 'loading-rings.json',
  loginSuccess: 'login-success.json',
  registerSuccess: 'register-success.json',
  emailSent: 'email-sent.json',
};

/** Lama tampilan "berhasil masuk" sebelum pindah ke dasbor (durasi animasinya 1 dtk). */
const LOGIN_SUCCESS_MS = 1000;

const PANEL_EASE = [0.22, 1, 0.36, 1] as const;

/** Field "terisi" (latar krem tua, tanpa garis) → putih bergaris saat fokus. */
const INPUT =
  'w-full h-12 pt-[18px] pb-1.5 rounded-[12px] border text-base sm:text-[14px] text-[#2B1A11] placeholder:text-transparent focus:outline-none focus:bg-white focus:ring-[3px] transition-[border-color,box-shadow,background-color] duration-200';
const INPUT_OK = 'bg-[#F5EEE5] border-transparent hover:bg-[#F1E8DD] focus:border-[#3B2418] focus:ring-[#3B2418]/8';
const INPUT_ERR = 'bg-white border-[#B4552A] focus:border-[#B4552A] focus:ring-[#D9773A]/15';

const PRIMARY_BTN =
  '!bg-[#3B2418] hover:!bg-[#2E1C12] !text-[#FCF6EE] !rounded-[11px] !min-h-[42px] !shadow-none font-medium text-[13.5px] tracking-[0.01em] transition-colors cursor-pointer';

/** Judul kartu: serif, rata kiri seperti judul modal. */
const HEADING = 'font-serif-elegant text-[1.5rem] leading-[1.15] font-medium text-[#2B1A11] tracking-[-0.01em]';
const LEAD = 'text-[13px] leading-relaxed text-[#7A6455]';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
/** Nomor setelah +62: 8xx… (9–12 digit). Awalan 0 / 62 / +62 yang ikut diketik dibuang dulu. */
const WA_RE = /^8\d{7,11}$/;
const normalizeWa = (v: string) => v.replace(/[\s-]/g, '').replace(/^(?:\+?62|0)/, '');

/** Hanya izinkan redirect internal (mencegah open redirect ke situs lain). */
function safeRedirect(value: string | null): string | null {
  return value && value.startsWith('/') && !value.startsWith('//') ? value : null;
}

/** Tujuan setelah masuk/daftar: redirect eksplisit > template dipilih > dasbor. */
function nextPath(params: URLSearchParams, isAdmin = false): string {
  const redirect = safeRedirect(params.get('redirect'));
  // Akun admin hanya mengelola platform: selalu ke panel admin.
  if (isAdmin) return redirect?.startsWith('/admin') ? redirect : '/admin';
  if (redirect) return redirect;
  const template = params.get('template');
  if (template) return startInvitationPath(template);
  return isAdmin ? '/admin' : '/app';
}

/** Alamat tim bila email reset kata sandi tidak kunjung diterima. */
const SUPPORT_EMAIL = 'halo@sakralin.id';

/** Pesan umum setelah meminta reset (sama untuk email terdaftar maupun tidak). */
const FORGOT_GENERIC_MESSAGE =
  'Jika email tersebut terdaftar, kami telah mengirim tautan untuk mengatur ulang kata sandi. Tautan berlaku 1 jam.';

const RingsLoader = () => <LottiePlayer name={LOTTIE.loading} loop className="w-6 h-6 shrink-0" />;

/** Kekuatan kata sandi 0–4 (0 = kosong). */
function passwordStrength(pw: string): 0 | 1 | 2 | 3 | 4 {
  if (!pw) return 0;
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  if (pw.length < 8) return 1;
  return Math.min(4, Math.max(1, Math.ceil((score * 4) / 5))) as 1 | 2 | 3 | 4;
}
const STRENGTH = [
  { label: '', color: '' },
  { label: 'Lemah', color: '#B4552A' },
  { label: 'Cukup', color: '#D9773A' },
  { label: 'Kuat', color: '#7C8B4F' },
  { label: 'Sangat kuat', color: '#4F7350' },
];

/* ==========================================================================
   Latar foto (penuh di desktop, banner di HP) dengan gerak sinematik halus
   ========================================================================== */

/** Kelopak: posisi, ukuran, durasi jatuh, jeda, opasitas, geser samping, putaran, blur (kedalaman). */
const PETALS = [
  { left: 6, size: 12, dur: 19, delay: -2, o: 0.55, dx: 90, rot: 320, blur: 0 },
  { left: 18, size: 9, dur: 24, delay: -14, o: 0.35, dx: 60, rot: -260, blur: 1.5 },
  { left: 31, size: 14, dur: 21, delay: -8, o: 0.5, dx: 120, rot: 400, blur: 0 },
  { left: 63, size: 10, dur: 26, delay: -19, o: 0.3, dx: -70, rot: -300, blur: 2 },
  { left: 74, size: 13, dur: 20, delay: -5, o: 0.5, dx: 100, rot: 360, blur: 0 },
  { left: 86, size: 8, dur: 23, delay: -11, o: 0.35, dx: -50, rot: 280, blur: 1 },
  { left: 94, size: 11, dur: 22, delay: -16, o: 0.45, dx: -90, rot: -340, blur: 0.5 },
];

const Petal: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size * 1.25} viewBox="0 0 12 15" aria-hidden>
    <defs>
      <linearGradient id="authPetal" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#FCF6EE" />
        <stop offset="1" stopColor="#F7C9A3" />
      </linearGradient>
    </defs>
    <path d="M6 0C10 3.2 11.4 9 6 15 .6 9 2 3.2 6 0Z" fill="url(#authPetal)" />
  </svg>
);

const AuthBackdrop: React.FC = () => (
  <div aria-hidden className="relative h-40 -mx-4 overflow-hidden bg-[#2B1A11] select-none pointer-events-none lg:absolute lg:inset-0 lg:h-auto lg:mx-0">
    {/* Foto: muncul pelan lalu terus bergerak sangat lambat (zoom + geser). */}
    <motion.div
      className="absolute inset-0"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.6, ease: PANEL_EASE }}
    >
      <div className="absolute inset-0 auth-kenburns">
        <SafeImage
          src="https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=2000&q=80"
          alt=""
          className="absolute inset-0 w-full h-full object-cover object-[50%_40%]"
        />
      </div>
    </motion.div>
    <div className="absolute inset-0 bg-[#1E120B]/55" />
    {/* Cahaya hangat yang menyapu perlahan, seperti matahari sore di sela tirai. */}
    <div className="absolute -inset-[20%] auth-light bg-[radial-gradient(ellipse_40%_35%_at_30%_30%,rgba(247,201,163,0.22),transparent_70%)]" />
    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(20,11,6,0.6)_100%)]" />
    {/* Kelopak berguguran (dimatikan untuk reduced motion). */}
    {PETALS.map((pt, i) => (
      <span
        key={i}
        className="auth-petal"
        style={{
          left: `${pt.left}%`,
          filter: pt.blur ? `blur(${pt.blur}px)` : undefined,
          ['--dur' as string]: `${pt.dur}s`,
          ['--delay' as string]: `${pt.delay}s`,
          ['--o' as string]: pt.o,
          ['--dx' as string]: `${pt.dx}px`,
          ['--rot' as string]: `${pt.rot}deg`,
        } as React.CSSProperties}
      >
        <span style={{ animationDelay: `${pt.delay / 3}s` }}>
          <Petal size={pt.size} />
        </span>
      </span>
    ))}
  </div>
);

/** Ornamen Lottie rata kiri (digambar ulang tiap dipasang ulang). */
const CardOrnament = () => (
  <div aria-hidden className="flex">
    <LottiePlayer name={LOTTIE.ornament} className="w-[90px] h-3" />
  </div>
);

/* ==========================================================================
   Komponen form
   ========================================================================== */

interface AuthFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  icon?: React.ElementType;
  trailing?: React.ReactNode;
  error?: string;
  /** Berubah tiap submit gagal → animasi shake diputar ulang. */
  shake?: number;
  /** Elemen keterangan tambahan (mis. indikator kekuatan) di bawah input. */
  below?: React.ReactNode;
  /** Awalan teks di dalam field, mis. kode negara "+62". */
  prefix?: string;
  describedBy?: string;
}

/**
 * Field dengan label mengambang: label (elemen <label> asli) duduk di dalam field
 * lalu naik mengecil saat fokus/terisi. Hemat tinggi tanpa mengorbankan label.
 */
const AuthField: React.FC<AuthFieldProps> = ({
  id, label, icon: Icon, trailing, error, shake = 0, below, describedBy, prefix, className = '', ...input
}) => {
  const errorId = `${id}-error`;
  const describe = [error ? errorId : null, describedBy].filter(Boolean).join(' ') || undefined;
  const pad = prefix ? 'pl-[4.1rem]' : Icon ? 'pl-10' : 'pl-3.5';
  const labelLeft = prefix ? 'left-[4.1rem]' : Icon ? 'left-10' : 'left-3.5';
  return (
    <div>
      <div
        className={`relative ${error ? 'auth-shake' : ''}`}
        // Dua keyframe identik bergantian agar animasi CSS diputar ulang tiap submit.
        style={error ? { animationName: shake % 2 ? 'auth-shake-a' : 'auth-shake-b' } : undefined}
      >
        {Icon && <Icon aria-hidden className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9A8676] pointer-events-none" />}
        {prefix && (
          <span aria-hidden className="absolute left-3.5 top-1/2 -translate-y-1/2 pr-3 border-r border-[#DCCDBB] text-[14px] text-[#5C4636] pointer-events-none">
            {prefix}
          </span>
        )}
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describe}
          {...input}
          // Spasi sebagai placeholder: :placeholder-shown dipakai untuk mendeteksi field kosong.
          placeholder=" "
          className={`peer ${INPUT} ${error ? INPUT_ERR : INPUT_OK} ${pad} ${trailing ? 'pr-11' : 'pr-3.5'} ${className}`}
        />
        <label
          htmlFor={id}
          className={`absolute ${labelLeft} top-1/2 -translate-y-1/2 text-[14px] text-[#9A8676] pointer-events-none transition-all duration-150 ease-out motion-reduce:transition-none
            peer-focus:top-[8px] peer-focus:translate-y-0 peer-focus:text-[10.5px] peer-focus:tracking-[0.02em] peer-focus:text-[#8C7867]
            peer-[:not(:placeholder-shown)]:top-[8px] peer-[:not(:placeholder-shown)]:translate-y-0 peer-[:not(:placeholder-shown)]:text-[10.5px] peer-[:not(:placeholder-shown)]:tracking-[0.02em]
            peer-autofill:top-[8px] peer-autofill:translate-y-0 peer-autofill:text-[10.5px]`}
        >
          {label}
        </label>
        {trailing && <div className="absolute right-1.5 top-1/2 -translate-y-1/2">{trailing}</div>}
      </div>
      {below}
      <p id={errorId} className="mt-1 text-[12px] leading-snug text-[#B4552A] empty:hidden" aria-live="polite">
        {error ?? ''}
      </p>
    </div>
  );
};

const PasswordToggle: React.FC<{ shown: boolean; onToggle: () => void; controls: string }> = ({ shown, onToggle, controls }) => (
  <button
    type="button"
    onClick={onToggle}
    aria-label={shown ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
    aria-pressed={shown}
    aria-controls={controls}
    className="w-9 h-9 rounded-[8px] flex items-center justify-center text-[#9A8676] hover:text-[#3B2418] hover:bg-[#F6EEE4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B2418]/40 transition-colors cursor-pointer"
  >
    {shown ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
  </button>
);

const StrengthMeter: React.FC<{ id: string; password: string }> = ({ id, password }) => {
  const level = passwordStrength(password);
  if (!level) return null;
  const { label, color } = STRENGTH[level];
  return (
    <div className="mt-1.5 flex items-center gap-2.5">
      <div className="flex-1 grid grid-cols-4 gap-1" aria-hidden>
        {[1, 2, 3, 4].map((n) => (
          <span key={n} className="h-1 rounded-full bg-[#EBE0D3] overflow-hidden">
            <span
              className="block h-full rounded-full transition-[width,background-color] duration-300 ease-out motion-reduce:transition-none"
              style={{ width: n <= level ? '100%' : '0%', backgroundColor: color }}
            />
          </span>
        ))}
      </div>
      <p id={id} className="text-[11px] font-medium shrink-0" style={{ color }} aria-live="polite">
        <span className="sr-only">Kekuatan kata sandi: </span>
        {label}
      </p>
    </div>
  );
};

const GoogleButton: React.FC<{ onClick: () => void; disabled?: boolean }> = ({ onClick, disabled }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    aria-describedby="google-error"
    className="w-full h-[42px] rounded-[11px] bg-white border border-[#E6DACB] hover:border-[#3B2418]/35 hover:bg-[#FFFDF9] text-[13.5px] font-medium text-[#2B1A11] flex items-center justify-center gap-2.5 transition-colors cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B2418]/40"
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

const OrDivider = () => (
  <div className="flex items-center gap-3 text-[10.5px] uppercase tracking-[0.18em] text-[#A8968A]">
    <span className="h-px flex-1 bg-[#EAE0D3]" />
    atau
    <span className="h-px flex-1 bg-[#EAE0D3]" />
  </div>
);

const BackLink: React.FC<{ onClick: () => void; children: React.ReactNode }> = ({ onClick, children }) => (
  <button
    type="button"
    onClick={onClick}
    className="-ml-1 px-1 py-1 rounded-full text-[13px] font-medium text-[#7A6455] hover:text-[#3B2418] inline-flex items-center gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B2418]/40"
  >
    <ArrowLeft className="w-4 h-4" />
    {children}
  </button>
);

/** Tombol utama: saat proses, panah diganti cincin Lottie dan teks "Memproses...". */
const SubmitButton: React.FC<{ loading: boolean; children: React.ReactNode; type?: 'submit' | 'button'; onClick?: () => void }> = ({
  loading, children, type = 'submit', onClick,
}) => (
  <Button
    type={type}
    fullWidth
    loading={loading}
    loadingIndicator={<RingsLoader />}
    rightIcon={<ArrowRight className="w-4 h-4 shrink-0" />}
    className={PRIMARY_BTN}
    onClick={onClick}
  >
    {loading ? 'Memproses...' : children}
  </Button>
);

/** Tab Masuk / Daftar (pola WAI-ARIA tabs: panah kiri/kanan, Home/End). */
const AuthTabs: React.FC<{ tab: Tab; onChange: (t: Tab) => void; panelId: string }> = ({ tab, onChange, panelId }) => {
  const refs = useRef<Record<Tab, HTMLButtonElement | null>>({ login: null, register: null });
  const items: { key: Tab; label: string }[] = [
    { key: 'login', label: 'Masuk' },
    { key: 'register', label: 'Daftar' },
  ];
  const onKeyDown = (e: React.KeyboardEvent) => {
    const order: Tab[] = ['login', 'register'];
    const idx = order.indexOf(tab);
    let next: Tab | null = null;
    if (e.key === 'ArrowRight') next = order[(idx + 1) % 2];
    if (e.key === 'ArrowLeft') next = order[(idx + 1) % 2];
    if (e.key === 'Home') next = 'login';
    if (e.key === 'End') next = 'register';
    if (next) {
      e.preventDefault();
      onChange(next);
      refs.current[next]?.focus();
    }
  };
  return (
    <div
      role="tablist"
      aria-label="Masuk atau daftar"
      onKeyDown={onKeyDown}
      className="inline-flex p-1 rounded-full bg-[#F1E8DD]"
    >
      {items.map((item) => {
        const active = item.key === tab;
        return (
          <button
            key={item.key}
            ref={(el) => { refs.current[item.key] = el; }}
            id={`auth-tab-${item.key}`}
            type="button"
            role="tab"
            aria-selected={active}
            aria-controls={panelId}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(item.key)}
            className={`relative h-8 px-5 rounded-full text-[13px] font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9773A]/60 ${
              active ? 'text-[#2B1A11]' : 'text-[#8C7867] hover:text-[#3B2418]'
            }`}
          >
            {active && (
              <motion.span
                layoutId="authTabPill"
                className="absolute inset-0 rounded-full bg-white shadow-[0_1px_2px_rgba(43,26,17,0.12)]"
                transition={{ type: 'spring', stiffness: 420, damping: 36 }}
              />
            )}
            <span className="relative z-10">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
};

/** Tombol tutup (×) seperti modal: kembali ke beranda. */
const CloseLink = () => (
  <Link
    to="/"
    aria-label="Tutup dan kembali ke beranda"
    className="w-8 h-8 shrink-0 rounded-full flex items-center justify-center text-[#7A6455] bg-[#F1E8DD] hover:bg-[#EADFD1] hover:text-[#2B1A11] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9773A]/60"
  >
    <X className="w-4 h-4" />
  </Link>
);

/** Layar hasil (sukses / email terkirim) di dalam kartu, dengan judul yang menerima fokus. */
const ResultView: React.FC<{
  lottie: string;
  size: string;
  title: string;
  children?: React.ReactNode;
  lottieClassName?: string;
}> = ({ lottie, size, title, children, lottieClassName = '' }) => {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => headingRef.current?.focus(), []);
  return (
    <div className="text-center space-y-3 py-2">
      <LottiePlayer name={lottie} fallback="reduced" className={`${size} mx-auto ${lottieClassName}`} />
      <div className="space-y-1">
        <h1 ref={headingRef} tabIndex={-1} className={`${HEADING} focus:outline-none`}>
          {title}
        </h1>
        {children}
      </div>
    </div>
  );
};

/* ==========================================================================
   Halaman Masuk / Daftar
   ========================================================================== */

export const AuthPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const panelId = useId();

  // Tab mengikuti URL: #/masuk atau #/daftar (query redirect/template/plan dipertahankan).
  const tab: Tab = location.pathname.startsWith('/daftar') ? 'register' : 'login';
  // #/lupa-sandi langsung membuka form lupa kata sandi.
  const isForgotRoute = location.pathname.startsWith('/lupa-sandi');
  const templateSlug = searchParams.get('template');
  const fromCreate = Boolean(templateSlug) || (searchParams.get('redirect') || '').includes('buat=');

  const [view, setView] = useState<View>(isForgotRoute ? 'forgot' : 'form');
  const [forgotMessage, setForgotMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [shake, setShake] = useState(0);
  const [announce, setAnnounce] = useState('');
  const [successName, setSuccessName] = useState('');
  const [registerTarget, setRegisterTarget] = useState('/app');
  const [termsOpen, setTermsOpen] = useState(false);
  // Google: undefined = memeriksa, null = belum diaktifkan di backend.
  const [googleClientId, setGoogleClientId] = useState<string | null | undefined>(undefined);
  const [googleError, setGoogleError] = useState('');

  // Form Masuk
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  // Form Daftar
  const [regNama, setRegNama] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regWa, setRegWa] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [agree, setAgree] = useState(false);
  // Lupa kata sandi
  const [forgotEmail, setForgotEmail] = useState('');

  const redirectTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(redirectTimer.current), []);

  // Admin yang sudah masuk lalu membuka #/masuk atau #/daftar langsung ke panel admin.
  useEffect(() => {
    if (dataLayer.getSessionSync()?.peran === 'admin') navigate(nextPath(searchParams, true), { replace: true });
    // Hanya saat halaman dibuka.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Ornamen satu-satunya Lottie yang dimuat sejak awal.
  useEffect(() => preloadLottie(LOTTIE.ornament), []);

  // Siapkan Google lebih awal agar popup bisa dibuka langsung saat tombol ditekan.
  useEffect(() => {
    let active = true;
    dataLayer.getGoogleClientId().then((id) => {
      if (!active) return;
      setGoogleClientId(id);
      if (id) prepareGoogle(id).catch(() => {});
    });
    return () => {
      active = false;
    };
  }, []);

  // Pindah tab lewat URL (navbar, CTA, tombol kembali browser) → kembali ke form.
  useEffect(() => {
    setView(isForgotRoute ? 'forgot' : 'form');
    setErrors({});
    setAnnounce('');
    setGoogleError('');
  }, [tab, isForgotRoute]);

  const changeTab = (next: Tab) => {
    if (next === tab || loading) return;
    navigate({ pathname: TAB_PATH[next], search: location.search }, { replace: true });
  };

  /** Tampilkan error, goyangkan field, dan fokuskan field pertama yang salah. */
  const fail = (errs: Errors) => {
    setErrors(errs);
    setShake((n) => n + 1);
    // Field sudah ada di DOM (hanya isinya yang berubah), jadi bisa langsung difokuskan.
    document.getElementById(Object.keys(errs)[0])?.focus();
  };

  const clearError = (key: string) =>
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });

  /** Loader tombol baru dimuat saat pengguna mulai mengisi form. */
  const warmLoader = () => preloadLottie(LOTTIE.loading);

  /* ---------- Masuk ---------- */

  const finishLogin = (nama: string, target: string) => {
    setSuccessName(nama);
    setView('login-success');
    setAnnounce(`Berhasil masuk. Selamat datang, ${nama}. Mengarahkan ke dasbor.`);
    redirectTimer.current = window.setTimeout(() => navigate(target, { replace: true }), LOGIN_SUCCESS_MS);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Errors = {};
    if (!email.trim()) errs['login-email'] = 'Email wajib diisi.';
    else if (!EMAIL_RE.test(email.trim())) errs['login-email'] = 'Format email belum benar, contoh: nama@email.com.';
    if (!password) errs['login-password'] = 'Kata sandi wajib diisi.';
    if (Object.keys(errs).length) return fail(errs);

    setErrors({});
    setLoading(true);
    preloadLottie(LOTTIE.loginSuccess); // dimuat sambil menunggu respons
    try {
      const user = await dataLayer.loginWithEmail(email.trim(), password);
      setLoading(false);
      // Admin langsung ke panel admin tanpa layar sambutan.
      if (user.peran === 'admin') return navigate(nextPath(searchParams, true), { replace: true });
      finishLogin(user.nama, nextPath(searchParams, false));
    } catch (err) {
      setLoading(false);
      fail({ 'login-password': err instanceof Error ? err.message : 'Gagal masuk ke akun.' });
    }
  };

  /** Masuk atau daftar dengan akun Google (akun baru dibuat otomatis oleh backend). */
  const handleGoogle = async () => {
    setGoogleError('');
    if (googleClientId === null) {
      setGoogleError('Masuk dengan Google belum diaktifkan. Silakan gunakan email untuk sementara.');
      return;
    }
    try {
      // Popup dibuka lebih dulu (masih dalam klik), baru status memproses ditampilkan.
      const accessToken = await requestGoogleToken();
      setLoading(true);
      preloadLottie(LOTTIE.loginSuccess);
      const { user, created } = await dataLayer.loginWithGoogle(accessToken);
      setLoading(false);
      if (user.peran === 'admin') return navigate(nextPath(searchParams, true), { replace: true });
      const target = nextPath(searchParams, false);
      finishLogin(user.nama, created && target === '/app' ? '/app?buat=' : target);
    } catch (err) {
      setLoading(false);
      if (err instanceof GoogleCancelled) return;
      setGoogleError(err instanceof Error ? err.message : 'Gagal masuk dengan Google.');
    }
  };

  /* ---------- Daftar ---------- */

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Errors = {};
    const wa = normalizeWa(regWa);
    if (regNama.trim().length < 3) errs['reg-nama'] = 'Nama lengkap minimal 3 huruf.';
    if (!regEmail.trim()) errs['reg-email'] = 'Email wajib diisi.';
    else if (!EMAIL_RE.test(regEmail.trim())) errs['reg-email'] = 'Format email belum benar, contoh: nama@email.com.';
    if (!wa) errs['reg-wa'] = 'Nomor WhatsApp wajib diisi.';
    else if (!WA_RE.test(wa)) errs['reg-wa'] = 'Gunakan nomor Indonesia, contoh: 812 3456 7890.';
    if (regPassword.length < 8) errs['reg-password'] = 'Kata sandi minimal 8 karakter.';
    if (!agree) errs['reg-agree'] = 'Setujui Syarat & Ketentuan untuk melanjutkan.';
    if (Object.keys(errs).length) return fail(errs);

    setErrors({});
    setLoading(true);
    preloadLottie(LOTTIE.registerSuccess);
    try {
      const user = await dataLayer.registerAccount({
        nama: regNama.trim(),
        email: regEmail.trim(),
        password: regPassword,
        whatsapp: `+62${wa}`,
      });
      // Dasbor polos → buka langsung form buat undangan.
      const target = nextPath(searchParams);
      setRegisterTarget(target === '/app' ? '/app?buat=' : target);
      setSuccessName(user.nama);
      setView('register-success');
      setAnnounce(`Akun berhasil dibuat. Selamat datang, ${user.nama}.`);
    } catch (err) {
      fail({ 'reg-email': err instanceof Error ? err.message : 'Gagal membuat akun.' });
    } finally {
      setLoading(false);
    }
  };

  /* ---------- Lupa kata sandi ---------- */

  const openForgot = () => {
    setForgotEmail(email);
    setErrors({});
    setView('forgot');
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail.trim()) return fail({ 'forgot-email': 'Email wajib diisi.' });
    if (!EMAIL_RE.test(forgotEmail.trim())) return fail({ 'forgot-email': 'Format email belum benar, contoh: nama@email.com.' });
    setErrors({});
    setLoading(true);
    preloadLottie(LOTTIE.emailSent);
    try {
      // Server selalu menjawab pesan umum yang sama (tidak membocorkan apakah email terdaftar).
      const message = await dataLayer.requestPasswordReset(forgotEmail.trim());
      setForgotMessage(message);
      setView('forgot-sent');
      setAnnounce(message || FORGOT_GENERIC_MESSAGE);
    } catch (err) {
      fail({ 'forgot-email': err instanceof Error ? err.message : 'Gagal mengirim permintaan. Coba lagi.' });
    } finally {
      setLoading(false);
    }
  };

  const backToLogin = () => {
    setErrors({});
    setAnnounce('');
    setView('form');
    if (isForgotRoute) navigate({ pathname: '/masuk', search: location.search }, { replace: true });
  };

  /* ---------- Render ---------- */

  const isForm = view === 'form';
  const title = tab === 'login' ? 'Masuk ke Akun Anda' : 'Buat Akun Baru';
  // Keterangan hanya bila ada konteks (datang dari "Pakai template"); selain itu cukup judul.
  const context = fromCreate ? 'Masuk atau daftar dulu agar undangan Anda tersimpan.' : '';

  return (
    // Model modal: satu kartu ringkas di tengah, di atas foto penuh (HP: foto jadi banner, kartu menumpuk ke atasnya).
    <div className="relative min-h-[calc(100dvh-73px)] flex flex-col lg:items-center lg:justify-center px-4 pb-8 lg:py-5 overflow-hidden">
      <AuthBackdrop />

      <div className="relative z-10 w-full max-w-[400px] mx-auto -mt-8 lg:mt-0">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: PANEL_EASE }}
            className="relative w-full rounded-[24px] bg-[#FFFDF9] border border-[#EBE0D3] lg:border-white/60 shadow-[0_24px_60px_-28px_rgba(30,18,11,0.55)]"
          >
            <div className="px-5 py-5 sm:px-6">
            {/* Pengumuman pembaca layar untuk hasil (berhasil masuk/daftar, email terkirim). */}
            <p className="sr-only" role="status" aria-live="polite">{announce}</p>

            <MotionConfig reducedMotion="user">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={isForm ? `form-${tab}` : view}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                >
                  {isForm && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-3">
                        <AuthTabs tab={tab} onChange={changeTab} panelId={panelId} />
                        <CloseLink />
                      </div>

                      <div className="space-y-1">
                        {/* key = tab → ornamen digambar ulang setiap pindah tab. */}
                        <CardOrnament key={tab} />
                        <h1 className={HEADING}>{title}</h1>
                        {context && <p className={LEAD}>{context}</p>}
                      </div>

                      <div id={panelId} role="tabpanel" aria-labelledby={`auth-tab-${tab}`} onFocusCapture={warmLoader}>
                        {tab === 'login' ? (
                          <form onSubmit={handleLogin} className="space-y-2.5" noValidate>
                            <AuthField
                              id="login-email"
                              label="Email"
                              icon={Mail}
                              type="email"
                              autoComplete="email"
                              inputMode="email"
                              value={email}
                              onChange={(e) => { setEmail(e.target.value); clearError('login-email'); }}
                              error={errors['login-email']}
                              shake={shake}
                            />
                            <AuthField
                              id="login-password"
                              label="Kata Sandi"
                              type={showPassword ? 'text' : 'password'}
                              autoComplete="current-password"
                              value={password}
                              onChange={(e) => { setPassword(e.target.value); clearError('login-password'); }}
                              error={errors['login-password']}
                              shake={shake}
                              trailing={<PasswordToggle shown={showPassword} controls="login-password" onToggle={() => setShowPassword((v) => !v)} />}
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
                                onClick={openForgot}
                                className="tap-target rounded-full px-1 text-[13px] font-medium text-[#3B2418] hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B2418]/40"
                              >
                                Lupa kata sandi?
                              </button>
                            </div>
                            <SubmitButton loading={loading}>Masuk</SubmitButton>
                          </form>
                        ) : (
                          <form onSubmit={handleRegister} className="space-y-2.5" noValidate>
                            <AuthField
                              id="reg-nama"
                              label="Nama Lengkap"
                              type="text"
                              autoComplete="name"
                              value={regNama}
                              onChange={(e) => { setRegNama(e.target.value); clearError('reg-nama'); }}
                              error={errors['reg-nama']}
                              shake={shake}
                            />
                            <div className="space-y-2.5">
                            <AuthField
                              id="reg-email"
                              label="Email"
                              icon={Mail}
                              type="email"
                              autoComplete="email"
                              inputMode="email"
                              value={regEmail}
                              onChange={(e) => { setRegEmail(e.target.value); clearError('reg-email'); }}
                              error={errors['reg-email']}
                              shake={shake}
                            />
                            <AuthField
                              id="reg-wa"
                              label="Nomor WhatsApp"
                              type="tel"
                              autoComplete="tel"
                              inputMode="tel"
                              value={regWa}
                              onChange={(e) => { setRegWa(e.target.value); clearError('reg-wa'); }}
                              prefix="+62"
                              error={errors['reg-wa']}
                              shake={shake}
                            />
                            </div>
                            <AuthField
                              id="reg-password"
                              label="Kata Sandi"
                              type={showRegPassword ? 'text' : 'password'}
                              autoComplete="new-password"
                              value={regPassword}
                              onChange={(e) => { setRegPassword(e.target.value); clearError('reg-password'); }}
                              error={errors['reg-password']}
                              shake={shake}
                              describedBy="reg-password-strength"
                              below={<StrengthMeter id="reg-password-strength" password={regPassword} />}
                              trailing={<PasswordToggle shown={showRegPassword} controls="reg-password" onToggle={() => setShowRegPassword((v) => !v)} />}
                            />
                            <div className="space-y-1">
                              <div
                                className={`flex items-start gap-2 ${errors['reg-agree'] ? 'auth-shake' : ''}`}
                                style={errors['reg-agree'] ? { animationName: shake % 2 ? 'auth-shake-a' : 'auth-shake-b' } : undefined}
                              >
                                <input
                                  id="reg-agree"
                                  type="checkbox"
                                  checked={agree}
                                  onChange={(e) => { setAgree(e.target.checked); clearError('reg-agree'); }}
                                  aria-invalid={errors['reg-agree'] ? true : undefined}
                                  aria-describedby={errors['reg-agree'] ? 'reg-agree-error' : undefined}
                                  className="mt-0.5 w-4 h-4 shrink-0 rounded border-[#EBE0D3] accent-[#3B2418] cursor-pointer"
                                />
                                <label htmlFor="reg-agree" className="text-[12.5px] leading-snug text-[#7A6455] cursor-pointer select-none">
                                  Saya setuju dengan{' '}
                                  <button
                                    type="button"
                                    onClick={() => setTermsOpen(true)}
                                    className="tap-target font-medium text-[#3B2418] underline underline-offset-2 cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B2418]/40"
                                  >
                                    Syarat &amp; Ketentuan
                                  </button>
                                  .
                                </label>
                              </div>
                              <p id="reg-agree-error" className="text-[12px] leading-snug text-[#B4552A] empty:hidden" aria-live="polite">
                                {errors['reg-agree'] ?? ''}
                              </p>
                            </div>
                            <SubmitButton loading={loading}>Daftar</SubmitButton>
                          </form>
                        )}

                        <div className="mt-3.5 space-y-3">
                          <OrDivider />
                          <GoogleButton onClick={handleGoogle} disabled={loading || googleClientId === undefined} />
                          <p id="google-error" className="text-[12px] leading-snug text-[#B4552A] text-center empty:hidden" aria-live="polite">
                            {googleError}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {view === 'forgot' && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-3">
                        <BackLink onClick={backToLogin}>Kembali ke Masuk</BackLink>
                        <CloseLink />
                      </div>
                      <div className="space-y-1.5">
                        <CardOrnament />
                        <h1 className={HEADING}>Lupa kata sandi</h1>
                        <p className={LEAD}>
                          Masukkan email akun Anda. Kami akan mengirim tautan untuk membuat kata sandi baru (berlaku 1 jam).
                        </p>
                      </div>
                      <form onSubmit={handleForgot} className="space-y-3" noValidate>
                        <AuthField
                          id="forgot-email"
                          label="Email Terdaftar"
                          icon={Mail}
                          type="email"
                          autoComplete="email"
                          inputMode="email"
                          autoFocus
                          value={forgotEmail}
                          onChange={(e) => { setForgotEmail(e.target.value); clearError('forgot-email'); }}
                          error={errors['forgot-email']}
                          shake={shake}
                          onFocus={warmLoader}
                        />
                        <SubmitButton loading={loading}>Kirim Tautan Reset</SubmitButton>
                      </form>
                    </div>
                  )}

                  {view === 'forgot-sent' && (
                    <div className="space-y-2">
                      {/* Digeser 12px agar centang (x=46 dari 120, skala 104px) sejajar tengah judul. */}
                      <ResultView lottie={LOTTIE.emailSent} size="w-[104px] h-[104px]" lottieClassName="-mb-1 translate-x-[12px]" title="Cek email Anda">
                        <p className={`${LEAD} max-w-sm mx-auto`}>{forgotMessage || FORGOT_GENERIC_MESSAGE}</p>
                        <p className={`${LEAD} max-w-sm mx-auto`}>
                          Tidak menerima email dalam beberapa menit? Periksa folder spam, atau hubungi{' '}
                          <a className="font-medium text-[#3B2418] underline" href={`mailto:${SUPPORT_EMAIL}`}>
                            {SUPPORT_EMAIL}
                          </a>
                          .
                        </p>
                      </ResultView>
                      <SubmitButton loading={false} type="button" onClick={backToLogin}>Kembali ke Masuk</SubmitButton>
                    </div>
                  )}

                  {view === 'login-success' && (
                    <ResultView lottie={LOTTIE.loginSuccess} size="w-[72px] h-[72px]" title="Berhasil masuk">
                      <p className={LEAD}>Selamat datang, {successName}. Mengarahkan ke dasbor…</p>
                    </ResultView>
                  )}

                  {view === 'register-success' && (
                    <div className="space-y-2">
                      <ResultView lottie={LOTTIE.registerSuccess} size="w-[128px] h-[128px]" title="Akun berhasil dibuat">
                        <p className={LEAD}>
                          Selamat datang, {successName}.
                        </p>
                      </ResultView>
                      <SubmitButton loading={false} type="button" onClick={() => navigate(registerTarget)}>
                        Mulai buat undangan
                      </SubmitButton>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </MotionConfig>
            </div>
          </motion.div>
      </div>


      {/* Syarat & Ketentuan (isi sama dengan footer) */}
      <Modal open={termsOpen} onClose={() => setTermsOpen(false)} judul="Syarat & Ketentuan Layanan" deskripsi="Transparansi & komitmen bebas iklan" ukuran="sm">
        <div className="space-y-3 text-sm text-[#4A4A48] leading-relaxed">
          <p><strong>1. Bebas Iklan:</strong> Undangan Anda bebas dari banner promosi pihak ketiga dan video sponsor.</p>
          <p><strong>2. 0% Potongan Hadiah:</strong> Amplop digital dan transfer masuk 100% ke rekening atau QRIS pribadi calon pengantin.</p>
          <p><strong>3. Masa Aktif:</strong> Undangan aktif sesuai paket yang dipilih dengan data arsip yang aman.</p>
          <p><strong>4. Privasi Kontak:</strong> Nomor WhatsApp Anda dan tamu hanya dipakai untuk pengiriman undangan, tidak diperjualbelikan.</p>
        </div>
      </Modal>
    </div>
  );
};

/* ==========================================================================
   Atur ulang kata sandi (#/reset-sandi?token=...)
   ========================================================================== */

export const ResetPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [shake, setShake] = useState(0);
  const [loading, setLoading] = useState(false);
  const [doneName, setDoneName] = useState<string | null>(null);
  const [tokenInvalid, setTokenInvalid] = useState(!token);
  const redirectTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(redirectTimer.current), []);

  const fail = (errs: Errors) => {
    setErrors(errs);
    setShake((n) => n + 1);
    document.getElementById(Object.keys(errs)[0])?.focus();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Errors = {};
    if (password.length < 8) errs['reset-password'] = 'Kata sandi minimal 8 karakter.';
    if (!confirm) errs['reset-confirm'] = 'Ulangi kata sandi baru.';
    else if (confirm !== password) errs['reset-confirm'] = 'Konfirmasi kata sandi tidak sama.';
    if (Object.keys(errs).length) return fail(errs);

    setErrors({});
    setLoading(true);
    preloadLottie(LOTTIE.loginSuccess);
    try {
      const user = await dataLayer.resetPassword(token, password);
      setDoneName(user.nama);
      redirectTimer.current = window.setTimeout(
        () => navigate(user.peran === 'admin' ? '/admin' : '/app', { replace: true }),
        1600
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal mengatur ulang kata sandi.';
      if (/tautan|token|kedaluwarsa/i.test(msg)) setTokenInvalid(true);
      fail({ 'reset-password': msg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-[calc(100dvh-73px)] flex flex-col lg:items-center lg:justify-center px-4 pb-8 lg:py-5 overflow-hidden">
      <AuthBackdrop />
      <div className="relative z-10 w-full max-w-[400px] mx-auto -mt-8 lg:mt-0">
        <div className="relative w-full rounded-[24px] bg-[#FFFDF9] border border-[#EBE0D3] lg:border-white/60 shadow-[0_24px_60px_-28px_rgba(30,18,11,0.55)]">
          <div className="px-5 py-5 sm:px-6">
            {doneName ? (
              <div role="status" aria-live="polite">
                <ResultView lottie={LOTTIE.loginSuccess} size="w-[72px] h-[72px]" title="Kata sandi diperbarui">
                  <p className={LEAD}>Selamat datang kembali, {doneName}. Mengarahkan ke dasbor…</p>
                </ResultView>
              </div>
            ) : tokenInvalid ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <BackLink onClick={() => navigate('/masuk')}>Kembali ke Masuk</BackLink>
                  <CloseLink />
                </div>
                <div className="space-y-1.5">
                  <CardOrnament />
                  <h1 className={HEADING}>Tautan tidak valid</h1>
                  <p className={LEAD}>
                    Tautan reset tidak valid atau sudah kedaluwarsa (berlaku 1 jam dan hanya bisa dipakai sekali).
                    Silakan minta tautan baru.
                  </p>
                </div>
                <SubmitButton loading={false} type="button" onClick={() => navigate('/lupa-sandi')}>
                  Minta Tautan Baru
                </SubmitButton>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <BackLink onClick={() => navigate('/masuk')}>Kembali ke Masuk</BackLink>
                  <CloseLink />
                </div>
                <div className="space-y-1.5">
                  <CardOrnament />
                  <h1 className={HEADING}>Buat kata sandi baru</h1>
                  <p className={LEAD}>
                    Minimal 8 karakter. Setelah disimpan, Anda langsung masuk dan perangkat lain akan dikeluarkan.
                  </p>
                </div>
                <form onSubmit={handleSubmit} className="space-y-2.5" noValidate>
                  <AuthField
                    id="reset-password"
                    label="Kata Sandi Baru"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    autoFocus
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    error={errors['reset-password']}
                    shake={shake}
                    describedBy="reset-password-strength"
                    below={<StrengthMeter id="reset-password-strength" password={password} />}
                    trailing={
                      <PasswordToggle
                        shown={showPassword}
                        controls="reset-password"
                        onToggle={() => setShowPassword((v) => !v)}
                      />
                    }
                  />
                  <AuthField
                    id="reset-confirm"
                    label="Ulangi Kata Sandi Baru"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    error={errors['reset-confirm']}
                    shake={shake}
                  />
                  <SubmitButton loading={loading}>Simpan &amp; Masuk</SubmitButton>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
