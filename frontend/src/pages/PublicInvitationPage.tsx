import React, { useEffect, useMemo, useState } from 'react';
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
import { dataLayer } from '../lib/dataLayer';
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

  const [invitation, setInvitation] = useState<Invitation | null>(null);
  const [template, setTemplate] = useState<Template | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const [passwordInput, setPasswordInput] = useState<string>('');
  const [passwordUnlocked, setPasswordUnlocked] = useState<boolean>(false);
  const [passwordError, setPasswordError] = useState<string | undefined>(undefined);
  const [switcherOpen, setSwitcherOpen] = useState<boolean>(false);
  const [desktopDeviceView, setDesktopDeviceView] = useState<'phone' | 'desktop'>('phone');

  useEffect(() => {
    let mounted = true;
    setLoading(true);

    dataLayer.getInvitation(slug || 'laras-bima').then(async (inv) => {
      if (!mounted) return;
      setInvitation(inv);
      if (inv) {
        const tpl = await dataLayer.getTemplateBySlug(inv.templateId);
        if (mounted) setTemplate(tpl);
      }
      setLoading(false);
    });

    return () => {
      mounted = false;
    };
  }, [slug]);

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

  if (!invitation || !effectiveConfig) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#FFFDF9] p-6 text-center space-y-3">
        <h1 className="font-['Cormorant_Garamond'] text-2xl sm:text-3xl font-semibold text-[#300715] tracking-tight leading-snug">Undangan Tidak Ditemukan</h1>
        <p className="text-xs sm:text-[13px] text-[#784453] max-w-sm leading-relaxed">
          Tautan undangan yang Anda tuju tidak ditemukan atau belum dipublikasikan.
        </p>
        <Link to="/" className="text-xs font-semibold text-[#850F37] hover:underline pt-1">
          Kembali ke Beranda Undangin →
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
            className="text-2xl sm:text-3xl font-semibold"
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
              className="text-xs font-semibold underline"
            >
              Kembali ke Beranda Undangin
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const requiredPassword = invitation.privasi?.kataSandi;
  if (requiredPassword && !passwordUnlocked) {
    const handleUnlock = (e: React.FormEvent) => {
      e.preventDefault();
      if (passwordInput.trim() === requiredPassword) {
        setPasswordUnlocked(true);
        setPasswordError(undefined);
      } else {
        setPasswordError('Kata sandi undangan tidak sesuai. Silakan periksa kembali.');
      }
    };

    return (
      <div
        style={{
          backgroundColor: activeTheme.colors.background,
          color: activeTheme.colors.text,
        }}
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
            style={{
              backgroundColor: activeTheme.colors.accentSoft,
              color: activeTheme.colors.accent,
            }}
            className="w-12 h-12 rounded-full mx-auto flex items-center justify-center"
          >
            <Lock className="w-5 h-5" aria-hidden="true" />
          </div>

          <div className="space-y-1.5">
            <h1
              style={{ fontFamily: activeTheme.fonts.heading }}
              className="text-2xl font-semibold"
            >
              Undangan Terkunci
            </h1>
            <p style={{ color: activeTheme.colors.textMuted }} className="text-xs leading-relaxed">
              Masukkan kode akses / kata sandi untuk membuka undangan pernikahan{' '}
              {effectiveConfig.mempelai.wanita.namaPanggilan} &amp;{' '}
              {effectiveConfig.mempelai.pria.namaPanggilan}.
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

          <Button type="submit" fullWidth>
            Buka Akses Undangan
          </Button>
        </form>
      </div>
    );
  }

  const allCovers = listRegisteredCoverVariants();

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden">
      {/* Draft Status Banner if status === 'draf' */}
      {effectiveStatus === 'draf' && (
        <div className="sticky top-0 z-40 bg-[#C9A66B] text-[#2B2320] px-4 py-2 text-center text-xs font-semibold flex items-center justify-center gap-2">
          <Eye className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Mode Pratinjau Draf — Undangan ini belum diterbitkan untuk umum</span>
        </div>
      )}

      {/* Desktop Device View Mode Switcher (HP vs Layar Lebar) */}
      <div className="hidden lg:flex fixed top-3 left-1/2 -translate-x-1/2 z-50 items-center gap-1 bg-[#1A1A1E]/85 backdrop-blur-md border border-white/10 rounded-full p-1 shadow-lg text-xs select-none">
        <button
          type="button"
          onClick={() => setDesktopDeviceView('phone')}
          className={`px-3 py-1 rounded-full font-medium transition-colors flex items-center gap-1.5 cursor-pointer ${
            desktopDeviceView === 'phone'
              ? 'bg-[#850F37] text-white shadow-xs font-semibold'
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
              ? 'bg-[#850F37] text-white shadow-xs font-semibold'
              : 'text-white/60 hover:text-white'
          }`}
        >
          <Monitor className="w-3.5 h-3.5" />
          <span>Mode Layar Lebar</span>
        </button>
      </div>

      {/* Quick Theme, 3D Cover & Language Switcher (Fixed Bottom-Left to avoid Music Button conflict) */}
      <div className="fixed bottom-4 left-4 z-40">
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
              <span className="font-semibold">Uji Cepat Tema &amp; Sampul 3D</span>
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
                    className="min-h-[36px] min-w-[36px] px-3 py-1.5 rounded-lg border uppercase font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-current"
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
        />
      </div>

      {/* 2. DESKTOP SCREEN (>= 1024px): Choice between Phone Frame and Full Width */}
      {desktopDeviceView === 'phone' ? (
        <div className="hidden lg:flex min-h-screen w-full flex-col items-center justify-center p-6 bg-[#141518] relative overflow-hidden select-auto">
          {/* Ambient Blurred Backdrop */}
          <div
            aria-hidden="true"
            style={{
              backgroundImage: `radial-gradient(circle at 50% 20%, ${activeTheme.colors.accent}20, transparent 65%), radial-gradient(circle at 80% 80%, ${activeTheme.colors.background}25, transparent 55%)`,
            }}
            className="absolute inset-0 pointer-events-none"
          />

          {/* Centered Realistic Smartphone Frame */}
          <div
            style={{
              width: '414px',
              maxWidth: '100%',
              height: 'calc(100dvh - 56px)',
              maxHeight: '860px',
            }}
            className="relative rounded-[48px] bg-[#18181B] p-2.5 border-[3px] border-[#3F3F46] shadow-[0_30px_90px_-20px_rgba(0,0,0,0.7),0_0_0_1px_rgba(255,255,255,0.08)] shrink-0 flex flex-col overflow-hidden my-auto z-10"
          >
            {/* iOS Status Bar with Dynamic Island */}
            <div
              style={{
                backgroundColor: activeTheme.colors.background,
                color: activeTheme.colors.text,
              }}
              className="shrink-0 h-7 w-full flex items-center justify-between px-5 select-none z-20 opacity-80"
            >
              <span className="text-[11px] font-semibold tracking-tight w-12">9:41</span>
              <div
                aria-hidden="true"
                className="w-20 h-4 rounded-full bg-black shadow-xs flex items-center justify-between px-2 text-white/40 border border-white/5"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#111622]" />
                <span className="w-1 h-1 rounded-full bg-[#0E0F14]" />
              </div>
              <div className="flex items-center gap-1.5 w-12 justify-end">
                <span className="text-[9px] font-bold">5G</span>
              </div>
            </div>

            {/* Screen Content */}
            <div className="flex-1 min-h-0 w-full relative overflow-hidden rounded-b-[36px]">
              <InvitationRenderer
                key={activeTheme.slug}
                config={effectiveConfig}
                theme={activeTheme}
                mode="live"
                guestName={sanitizedGuest}
                invitationId={invitation.id}
                embedded={true}
              />
            </div>

            {/* Home Indicator */}
            <div
              style={{ backgroundColor: activeTheme.colors.background }}
              className="shrink-0 h-3.5 w-full flex items-center justify-center select-none"
            >
              <div
                style={{ backgroundColor: activeTheme.colors.text }}
                className="w-28 h-1 rounded-full opacity-20"
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="hidden lg:block w-full min-h-screen">
          <InvitationRenderer
            config={effectiveConfig}
            theme={activeTheme}
            mode="live"
            guestName={sanitizedGuest}
            invitationId={invitation.id}
            embedded={false}
          />
        </div>
      )}
    </div>
  );
};
