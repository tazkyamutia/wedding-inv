import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Ornament } from '../legacy/components/Reveal';
import {
  ArrowRight,
  Box,
  Calendar,
  Copy,
  CreditCard,
  ExternalLink,
  FileEdit,
  FolderKanban,
  LayoutGrid,
  Plus,
  Receipt,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import {
  Guest,
  Invitation,
  Order,
  Rsvp,
  Template,
  User,
  Wish,
} from '../types';
import { dataLayer } from '../lib/dataLayer';
import { resolveMediaUrl } from '../lib/api';
import { AccountSecurityModal } from '../components/account/AccountSecurityModal';
import { formatRupiah, formatTanggalLengkap } from '../lib/date';
import { getThemeBySlug } from '../themes';
import {
  Badge,
  Button,
  Input,
  Modal,
  SafeImage,
  Skeleton,
  useToast,
} from '../components/ui';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [stats, setStats] = useState<Record<string, { tamu: number; rsvp: number; ucapan: number }>>({});
  const [loadError, setLoadError] = useState<string | null>(null);

  const [activeSection, setActiveSection] = useState<'invitations' | 'orders'>('invitations');
  const [securityOpen, setSecurityOpen] = useState(false);

  // Create New Invitation Modal state
  const [searchParams, setSearchParams] = useSearchParams();
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('');
  const [newWanita, setNewWanita] = useState('');
  const [newPria, setNewPria] = useState('');
  const [newTanggal, setNewTanggal] = useState('');
  const [creating, setCreating] = useState(false);
  const todayIso = new Date().toISOString().slice(0, 10);

  // Delete Confirmation Modal state
  const [deleteTarget, setDeleteTarget] = useState<Invitation | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadDashboardData = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const currentUser = await dataLayer.getCurrentUser();
      const [invList, tplList, ordList] = await Promise.all([
        dataLayer.listInvitations(),
        dataLayer.getTemplates(),
        dataLayer.listOrders(),
      ]);
      setUser(currentUser);
      setInvitations(invList);
      setTemplates(tplList.filter((t) => t.aktif));
      setOrders(ordList);

      // "Pakai template" dari katalog/landing membuka form buat undangan otomatis.
      if (searchParams.has('buat')) {
        const wanted = searchParams.get('buat');
        const match = tplList.find((t) => t.slug === wanted || t.id === wanted);
        setSelectedTemplateId((match || tplList[0])?.id || '');
        setCreateModalOpen(true);
        searchParams.delete('buat');
        setSearchParams(searchParams, { replace: true });
      } else if (tplList[0]) {
        setSelectedTemplateId(tplList[0].id);
      }

      const counts = await Promise.all(
        invList.map(async (inv) => {
          const [g, r, w] = await Promise.all([
            dataLayer.listGuests(inv.id),
            dataLayer.listRsvps(inv.id),
            dataLayer.listWishes(inv.id, true),
          ]);
          return [inv.id, { tamu: g.length, rsvp: r.length, ucapan: w.length }] as const;
        })
      );
      setStats(Object.fromEntries(counts));
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Gagal memuat dasbor.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const userOrders = orders;

  const handleDuplicate = async (inv: Invitation) => {
    const dup = await dataLayer.duplicateInvitation(inv.id);
    if (dup) {
      setInvitations((prev) => [dup, ...prev]);
      showToast({
        judul: 'Undangan berhasil diduplikasi',
        deskripsi: `Salinan baru dibuat dengan tautan "${dup.slug}".`,
        tipe: 'success',
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    await dataLayer.deleteInvitation(deleteTarget.id);
    setInvitations((prev) => prev.filter((i) => i.id !== deleteTarget.id));
    setDeleting(false);
    setDeleteTarget(null);
    showToast({
      judul: 'Undangan dihapus',
      deskripsi: 'Undangan telah dihapus dari akun Anda.',
      tipe: 'info',
    });
  };

  const handleCreateInvitation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setCreating(true);
    try {
      const created = await dataLayer.createInvitation({
        templateId: selectedTemplateId,
        namaPanggilanWanita: newWanita,
        namaPanggilanPria: newPria,
        tanggalAcara: newTanggal,
      });
      setCreateModalOpen(false);
      showToast({
        judul: 'Undangan baru berhasil dibuat',
        deskripsi: 'Lengkapi data mempelai, acara, dan foto di editor. Semua perubahan tersimpan otomatis.',
        tipe: 'success',
      });
      navigate(`/app/undangan/${created.id}/editor`);
    } catch (err) {
      showToast({
        judul: 'Gagal membuat undangan',
        deskripsi: err instanceof Error ? err.message : undefined,
        tipe: 'error',
      });
    } finally {
      setCreating(false);
    }
  };


  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 md:pb-14 space-y-10">
      {/* ==================================================================== */}
      {/* TOP ACCOUNT HEADER                                                   */}
      {/* ==================================================================== */}
      <div className="pt-2 pb-6 border-b border-[#EBE0D3]/70 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2 text-center md:text-left">
          <Ornament align="left" />
          <h1 className="type-title text-[#2B1A11]">
            Halo, {user?.nama || ''}
          </h1>
          {user && <p className="text-xs text-ink-muted">{user.email}</p>}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5 shrink-0">
          <Button
            type="button"
            size="md"
            variant="ghost"
            leftIcon={<ShieldCheck className="w-4 h-4" />}
            onClick={() => setSecurityOpen(true)}
          >
            Keamanan Akun
          </Button>
          <Button
            type="button"
            size="md"
            leftIcon={<Plus className="w-4 h-4" />}
            onClick={() => setCreateModalOpen(true)}
          >
            Buat Undangan Baru
          </Button>
        </div>
        <AccountSecurityModal open={securityOpen} onClose={() => setSecurityOpen(false)} />
      </div>

      {/* ==================================================================== */}
      {/* DESKTOP & TABLET SECTION SWITCHER                                    */}
      {/* ==================================================================== */}
      <div className="-mt-4 flex items-stretch gap-7 border-b border-[#EFE6DC]" role="tablist" aria-label="Bagian dasbor">
        {(
          [
            { id: 'invitations', label: 'Undangan', count: invitations.length },
            { id: 'orders', label: 'Riwayat transaksi', count: userOrders.length },
          ] as const
        ).map((tab) => {
          const active = activeSection === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveSection(tab.id)}
              className={`relative inline-flex h-11 items-center gap-1.5 whitespace-nowrap text-[13px] tracking-[0.02em] transition-colors cursor-pointer after:absolute after:inset-x-0 after:bottom-[-1px] after:h-[2px] after:rounded-full after:bg-[#D9773A] after:transition-transform after:content-[''] ${
                active ? 'font-medium text-[#2B1A11] after:scale-x-100' : 'text-[#8A7565] after:scale-x-0 hover:text-[#2B1A11]'
              }`}
            >
              {tab.label}
              <span className="text-[12px] text-[#B2A091]">({tab.count})</span>
            </button>
          );
        })}
      </div>

      {/* ==================================================================== */}
      {/* SECTION 1: DAFTAR UNDANGAN                                           */}
      {/* ==================================================================== */}
      {activeSection === 'invitations' && (
        <section className="space-y-6">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 2 }).map((_, i) => (
                <Skeleton key={i} className="h-[420px] w-full" />
              ))}
            </div>
          ) : loadError ? (
            <div className="rounded-3xl bg-surface border border-border-warm p-10 text-center space-y-4">
              <p className="text-sm text-danger">{loadError}</p>
              <Button type="button" variant="outline" onClick={loadDashboardData}>
                Coba Lagi
              </Button>
            </div>
          ) : invitations.length === 0 ? (
            <div className="rounded-[1.75rem] bg-surface border border-border-warm p-12 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-rose-clay/10 text-rose-clay flex items-center justify-center mx-auto">
                <Sparkles className="w-6 h-6" />
              </div>
              <div className="space-y-1 max-w-md mx-auto">
                <h2 className="type-section text-[#2B1A11]">
                  Belum Ada Undangan
                </h2>
                <p className="text-xs sm:text-[13px] text-[#7A6455] leading-relaxed">
                  Mulai buat undangan pernikahan digital pertama Anda dalam hitungan menit.
                </p>
              </div>
              <Button
                type="button"
                leftIcon={<Plus className="w-4 h-4" />}
                onClick={() => setCreateModalOpen(true)}
              >
                Buat Undangan Pertama
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {invitations.map((inv) => {
                const tpl = templates.find(
                  (t) => t.id === inv.templateId || t.slug === inv.templateId
                );
                const theme = getThemeBySlug(tpl?.themeSlug || tpl?.slug || 'minimal-ivory');
                const paidOrder = orders.find(
                  (o) => o.invitationId === inv.id && o.status === 'lunas'
                );
                const pendingOrder = orders.find(
                  (o) => o.invitationId === inv.id && o.status === 'menunggu'
                );

                const coupleNames = `${inv.config.mempelai.wanita.namaPanggilan} & ${inv.config.mempelai.pria.namaPanggilan}`;
                const coverPhoto = resolveMediaUrl(
                  inv.config.galeri[0]?.url ||
                  inv.config.mempelai.wanita.foto ||
                  tpl?.thumbnail
                );

                const guestCount = stats[inv.id]?.tamu ?? 0;
                const rsvpCount = stats[inv.id]?.rsvp ?? 0;
                const wishCount = stats[inv.id]?.ucapan ?? 0;

                const paketLabel = paidOrder
                  ? `Paket ${paidOrder.planId.charAt(0).toUpperCase()}${paidOrder.planId.slice(1)}`
                  : null;
                const metrics = [
                  { label: 'Tamu', value: guestCount },
                  { label: 'Hadir (RSVP)', value: rsvpCount },
                  { label: 'Ucapan', value: wishCount },
                ];

                return (
                  <article
                    key={inv.id}
                    className="group flex flex-col overflow-hidden rounded-[18px] border border-[#EBE0D3] bg-white transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-24px_rgba(43,26,17,0.35)]"
                  >
                    {/* Sampul mini: warna & pola tema undangan */}
                    <div
                      style={{
                        backgroundColor: theme.colors.background,
                        backgroundImage: theme.assets.backgroundPatternCss,
                        color: theme.colors.text,
                      }}
                      className="relative flex h-32 flex-col items-center justify-center overflow-hidden px-4 text-center"
                    >
                      {/* bingkai tipis seperti kartu katalog */}
                      <span className="pointer-events-none absolute inset-2 rounded-[13px] border border-[#D9773A]/30" aria-hidden="true" />

                      <span className="absolute left-3.5 top-3.5 z-10 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-2 py-0.5 text-[11px] sm:text-[10px] font-medium tracking-wide text-[#3B2418] backdrop-blur">
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${inv.status === 'terbit' ? 'bg-[#5E8B6B]' : 'bg-[#D9773A]'}`}
                          aria-hidden="true"
                        />
                        {inv.status === 'terbit' ? 'Terbit' : 'Draf'}
                      </span>
                      {inv.config.tampilan.efek3D && (
                        <span
                          className="absolute right-3.5 top-3.5 z-10 grid h-7 w-7 place-items-center rounded-full border border-[#F7C9A3]/60 bg-[#2B1A11]/85 text-[11px] sm:text-[10.5px] font-medium tracking-tight text-[#F7C9A3] backdrop-blur"
                          title="Sampul 3D"
                        >
                          3D
                        </span>
                      )}

                      <div
                        style={{ borderColor: inv.config.tampilan.warnaAksen || theme.colors.accent }}
                        className="h-12 w-10 shrink-0 overflow-hidden rounded-t-full rounded-b-lg border-2 shadow-[0_10px_20px_-12px_rgba(43,26,17,0.5)]"
                      >
                        <SafeImage src={coverPhoto} alt={coupleNames} className="h-full w-full object-cover" />
                      </div>
                      <p style={{ color: theme.colors.textMuted }} className="mt-2 text-[8.5px] uppercase tracking-[0.28em]">
                        The wedding of
                      </p>
                      <p
                        style={{ fontFamily: inv.config.tampilan.fontJudul || theme.fonts.heading }}
                        className="max-w-full truncate text-[1rem] font-medium leading-tight"
                      >
                        {coupleNames}
                      </p>
                    </div>

                    {/* Detail */}
                    <div className="flex flex-1 flex-col px-4 pb-4 pt-3">
                      <p className="truncate text-[11px] sm:text-[10.5px] font-medium uppercase tracking-[0.16em] text-[#C4652A]">
                        {tpl?.nama || theme.nama}
                      </p>
                      <h2 className="font-serif-elegant mt-0.5 truncate text-[1.1rem] font-medium leading-tight text-[#2B1A11]">
                        {coupleNames}
                      </h2>
                      <p className="mt-1 flex items-center gap-1.5 text-[12px] text-[#7A6455]">
                        <Calendar className="h-3.5 w-3.5 text-[#D9773A]" aria-hidden="true" />
                        {inv.config.acara[0]
                          ? formatTanggalLengkap(inv.config.acara[0].tanggal, 'id')
                          : 'Tanggal belum diatur'}
                      </p>

                      <div className="mt-2 text-[11.5px]">
                        {paketLabel ? (
                          <span className="inline-flex items-center rounded-full border border-[#EBE0D3] bg-[#FFFDF9] px-2.5 py-0.5 font-medium text-[#3B2418]">
                            {paketLabel}
                          </span>
                        ) : pendingOrder ? (
                          <Link
                            to={`/app/checkout/${pendingOrder.id}`}
                            className="tap-target inline-flex items-center gap-1 font-medium text-[#C4652A] underline-offset-4 hover:underline"
                          >
                            Selesaikan pembayaran <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        ) : (
                          <span className="inline-flex items-center rounded-full border border-[#EBE0D3] bg-[#FFFDF9] px-2.5 py-0.5 text-[#7A6455]">
                            Belum memilih paket
                          </span>
                        )}
                      </div>

                      {/* Ringkasan angka */}
                      <dl className="mt-3 grid grid-cols-3 divide-x divide-[#EFE6DC] border-y border-[#EFE6DC] py-2 text-center">
                        {metrics.map((st) => (
                          <div key={st.label} className="flex flex-col-reverse">
                            <dt className="mt-0.5 text-[11px] sm:text-[10px] text-[#8A7565]">{st.label}</dt>
                            <dd className="font-serif-elegant text-[1.15rem] font-medium leading-none text-[#2B1A11] [font-variant-numeric:lining-nums_tabular-nums]">
                              {st.value}
                            </dd>
                          </div>
                        ))}
                      </dl>

                      {/* Aksi */}
                      <div className="mt-3 grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => navigate(`/app/undangan/${inv.id}`)}
                          className="inline-flex min-h-[36px] cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#3B2418] px-3 text-[12.5px] font-medium text-[#FCF6EE] transition-colors hover:bg-[#2E1C12]"
                        >
                          <FolderKanban className="h-3.5 w-3.5" /> Kelola
                        </button>
                        <button
                          type="button"
                          onClick={() => navigate(`/app/undangan/${inv.id}/editor`)}
                          className="inline-flex min-h-[36px] cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#EBE0D3] bg-white px-3 text-[12.5px] font-medium text-[#3B2418] transition-colors hover:bg-[#FCEBDD]"
                        >
                          <FileEdit className="h-3.5 w-3.5" /> Desain
                        </button>
                      </div>
                      <div className="mt-2 flex items-center justify-between text-[11.5px]">
                        <Link
                          to={`/u/${inv.slug}?to=Tamu+Kehormatan`}
                          className="tap-target inline-flex items-center gap-1.5 text-[#7A6455] transition-colors hover:text-[#3B2418]"
                        >
                          <ExternalLink className="h-3.5 w-3.5" /> {inv.status === 'terbit' ? 'Lihat undangan' : 'Pratinjau'}
                        </Link>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleDuplicate(inv)}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-2 sm:py-1 text-[#7A6455] transition-colors hover:bg-[#FCEBDD] hover:text-[#3B2418]"
                            title="Duplikat undangan"
                          >
                            <Copy className="h-3.5 w-3.5" /> Duplikat
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(inv)}
                            className="grid h-7 w-7 cursor-pointer place-items-center rounded-full text-[#A8968A] transition-colors hover:bg-danger/10 hover:text-danger"
                            title="Hapus undangan"
                            aria-label="Hapus undangan"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* ==================================================================== */}
      {/* SECTION 2: RIWAYAT TRANSAKSI & INVOICE                               */}
      {/* ==================================================================== */}
      {activeSection === 'orders' && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="type-section text-[#2B1A11]">
                Riwayat Transaksi &amp; Pembayaran
              </h2>
              <p className="text-xs sm:text-[13px] text-[#7A6455] leading-relaxed">
                Pesanan paket dibuat otomatis saat Anda menerbitkan undangan dari editor.
              </p>
            </div>
          </div>
          {userOrders.length === 0 && (
            <p className="rounded-2xl bg-ivory border border-border-warm p-6 text-center text-sm text-ink-muted">
              Belum ada transaksi.
            </p>
          )}

          <div className="rounded-[1.75rem] bg-surface border border-border-warm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead className="bg-ivory border-b border-border-warm text-ink-muted">
                  <tr>
                    <th className="py-3.5 px-4 font-medium">ID Pesanan</th>
                    <th className="py-3.5 px-4 font-medium">Undangan</th>
                    <th className="py-3.5 px-4 font-medium">Paket</th>
                    <th className="py-3.5 px-4 font-medium">Metode</th>
                    <th className="py-3.5 px-4 font-medium text-right">Nominal</th>
                    <th className="py-3.5 px-4 font-medium">Status</th>
                    <th className="py-3.5 px-4 font-medium text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-warm">
                  {userOrders.map((ord) => {
                    const relatedInv = invitations.find((i) => i.id === ord.invitationId);
                    const invName = relatedInv
                      ? `${relatedInv.config.mempelai.wanita.namaPanggilan} & ${relatedInv.config.mempelai.pria.namaPanggilan}`
                      : ord.invitationId;

                    return (
                      <tr key={ord.id} className="hover:bg-ivory/60 transition-colors">
                        <td className="py-3.5 px-4 font-mono font-medium text-ink">
                          {ord.id.toUpperCase()}
                        </td>
                        <td className="py-3.5 px-4 text-ink">{invName}</td>
                        <td className="py-3.5 px-4 uppercase font-medium text-xs">
                          {ord.planId}
                        </td>
                        <td className="py-3.5 px-4 text-ink-muted">{ord.metode}</td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums font-medium text-ink">
                          {formatRupiah(ord.jumlah)}
                        </td>
                        <td className="py-3.5 px-4">
                          {ord.status === 'lunas' ? (
                            <Badge tone="sage">Lunas ✓</Badge>
                          ) : ord.status === 'menunggu' ? (
                            <Badge tone="gold">{ord.konfirmasiPada ? 'Menunggu Verifikasi' : 'Menunggu Pembayaran'}</Badge>
                          ) : (
                            <Badge tone="danger">Gagal / Kedaluwarsa</Badge>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <Button
                            type="button"
                            size="sm"
                            variant={ord.status === 'menunggu' ? 'primary' : 'outline'}
                            onClick={() => navigate(`/app/checkout/${ord.id}`)}
                          >
                            {ord.status === 'lunas' ? 'Lihat Invoice' : 'Bayar Sekarang'}
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* ==================================================================== */}
      {/* MOBILE BOTTOM NAVIGATION BAR                                         */}
      {/* ==================================================================== */}
      <nav
        aria-label="Navigasi Bawah Dasbor"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#EBE0D3] px-3 py-2 flex items-center justify-around"
      >
        <button
          type="button"
          onClick={() => setActiveSection('invitations')}
          className={`flex flex-col items-center gap-1 px-3 py-1 rounded-xl text-[11px] font-medium cursor-pointer ${
            activeSection === 'invitations' ? 'text-[#3B2418]' : 'text-[#7A6455]'
          }`}
        >
          <LayoutGrid className="w-4 h-4" />
          <span>Undangan</span>
        </button>

        <button
          type="button"
          onClick={() => setCreateModalOpen(true)}
          className="flex flex-col items-center gap-1 px-3 py-1 rounded-xl text-[11px] font-medium text-[#7A6455] hover:text-[#3B2418] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Buat Baru</span>
        </button>

        <button
          type="button"
          onClick={() => {
            if (invitations[0]) navigate(`/app/undangan/${invitations[0].id}/kelola`);
          }}
          className="flex flex-col items-center gap-1 px-3 py-1 rounded-xl text-[11px] font-medium text-[#7A6455] hover:text-[#3B2418] cursor-pointer"
        >
          <Users className="w-4 h-4" />
          <span>Tamu &amp; RSVP</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('orders')}
          className={`flex flex-col items-center gap-1 px-3 py-1 rounded-xl text-[11px] font-medium cursor-pointer ${
            activeSection === 'orders' ? 'text-[#3B2418]' : 'text-[#7A6455]'
          }`}
        >
          <Receipt className="w-4 h-4" />
          <span>Transaksi</span>
        </button>
      </nav>

      {/* ==================================================================== */}
      {/* MODAL: BUAT UNDANGAN BARU (PILIH TEMPLATE + DATA AWAL)               */}
      {/* ==================================================================== */}
      <Modal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        judul="Buat Undangan Pernikahan Baru"
        deskripsi="Pilih desain template awal dan masukkan nama panggilan mempelai. Anda dapat mengganti template kapan saja di editor."
        ukuran="lg"
      >
        <form onSubmit={handleCreateInvitation} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              label="Nama Panggilan Wanita"
              required
              value={newWanita}
              onChange={(e) => setNewWanita(e.target.value)}
              placeholder="Contoh: Laras"
            />
            <Input
              label="Nama Panggilan Pria"
              required
              value={newPria}
              onChange={(e) => setNewPria(e.target.value)}
              placeholder="Contoh: Bima"
            />
            <Input
              label="Tanggal Acara Utama"
              type="date"
              required
              min={todayIso}
              value={newTanggal}
              onChange={(e) => setNewTanggal(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs sm:text-sm font-medium text-ink">
              Pilih Template Desain ({templates.length} Tersedia)
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-72 overflow-y-auto pr-1">
              {templates.map((tpl) => {
                const isSelected = tpl.id === selectedTemplateId;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setSelectedTemplateId(tpl.id)}
                    className={`text-left rounded-2xl border p-2.5 transition-all flex flex-col gap-2 cursor-pointer ${
                      isSelected
                        ? 'bg-rose-clay/10 border-rose-clay ring-2 ring-rose-clay/25'
                        : 'bg-ivory border-border-warm hover:border-rose-clay/50'
                    }`}
                  >
                    <div className="w-full aspect-[16/10] rounded-xl overflow-hidden bg-surface relative border border-border-warm">
                      <SafeImage
                        src={tpl.thumbnail}
                        alt={tpl.nama}
                        fallbackColors={tpl.warnaDominan}
                        className="w-full h-full object-cover"
                      />
                      {tpl.punya3D && (
                        <span className="absolute top-1.5 right-1.5 px-2 py-0.5 rounded-full bg-ink/85 text-ivory text-[11px] sm:text-[10px] font-medium inline-flex items-center gap-1">
                          <Box className="w-2.5 h-2.5 text-champagne" />
                          3D
                        </span>
                      )}
                    </div>
                    <div>
                      <p className="text-xs font-medium text-ink truncate">{tpl.nama}</p>
                      <p className="text-[11px] text-ink-muted">
                        {tpl.kategori} • {tpl.paketMinimal.toUpperCase()}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-border-warm">
            <Button type="button" variant="ghost" onClick={() => setCreateModalOpen(false)}>
              Batal
            </Button>
            <Button type="submit" loading={creating} leftIcon={<Sparkles className="w-4 h-4" />}>
              Buat &amp; Buka Editor
            </Button>
          </div>
        </form>
      </Modal>

      {/* ==================================================================== */}
      {/* MODAL: KONFIRMASI HAPUS UNDANGAN                                     */}
      {/* ==================================================================== */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        judul="Hapus Undangan Ini?"
        deskripsi="Tindakan ini akan menghapus undangan dari daftar Anda dan tidak dapat dibatalkan."
        ukuran="sm"
      >
        <div className="space-y-4">
          {deleteTarget && (
            <div className="p-3.5 rounded-2xl bg-danger/8 border border-danger/30 text-xs text-ink">
              Anda akan menghapus undangan{' '}
              <strong>
                {deleteTarget.config.mempelai.wanita.namaPanggilan} &amp;{' '}
                {deleteTarget.config.mempelai.pria.namaPanggilan}
              </strong>{' '}
              (<code>/u/{deleteTarget.slug}</code>).
            </div>
          )}
          <div className="flex items-center justify-end gap-2.5">
            <Button type="button" variant="ghost" onClick={() => setDeleteTarget(null)}>
              Batal
            </Button>
            <Button
              type="button"
              variant="danger"
              loading={deleting}
              onClick={handleConfirmDelete}
            >
              Ya, Hapus Undangan
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
