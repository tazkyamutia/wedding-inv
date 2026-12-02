import React, { useEffect, useMemo, useRef, useState } from 'react';
import { PhoneMockup } from '../legacy/components/PhoneMockup';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  CalendarX2,
  Eye,
  Globe,
  Lock,
  Monitor,
  Palette,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { Invitation, Template } from '../types';
import { ApiError, dataLayer, PublicInvitation } from '../lib/dataLayer';
import {
  ambilKataSandiUndangan,
  hapusKataSandiUndangan,
  simpanKataSandiUndangan,
} from '../lib/invitationPassword';
import { sanitizeGuestName } from '../lib/date';
import { AVAILABLE_THEME_LIST, getThemeBySlug } from '../themes';
import { listRegisteredCoverVariants } from '../engine/covers/registry';
import { InvitationRenderer } from '../engine/InvitationRenderer';
import { Button, Input, Skeleton } from '../components/ui';

export const PublicInvitationPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams, setSearchParams] = useSearchParams();

  const rawTo = searchParams.get('to');
  const temaParam = searchParams.get('tema');
  const sampulParam = searchParams.get('sampul');
  const langParam = searchParams.get('lang') as 'id' | 'en' | null;
  const statusSimParam = searchParams.get('status') as 'draf' | 'terbit' | 'kedaluwarsa' | null;
  /** `frame=1`: dimuat di dalam bingkai HP (iframe) → tampil persis seperti di HP asli. */
  const isFrame = searchParams.get('frame') === '1';

  const [invitation, setInvitation] = useState<Invitation | null>(null);
  const [template, setTemplate] = useState<Template | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const [passwordInput, setPasswordInput] = useState<string>('');
  const [passwordError, setPasswordError] = useState<string | undefined>(undefined);
  const [unlocking, setUnlocking] = useState(false);
  const [locked, setLocked] = useState(false);
  /** Server menjawab 410: masa aktif undangan sudah berakhir. */
  const [ended, setEnded] = useState(false);
  /** Galat lain saat memuat (mis. 429 terlalu banyak percobaan, koneksi putus). */
  const [loadError, setLoadError] = useState<string | null>(null);
  const [coupleLabel, setCoupleLabel] = useState('');
  const [switcherOpen, setSwitcherOpen] = useState<boolean>(false);
  // Tampilan mengikuti perangkat: layar lebar di laptop/desktop (>= 1024px),
  // tampilan HP asli di ponsel. Bingkai HP hanya pratinjau opsional pemilik.
  const [desktopDeviceView, setDesktopDeviceView] = useState<'phone' | 'desktop'>('desktop');

  // Alat uji tema/sampul hanya untuk pemilik undangan, bukan untuk tamu.
  const viewer = dataLayer.getSessionSync();
  const isOwnerView = Boolean(viewer && invitation && (viewer.id === invitation.ownerId || viewer.peran === 'admin'));

  const applyPublic = (pub: PublicInvitation) => {
    setCoupleLabel(pub.namaPasangan || '');
    if (pub.privasi.terkunci || !pub.config) {
      setLocked(true);
      return;
    }
    setLocked(false);
    setInvitation({ ...pub, config: pub.config, privasi: { kedaluwarsa: pub.privasi.kedaluwarsa } });
  };

  useEffect(() => {
    let mounted = true;
    const key = slug || '';
    setLoading(true);
    setEnded(false);
    setLoadError(null);

    // Kata sandi yang sudah dibuka di tab ini (mis. oleh halaman luar sebelum
    // bingkai HP dimuat, atau sebelum muat ulang) dipakai langsung.
    const stored = ambilKataSandiUndangan(key);

    dataLayer
      .getPublicInvitation(key, stored)
      .catch((err) => {
        // Kata sandi tersimpan sudah tidak berlaku → lupakan & tampilkan form kunci.
        if (stored && err instanceof ApiError && err.status === 403) {
          hapusKataSandiUndangan([key]);
          return dataLayer.getPublicInvitation(key);
        }
        throw err;
      })
      .then(async (pub) => {
        if (!mounted) return;
        if (pub) {
          if (stored && !pub.privasi.terkunci && pub.config) {
            simpanKataSandiUndangan([key, pub.id], stored);
          }
          applyPublic(pub);
          const tpl = await dataLayer.getTemplateBySlug(pub.templateId).catch(() => null);
          if (mounted) setTemplate(tpl);
        }
      })
      .catch((err) => {
        if (!mounted) return;
        if (err instanceof ApiError && err.status === 410) setEnded(true);
        else setLoadError(err instanceof Error ? err.message : 'Undangan gagal dimuat. Silakan coba lagi.');
      })
      .finally(() => mounted && setLoading(false));

    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    const kataSandi = passwordInput.trim();
    setUnlocking(true);
    setPasswordError(undefined);
    try {
      const pub = await dataLayer.getPublicInvitation(slug || '', kataSandi);
      if (pub) {
        // Simpan SEBELUM undangan dirender: bingkai HP (iframe) dan bagian
        // ucapan/RSVP membaca kata sandi dari sessionStorage.
        if (!pub.privasi.terkunci && pub.config) simpanKataSandiUndangan([slug, pub.id], kataSandi);
        applyPublic(pub);
      }
    } catch (err) {
      hapusKataSandiUndangan([slug]);
      if (err instanceof ApiError && err.status === 410) setEnded(true);
      else setPasswordError(err instanceof Error ? err.message : 'Kata sandi undangan tidak sesuai.');
    } finally {
      setUnlocking(false);
    }
  };

  const effectiveThemeSlug = useMemo(() => {
    if (temaParam) return temaParam;
    if (template?.themeSlug) return template.themeSlug;
    if (template?.slug) return template.slug;
    return 'minimal-ivory';
  }, [temaParam, template]);

  const activeTheme = useMemo(
    () => getThemeBySlug(effectiveThemeSlug),
    [effectiveThemeSlug]
  );

  const sanitizedGuest = useMemo(
    () => sanitizeGuestName(rawTo, 'Tamu Undangan'),
    [rawTo]
  );

  const effectiveConfig = useMemo(() => {
    if (!invitation) return null;
    const chosenCover =
      sampulParam ||
      (temaParam ? activeTheme.defaultCover : invitation.config.tampilan.jenisSampul);

    const is3DCover = chosenCover !== 'classic';

    return {
      ...invitation.config,
      bahasa: langParam || invitation.config.bahasa || 'id',
      tampilan: {
        ...invitation.config.tampilan,
        warnaAksen: temaParam ? activeTheme.colors.accent : invitation.config.tampilan.warnaAksen,
        fontJudul: temaParam ? activeTheme.fonts.heading : invitation.config.tampilan.fontJudul,
        partikel: temaParam ? activeTheme.defaultParticles : invitation.config.tampilan.partikel,
        jenisSampul: chosenCover,
        efek3D: is3DCover ? true : invitation.config.tampilan.efek3D,
      },
    };
  }, [invitation, langParam, temaParam, sampulParam, activeTheme]);

  // Dynamic document title
  useEffect(() => {
    const prevTitle = document.title;
    if (effectiveConfig) {
      const couple = `${effectiveConfig.mempelai.wanita.namaPanggilan} & ${effectiveConfig.mempelai.pria.namaPanggilan}`;
      document.title = `The Wedding of ${couple} — Kepada Yth. ${sanitizedGuest}`;
    }
    return () => {
      document.title = prevTitle;
    };
  }, [effectiveConfig, sanitizedGuest]);

  const updateQueryParam = (key: string, val: string) => {
    const next = new URLSearchParams(searchParams);
    next.set(key, val);
    setSearchParams(next, { replace: true });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-ivory p-6">
        <div className="w-full max-w-md space-y-4">
          <Skeleton className="h-72 w-full" />
          <Skeleton className="h-8 w-2/3 mx-auto" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    );
  }

  if (ended) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#FFFDF9] p-6 text-center space-y-3">
        <CalendarX2 className="w-10 h-10 text-[#3B2418]" aria-hidden="true" />
        <h1 className="type-title text-[#2B1A11]">Undangan Telah Berakhir</h1>
        <p className="type-lead text-[#7A6455] max-w-sm">
          Masa aktif tayangan undangan pernikahan{coupleLabel ? ` ${coupleLabel}` : ''} telah selesai. Terima kasih
          atas doa restu dan perhatian Anda.
        </p>
        <Link to="/" className="text-xs font-medium text-[#3B2418] hover:underline pt-1">
          Kembali ke Beranda Sakralin →
        </Link>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#FFFDF9] p-6 text-center space-y-3">
        <h1 className="type-title text-[#2B1A11]">Undangan Belum Dapat Dibuka</h1>
        <p className="type-lead text-[#7A6455] max-w-sm" role="alert">
          {loadError}
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="text-xs font-medium text-[#3B2418] hover:underline pt-1 cursor-pointer"
        >
          Coba Lagi
        </button>
      </div>
    );
  }

  if (locked) {
    return (
      <div
        style={{ backgroundColor: activeTheme.colors.background, color: activeTheme.colors.text }}
        className="min-h-screen flex items-center justify-center p-4"
      >
        <form
          onSubmit={handleUnlock}
          style={{
            backgroundColor: activeTheme.colors.surface,
            borderColor: activeTheme.colors.border,
            borderRadius: activeTheme.radius.card,
          }}
          className="max-w-sm w-full border p-6 sm:p-8 space-y-5 text-center"
        >
          <div
            style={{ backgroundColor: activeTheme.colors.accentSoft, color: activeTheme.colors.accent }}
            className="w-12 h-12 rounded-full mx-auto flex items-center justify-center"
          >
            <Lock className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <h1 style={{ fontFamily: activeTheme.fonts.heading }} className="text-2xl font-semibold">
              Undangan Terkunci
            </h1>
            <p style={{ color: activeTheme.colors.textMuted }} className="text-xs leading-relaxed">
              Masukkan kata sandi untuk membuka undangan pernikahan {coupleLabel}. Kata sandi biasanya dikirim bersama
              tautan undangan.
            </p>
          </div>
          <div className="text-left">
            <Input
              label="Kata Sandi Undangan"
              type="password"
              required
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              error={passwordError}
              placeholder="Masukkan kata sandi..."
            />
          </div>
          <Button type="submit" fullWidth loading={unlocking}>
            Buka Undangan
          </Button>
        </form>
      </div>
    );
  }

  if (!invitation || !effectiveConfig) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#FFFDF9] p-6 text-center space-y-3">
        <h1 className="type-title text-[#2B1A11]">Undangan Tidak Ditemukan</h1>
        <p className="type-lead text-[#7A6455] max-w-sm">
          Tautan undangan yang Anda tuju tidak ditemukan atau belum dipublikasikan.
        </p>
        <Link to="/" className="text-xs font-medium text-[#3B2418] hover:underline pt-1">
          Kembali ke Beranda Sakralin →
        </Link>
      </div>
    );
  }

  const effectiveStatus = statusSimParam || invitation.status;
  const isExpiredByDate =
    invitation.privasi?.kedaluwarsa &&
    new Date(invitation.privasi.kedaluwarsa).getTime() < Date.now();

  if (effectiveStatus === 'kedaluwarsa' || isExpiredByDate) {
    return (
      <div
        style={{
          backgroundColor: activeTheme.colors.background,
          color: activeTheme.colors.text,
        }}
        className="min-h-screen flex flex-col items-center justify-center p-6 text-center"
      >
        <div
          style={{
            backgroundColor: activeTheme.colors.surface,
            borderColor: activeTheme.colors.border,
            borderRadius: activeTheme.radius.card,
          }}
          className="max-w-md w-full border p-8 space-y-4"
        >
          <CalendarX2
            className="w-10 h-10 mx-auto"
            style={{ color: activeTheme.colors.accent }}
            aria-hidden="true"
          />
          <h1
            style={{ fontFamily: activeTheme.fonts.heading }}
            className="text-2xl sm:text-3xl font-medium"
          >
            Undangan Telah Berakhir
          </h1>
          <p style={{ color: activeTheme.colors.textMuted }} className="text-xs sm:text-sm leading-relaxed">
            Masa aktif tayangan undangan pernikahan{' '}
            <strong>
              {effectiveConfig.mempelai.wanita.namaPanggilan} &amp;{' '}
              {effectiveConfig.mempelai.pria.namaPanggilan}
            </strong>{' '}
            telah selesai. Terima kasih atas doa restu dan perhatian Anda.
          </p>
          <div className="pt-2">
            <Link
              to="/"
              style={{ color: activeTheme.colors.accent }}
              className="text-xs font-medium underline"
            >
              Kembali ke Beranda Sakralin
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const allCovers = listRegisteredCoverVariants();

  if (isFrame) {
    return (
      <div className="min-h-screen w-full">
        {/* Seperti HP asli: tanpa scrollbar */}
        <style>{'html{scrollbar-width:none}html::-webkit-scrollbar{display:none}'}</style>
        <InvitationRenderer
          config={effectiveConfig}
          theme={activeTheme}
          mode="live"
          guestName={sanitizedGuest}
          invitationId={invitation.id}
          embedded={false}
          hide3DToggle
        />
      </div>
    );
  }

  const isDraft = effectiveStatus === 'draf';
  // Alat uji (Mode HP/Layar Lebar, uji tema & sampul) hanya untuk pemilik/admin saat
  // pratinjau draf. Undangan yang sudah terbit tampil bersih sesuai pengaturan pembuat.
  const showOwnerTools = isOwnerView && isDraft;
  const frameParams = new URLSearchParams(searchParams);
  frameParams.set('frame', '1');
  const frameSrc = `/u/${encodeURIComponent(slug ?? "")}?${frameParams.toString()}`;

  return (
    <div className="relative min-h-screen w-full overflow-x-clip">
      {/* Draft Status Banner if status === 'draf' */}
      {effectiveStatus === 'draf' && (
        <div className="sticky top-0 z-40 bg-[#D9773A] text-[#2B2320] px-4 py-2 text-center text-xs font-medium flex items-center justify-center gap-2">
          <Eye className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Mode Pratinjau Draf — Undangan ini belum diterbitkan untuk umum</span>
        </div>
      )}

      {/* Pengalih HP vs Layar Lebar: hanya pemilik/admin saat draf; tamu otomatis mengikuti perangkat */}
      <div className={`hidden ${showOwnerTools ? 'lg:flex' : ''} fixed ${isDraft ? 'top-12' : 'top-3'} ${
        desktopDeviceView === 'desktop' ? 'left-3/4 xl:left-[70.8333%]' : 'left-1/2'
      } -translate-x-1/2 z-50 items-center gap-1 bg-[#1A1A1E]/85 backdrop-blur-md border border-white/10 rounded-full p-1 shadow-lg text-xs select-none`}>
        <button
          type="button"
          onClick={() => setDesktopDeviceView('phone')}
          className={`px-3 py-1 rounded-full font-medium transition-colors flex items-center gap-1.5 cursor-pointer ${
            desktopDeviceView === 'phone'
              ? 'bg-[#3B2418] text-white shadow-xs font-medium'
              : 'text-white/60 hover:text-white'
          }`}
        >
          <Smartphone className="w-3.5 h-3.5" />
          <span>Mode HP (412px)</span>
        </button>
        <button
          type="button"
          onClick={() => setDesktopDeviceView('desktop')}
          className={`px-3 py-1 rounded-full font-medium transition-colors flex items-center gap-1.5 cursor-pointer ${
            desktopDeviceView === 'desktop'
              ? 'bg-[#3B2418] text-white shadow-xs font-medium'
              : 'text-white/60 hover:text-white'
          }`}
        >
          <Monitor className="w-3.5 h-3.5" />
          <span>Mode Layar Lebar</span>
        </button>
      </div>

      {/* Panel tema cepat, sampul 3D & bahasa: hanya pemilik saat draf (kiri bawah agar tidak bentrok dengan tombol musik) */}
      <div className={`fixed bottom-4 left-4 z-40 ${showOwnerTools ? '' : 'hidden'}`}>
        {!switcherOpen ? (
          <button
            type="button"
            onClick={() => setSwitcherOpen(true)}
            aria-label="Uji ganti tema dan sampul 3D"
            style={{
              backgroundColor: activeTheme.colors.surfaceElevated,
              borderColor: activeTheme.colors.border,
              color: activeTheme.colors.text,
              boxShadow: activeTheme.shadow.floating,
            }}
            className="min-h-[36px] px-3 py-1.5 rounded-full border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer opacity-90 hover:opacity-100 transition-opacity"
          >
            <Palette className="w-3.5 h-3.5" style={{ color: activeTheme.colors.accent }} />
            <span className="truncate max-w-[120px]">{activeTheme.nama}</span>
          </button>
        ) : (
          <div
            style={{
              backgroundColor: activeTheme.colors.surfaceElevated,
              borderColor: activeTheme.colors.border,
              color: activeTheme.colors.text,
              boxShadow: activeTheme.shadow.floating,
            }}
            className="rounded-2xl border p-3.5 w-72 space-y-3 text-xs max-h-[80vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <span className="font-medium">Uji Cepat Tema &amp; Sampul 3D</span>
              <button
                type="button"
                onClick={() => setSwitcherOpen(false)}
                className="text-xs underline cursor-pointer"
              >
                Tutup
              </button>
            </div>

            {/* 4 Themes */}
            <div className="space-y-1.5">
              <span className="text-[11px] opacity-75 block">Pilih Tema (?tema=):</span>
              {AVAILABLE_THEME_LIST.map((t) => {
                const isSelected = activeTheme.slug === t.slug;
                return (
                  <button
                    key={t.slug}
                    type="button"
                    onClick={() => updateQueryParam('tema', t.slug)}
                    style={{
                      backgroundColor: isSelected ? activeTheme.colors.accent : 'transparent',
                      color: isSelected
                        ? activeTheme.colors.accentContrast
                        : activeTheme.colors.text,
                      borderColor: activeTheme.colors.border,
                    }}
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border text-left flex items-center justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-current"
                  >
                    <span className="font-medium">{t.nama}</span>
                    <span className="text-[10px] opacity-80">{t.defaultCover}</span>
                  </button>
                );
              })}
            </div>

            {/* 4 Cover Variants (classic, parallax3d, gate3d, envelope3d) */}
            <div
              style={{ borderColor: activeTheme.colors.border }}
              className="pt-2.5 border-t space-y-1.5"
            >
              <span className="text-[11px] opacity-75 flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                <span>Varian Sampul (?sampul=):</span>
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {allCovers.map((c) => {
                  const isCurrent = effectiveConfig.tampilan.jenisSampul === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => updateQueryParam('sampul', c.id)}
                      style={{
                        backgroundColor: isCurrent ? activeTheme.colors.accent : 'transparent',
                        color: isCurrent
                          ? activeTheme.colors.accentContrast
                          : activeTheme.colors.text,
                        borderColor: activeTheme.colors.border,
                      }}
                      className="min-h-[44px] px-3 py-2 rounded-lg border text-[11px] font-medium truncate cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-current"
                    >
                      {c.id}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Language Switcher */}
            <div
              style={{ borderColor: activeTheme.colors.border }}
              className="pt-2.5 border-t flex items-center justify-between"
            >
              <span className="inline-flex items-center gap-1">
                <Globe className="w-3.5 h-3.5" />
                <span>Bahasa:</span>
              </span>
              <div className="inline-flex gap-1">
                {(['id', 'en'] as const).map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => updateQueryParam('lang', l)}
                    style={{
                      backgroundColor:
                        effectiveConfig.bahasa === l
                          ? activeTheme.colors.accent
                          : 'transparent',
                      color:
                        effectiveConfig.bahasa === l
                          ? activeTheme.colors.accentContrast
                          : activeTheme.colors.text,
                      borderColor: activeTheme.colors.border,
                    }}
                    className="min-h-[36px] min-w-[36px] px-3 py-1.5 rounded-lg border uppercase font-medium cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-current"
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Main Invitation Viewport: Responsive Phone on Mobile, with Phone/Desktop Mode on Desktop */}
      {/* 1. NATIVE MOBILE SCREEN (< 1024px) */}
      <div className="lg:hidden w-full min-h-screen">
        <InvitationRenderer
          config={effectiveConfig}
          theme={activeTheme}
          mode="live"
          guestName={sanitizedGuest}
          invitationId={invitation.id}
          embedded={false}
          hide3DToggle
        />
      </div>

      {/* 2. DESKTOP SCREEN (>= 1024px): Choice between Phone Frame and Full Width */}
      {desktopDeviceView === 'phone' ? (
        <PhoneStage
          isDraft={isDraft}
          glow={`radial-gradient(circle at 50% 20%, ${activeTheme.colors.accent}20, transparent 65%), radial-gradient(circle at 80% 80%, ${activeTheme.colors.background}25, transparent 55%)`}
          screenStyle={{ backgroundColor: activeTheme.colors.background, color: activeTheme.colors.text }}
        >
          <iframe
            key={frameSrc}
            src={frameSrc}
            title="Pratinjau undangan"
            className="block w-full h-full border-0"
          />
        </PhoneStage>
      ) : (
        <div className="hidden lg:block w-full min-h-screen">
          <InvitationRenderer
            config={effectiveConfig}
            theme={activeTheme}
            mode="live"
            guestName={sanitizedGuest}
            invitationId={invitation.id}
            embedded={false}
            hide3DToggle
          />
        </div>
      )}
    </div>
  );
};

/** Ukuran asli bingkai: layar 412px (lebar HP sungguhan) + rangka 14px tiap sisi. */
const PHONE_W = 440;
const PHONE_H = Math.round(PHONE_W * 2.03);

/** Menampilkan HP berukuran asli, diskalakan agar selalu muat & berada tepat di tengah layar. */
const PhoneStage: React.FC<{
  children: React.ReactNode;
  isDraft: boolean;
  glow: string;
  screenStyle: React.CSSProperties;
}> = ({ children, isDraft, glow, screenStyle }) => {
  const areaRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = areaRef.current;
    if (!el) return;
    const update = () => {
      const { width, height } = el.getBoundingClientRect();
      if (!width || !height) return;
      setScale(Math.min(1, width / PHONE_W, height / PHONE_H));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div
      className={`hidden lg:flex ${isDraft ? 'h-[calc(100dvh-36px)]' : 'h-dvh'} w-full items-center justify-center bg-[#141518] relative overflow-hidden`}
    >
      <div aria-hidden="true" style={{ backgroundImage: glow }} className="absolute inset-0 pointer-events-none" />
      {/* Area aman: di bawah tombol mode, dengan jarak bawah yang sama */}
      <div ref={areaRef} className="absolute inset-x-6 top-16 bottom-6 flex items-center justify-center">
        <div className="relative z-10" style={{ width: PHONE_W * scale, height: PHONE_H * scale }}>
          <div
            className="absolute left-0 top-0 origin-top-left"
            style={{ width: PHONE_W, height: PHONE_H, transform: `scale(${scale})` }}
          >
            <PhoneMockup fluid style={{ width: '100%', height: '100%' }} screenStyle={screenStyle}>
              <div className="flex-1 min-h-0 w-full relative">{children}</div>
            </PhoneMockup>
          </div>
        </div>
      </div>
    </div>
  );
};
