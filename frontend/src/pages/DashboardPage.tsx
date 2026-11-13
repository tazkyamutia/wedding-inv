import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Box,
  Calendar,
  Copy,
  CreditCard,
  ExternalLink,
  FileEdit,
  FolderKanban,
  LayoutGrid,
  LogOut,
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

  const handleLogout = async () => {
    await dataLayer.logout();
    showToast({
      judul: 'Berhasil keluar',
      deskripsi: 'Sampai jumpa kembali di Undangin.',
      tipe: 'info',
    });
    navigate('/masuk');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 md:pb-14 space-y-10">
      {/* ==================================================================== */}
      {/* TOP ACCOUNT HEADER                                                   */}
      {/* ==================================================================== */}
      <div className="rounded-3xl bg-surface border border-border-warm p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-[var(--shadow-soft)]">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5 flex-wrap">
            <Badge tone="rose">Dasbor Pasangan</Badge>
            {user && (
              <span className="text-xs text-ink-muted font-mono">
                {user.email}
              </span>
            )}
          </div>
          <h1 className="font-display text-2xl sm:text-4xl font-semibold text-ink">
            Halo, {user?.nama || ''}
          </h1>
          <p className="text-xs sm:text-sm text-ink-muted">
            Kelola desain undangan, kirim tautan personal ke tamu via WhatsApp, serta pantau RSVP &amp; ucapan secara langsung.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {user?.peran === 'admin' && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              leftIcon={<ShieldCheck className="w-4 h-4 text-sage" />}
              onClick={() => navigate('/admin')}
            >
              Panel Admin
            </Button>
          )}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            leftIcon={<LogOut className="w-4 h-4" />}
            onClick={handleLogout}
          >
            Keluar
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
      </div>

      {/* ==================================================================== */}
      {/* DESKTOP & TABLET SECTION SWITCHER                                    */}
      {/* ==================================================================== */}
      <div className="flex items-center justify-between gap-4 border-b border-border-warm pb-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveSection('invitations')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer ${
              activeSection === 'invitations'
                ? 'bg-[#850F37] text-[#FFF9E8] shadow-xs'
                : 'bg-white border border-[#F5D9E5] text-[#784453] hover:text-[#850F37]'
            }`}
          >
            <LayoutGrid className="w-4 h-4" />
            <span>Daftar Undangan ({invitations.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSection('orders')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer ${
              activeSection === 'orders'
                ? 'bg-[#850F37] text-[#FFF9E8] shadow-xs'
                : 'bg-white border border-[#F5D9E5] text-[#784453] hover:text-[#850F37]'
            }`}
          >
            <Receipt className="w-4 h-4" />
            <span>Riwayat Transaksi ({userOrders.length})</span>
          </button>
        </div>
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
            <div className="rounded-3xl bg-surface border border-border-warm p-12 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-rose-clay/10 text-rose-clay flex items-center justify-center mx-auto">
                <Sparkles className="w-6 h-6" />
              </div>
              <div className="space-y-1 max-w-md mx-auto">
                <h2 className="font-display text-2xl font-semibold text-ink">
                  Belum Ada Undangan
                </h2>
                <p className="text-xs sm:text-sm text-ink-muted">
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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
                const coverPhoto =
                  inv.config.galeri[0]?.url ||
                  inv.config.mempelai.wanita.foto ||
                  tpl?.thumbnail;

                const guestCount = stats[inv.id]?.tamu ?? 0;
                const rsvpCount = stats[inv.id]?.rsvp ?? 0;
                const wishCount = stats[inv.id]?.ucapan ?? 0;

                return (
                  <div
                    key={inv.id}
                    className="rounded-3xl bg-surface border border-border-warm overflow-hidden flex flex-col justify-between shadow-[var(--shadow-soft)] hover:border-rose-clay/50 transition-all"
                  >
                    <div>
                      {/* Mini-Render Thumbnail Header */}
                      <div
                        style={{
                          backgroundColor: theme.colors.background,
                          backgroundImage: theme.assets.backgroundPatternCss,
                          color: theme.colors.text,
                        }}
                        className="h-52 relative p-5 flex flex-col items-center justify-between text-center border-b border-border-warm overflow-hidden"
                      >
                        <div className="w-full flex items-center justify-between z-10">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                              inv.status === 'terbit'
                                ? 'bg-sage text-white'
                                : 'bg-ink/80 text-ivory'
                            }`}
                          >
                            {inv.status === 'terbit' ? 'Terbit Aktif' : 'Draf'}
                          </span>

                          {inv.config.tampilan.efek3D && (
                            <span className="px-2.5 py-0.5 rounded-full bg-ink/85 text-ivory text-[10px] font-semibold inline-flex items-center gap-1">
                              <Box className="w-3 h-3 text-champagne" />
                              Sampul {inv.config.tampilan.jenisSampul}
                            </span>
                          )}
                        </div>

                        {/* Mini Couple Card Render */}
                        <div className="z-10 flex items-center gap-3.5 my-auto">
                          <div
                            style={{ borderColor: inv.config.tampilan.warnaAksen || theme.colors.accent }}
                            className="w-16 h-20 rounded-t-full rounded-b-2xl overflow-hidden border-2 shrink-0 shadow-xs"
                          >
                            <SafeImage
                              src={coverPhoto}
                              alt={coupleNames}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="text-left min-w-0">
                            <p
                              style={{ color: theme.colors.textMuted }}
                              className="text-[10px] uppercase tracking-[0.2em]"
                            >
                              The Wedding Of
                            </p>
                            <p
                              style={{
                                fontFamily: inv.config.tampilan.fontJudul || theme.fonts.heading,
                              }}
                              className="text-2xl font-semibold leading-tight truncate"
                            >
                              {coupleNames}
                            </p>
                            {inv.config.acara[0] && (
                              <p
                                style={{ color: theme.colors.textMuted }}
                                className="text-xs mt-0.5 truncate"
                              >
                                {formatTanggalLengkap(inv.config.acara[0].tanggal, 'id')}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="w-full flex items-center justify-between text-[11px] z-10 opacity-80">
                          <span>Tema: {tpl?.nama || theme.nama}</span>
                          <span className="font-mono">/u/{inv.slug}</span>
                        </div>
                      </div>

                      {/* Body Details & Quick Metrics */}
                      <div className="p-5 space-y-4">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <h2 className="font-display text-xl font-semibold text-ink">
                              Undangan {coupleNames}
                            </h2>
                            <p className="text-xs text-ink-muted flex items-center gap-1.5 mt-0.5">
                              <Calendar className="w-3.5 h-3.5 text-rose-clay" />
                              <span>
                                {inv.config.acara[0]
                                  ? formatTanggalLengkap(inv.config.acara[0].tanggal, 'id')
                                  : 'Tanggal belum diatur'}
                              </span>
                            </p>
                          </div>

                          {paidOrder ? (
                            <Badge tone="sage">
                              Paket {paidOrder.planId.toUpperCase()}
                            </Badge>
                          ) : pendingOrder ? (
                            <Link
                              to={`/app/checkout/${pendingOrder.id}`}
                              className="text-xs font-semibold text-rose-clay hover:underline"
                            >
                              Selesaikan Bayar &rarr;
                            </Link>
                          ) : (
                            <Badge tone="gold">Belum dibayar</Badge>
                          )}
                        </div>

                        {/* Quick Tabular Stats Strip */}
                        <div className="grid grid-cols-3 gap-2 p-3 rounded-2xl bg-ivory border border-border-warm text-center text-xs">
                          <div>
                            <span className="text-ink-muted block text-[11px]">Tamu</span>
                            <strong className="text-ink font-mono tabular-nums">
                              {guestCount}
                            </strong>
                          </div>
                          <div>
                            <span className="text-ink-muted block text-[11px]">RSVP</span>
                            <strong className="text-sage font-mono tabular-nums">
                              {rsvpCount}
                            </strong>
                          </div>
                          <div>
                            <span className="text-ink-muted block text-[11px]">Ucapan</span>
                            <strong className="text-rose-clay font-mono tabular-nums">
                              {wishCount}
                            </strong>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Action Bar: Kelola, Edit, Lihat, Duplikat, Hapus */}
                    <div className="px-5 pb-5 pt-2 border-t border-border-warm space-y-2.5">
                      <div className="grid grid-cols-2 gap-2">
                        <Button
                          type="button"
                          size="sm"
                          leftIcon={<FolderKanban className="w-3.5 h-3.5" />}
                          onClick={() => navigate(`/app/undangan/${inv.id}/kelola`)}
                        >
                          Kelola &amp; Tamu
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          leftIcon={<FileEdit className="w-3.5 h-3.5" />}
                          onClick={() => navigate(`/app/undangan/${inv.id}/editor`)}
                        >
                          Edit Desain
                        </Button>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-1">
                        <Link
                          to={`/u/${inv.slug}?to=Tamu+Kehormatan`}
                          className="text-xs font-semibold text-rose-clay hover:underline inline-flex items-center gap-1"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>{inv.status === 'terbit' ? 'Lihat Publik' : 'Pratinjau'}</span>
                        </Link>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleDuplicate(inv)}
                            className="px-2.5 py-1.5 rounded-xl bg-ivory border border-border-warm text-xs font-medium text-ink hover:border-rose-clay inline-flex items-center gap-1 cursor-pointer"
                            title="Duplikat undangan"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            <span>Duplikat</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(inv)}
                            className="p-1.5 rounded-xl text-danger hover:bg-danger/10 cursor-pointer"
                            title="Hapus undangan"
                            aria-label="Hapus undangan"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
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
              <h2 className="font-display text-2xl font-semibold text-ink">
                Riwayat Transaksi &amp; Pembayaran
              </h2>
              <p className="text-xs sm:text-sm text-ink-muted">
                Pesanan paket dibuat otomatis saat Anda menerbitkan undangan dari editor.
              </p>
            </div>
          </div>
          {userOrders.length === 0 && (
            <p className="rounded-2xl bg-ivory border border-border-warm p-6 text-center text-sm text-ink-muted">
              Belum ada transaksi.
            </p>
          )}

          <div className="rounded-3xl bg-surface border border-border-warm overflow-hidden shadow-[var(--shadow-soft)]">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead className="bg-ivory border-b border-border-warm text-ink-muted">
                  <tr>
                    <th className="py-3.5 px-4 font-semibold">ID Pesanan</th>
                    <th className="py-3.5 px-4 font-semibold">Undangan</th>
                    <th className="py-3.5 px-4 font-semibold">Paket</th>
                    <th className="py-3.5 px-4 font-semibold">Metode</th>
                    <th className="py-3.5 px-4 font-semibold text-right">Nominal</th>
                    <th className="py-3.5 px-4 font-semibold">Status</th>
                    <th className="py-3.5 px-4 font-semibold text-right">Aksi</th>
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
                        <td className="py-3.5 px-4 font-mono font-semibold text-ink">
                          {ord.id.toUpperCase()}
                        </td>
                        <td className="py-3.5 px-4 text-ink">{invName}</td>
                        <td className="py-3.5 px-4 uppercase font-semibold text-xs">
                          {ord.planId}
                        </td>
                        <td className="py-3.5 px-4 text-ink-muted">{ord.metode}</td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-ink">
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
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#F5D9E5] px-3 py-2 flex items-center justify-around"
      >
        <button
          type="button"
          onClick={() => setActiveSection('invitations')}
          className={`flex flex-col items-center gap-1 px-3 py-1 rounded-xl text-[11px] font-semibold cursor-pointer ${
            activeSection === 'invitations' ? 'text-[#850F37]' : 'text-[#784453]'
          }`}
        >
          <LayoutGrid className="w-4 h-4" />
          <span>Undangan</span>
        </button>

        <button
          type="button"
          onClick={() => setCreateModalOpen(true)}
          className="flex flex-col items-center gap-1 px-3 py-1 rounded-xl text-[11px] font-semibold text-[#784453] hover:text-[#850F37] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Buat Baru</span>
        </button>

        <button
          type="button"
          onClick={() => {
            if (invitations[0]) navigate(`/app/undangan/${invitations[0].id}/kelola`);
          }}
          className="flex flex-col items-center gap-1 px-3 py-1 rounded-xl text-[11px] font-semibold text-[#784453] hover:text-[#850F37] cursor-pointer"
        >
          <Users className="w-4 h-4" />
          <span>Tamu &amp; RSVP</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('orders')}
          className={`flex flex-col items-center gap-1 px-3 py-1 rounded-xl text-[11px] font-semibold cursor-pointer ${
            activeSection === 'orders' ? 'text-[#850F37]' : 'text-[#784453]'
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
                        <span className="absolute top-1.5 right-1.5 px-2 py-0.5 rounded-full bg-ink/85 text-ivory text-[10px] font-semibold inline-flex items-center gap-1">
                          <Box className="w-2.5 h-2.5 text-champagne" />
                          3D
                        </span>
                      )}
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-ink truncate">{tpl.nama}</p>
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
