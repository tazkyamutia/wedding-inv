import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { CalendarX2, Eye, Globe, Lock, Palette, Sparkles } from 'lucide-react';
import { Invitation, Template } from '../types';
import { dataLayer, PublicInvitation } from '../lib/dataLayer';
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
  const [passwordError, setPasswordError] = useState<string | undefined>(undefined);
  const [unlocking, setUnlocking] = useState(false);
  const [locked, setLocked] = useState(false);
  const [coupleLabel, setCoupleLabel] = useState('');
  const [switcherOpen, setSwitcherOpen] = useState<boolean>(false);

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
    setLoading(true);

    dataLayer
      .getPublicInvitation(slug || '')
      .then(async (pub) => {
        if (!mounted) return;
        if (pub) {
          applyPublic(pub);
          const tpl = await dataLayer.getTemplateBySlug(pub.templateId).catch(() => null);
          if (mounted) setTemplate(tpl);
        }
      })
      .catch(() => undefined)
      .finally(() => mounted && setLoading(false));

    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setUnlocking(true);
    setPasswordError(undefined);
    try {
      const pub = await dataLayer.getPublicInvitation(slug || '', passwordInput.trim());
      if (pub) applyPublic(pub);
    } catch (err) {
      setPasswordError(err instanceof Error ? err.message : 'Kata sandi undangan tidak sesuai.');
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
      <div className="min-h-screen flex flex-col items-center justify-center bg-ivory p-6 text-center space-y-4">
        <h1 className="font-display text-3xl text-ink">Undangan Tidak Ditemukan</h1>
        <p className="text-sm text-ink-muted max-w-sm">
          Tautan undangan yang Anda tuju tidak ditemukan atau belum dipublikasikan.
        </p>
        <Link to="/" className="text-sm font-medium text-rose-clay hover:underline">
          Kembali ke Beranda Undangin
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

      {/* Quick Theme, 3D Cover & Language Test Switcher (Top-Right Floating Trigger) */}
      <div className={`fixed top-3 right-3 z-40 ${isOwnerView ? '' : 'hidden'}`}>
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
            className="min-h-[38px] px-3 py-1.5 rounded-full border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Palette className="w-3.5 h-3.5" style={{ color: activeTheme.colors.accent }} />
            <span className="truncate max-w-[130px]">{activeTheme.nama}</span>
          </button>
        ) : (
          <div
            style={{
              backgroundColor: activeTheme.colors.surfaceElevated,
              borderColor: activeTheme.colors.border,
              color: activeTheme.colors.text,
              boxShadow: activeTheme.shadow.floating,
            }}
            className="rounded-2xl border p-3.5 w-72 space-y-3 text-xs max-h-[85vh] overflow-y-auto"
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

      {/* Main Invitation Engine Renderer in Live Mode */}
      <InvitationRenderer
        config={effectiveConfig}
        theme={activeTheme}
        mode="live"
        guestName={sanitizedGuest}
        invitationId={invitation.id}
      />
    </div>
  );
};
