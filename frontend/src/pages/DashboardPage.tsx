import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Box,
  Calendar,
  CheckCircle2,
  Copy,
  CreditCard,
  ExternalLink,
  FileEdit,
  FolderKanban,
  Heart,
  LayoutGrid,
  LifeBuoy,
  MailCheck,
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
  Plan,
  PlanTier,
  Rsvp,
  Template,
  User,
  Wish,
} from '../types';
import { dataLayer } from '../lib/dataLayer';
import { resolveMediaUrl } from '../lib/api';
import { formatRupiah, formatTanggalLengkap } from '../lib/date';
import { planCardFeatures, planPresentation } from '../lib/planCards';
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

/**
 * Halaman ruang pengguna. Satu komponen, tiga menu sidebar:
 *  - ringkasan: Dashboard (angka ringkas, undangan terbaru, aksi cepat)
 *  - undangan : Kelola Undangan (semua undangan, buat/duplikat/hapus)
 *  - paket    : Paket Undangan (paket per undangan + riwayat transaksi)
 */
export type DashboardView = 'ringkasan' | 'undangan' | 'paket';

const TIER_ORDER: PlanTier[] = ['basic', 'premium', 'eksklusif'];

export const DashboardPage: React.FC<{ view?: DashboardView }> = ({ view = 'ringkasan' }) => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [planTarget, setPlanTarget] = useState<Invitation | null>(null);
  const [ordering, setOrdering] = useState<PlanTier | null>(null);
  const [stats, setStats] = useState<Record<string, { tamu: number; rsvp: number; ucapan: number }>>({});
  const [loadError, setLoadError] = useState<string | null>(null);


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
      const [invList, tplList, ordList, planList] = await Promise.all([
        dataLayer.listInvitations(),
        dataLayer.getTemplates(),
        dataLayer.listOrders(),
        dataLayer.getPlans().catch(() => [] as Plan[]),
      ]);
      setPlans([...planList].sort((a, b) => TIER_ORDER.indexOf(a.id) - TIER_ORDER.indexOf(b.id)));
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
  const shownInvitations = view === 'ringkasan' ? invitations.slice(0, 4) : invitations;
  const coupleOf = (inv: Invitation) =>
    `${inv.config.mempelai.wanita.namaPanggilan} & ${inv.config.mempelai.pria.namaPanggilan}`;
  /** Paket lunas tertinggi untuk satu undangan (undefined = belum ada). */
  const paidPlanOf = (invId: string): PlanTier | undefined =>
    orders
      .filter((o) => o.invitationId === invId && o.status === 'lunas')
      .sort((a, b) => TIER_ORDER.indexOf(b.planId) - TIER_ORDER.indexOf(a.planId))[0]?.planId;

  const totals = useMemo(() => {
    const sum = (k: 'tamu' | 'rsvp' | 'ucapan') => Object.values(stats).reduce((n, st) => n + st[k], 0);
    return {
      undangan: invitations.length,
      terbit: invitations.filter((i) => i.status === 'terbit').length,
      tamu: sum('tamu'),
      rsvp: sum('rsvp'),
      ucapan: sum('ucapan'),
      menunggu: orders.filter((o) => o.status === 'menunggu').length,
    };
  }, [invitations, orders, stats]);

  /** Pilih / tingkatkan paket untuk satu undangan, lalu lanjut ke pembayaran. */
  const handleChoosePlan = async (planId: PlanTier) => {
    if (!planTarget) return;
    setOrdering(planId);
    try {
      const order = await dataLayer.createOrder({ invitationId: planTarget.id, planId });
      setPlanTarget(null);
      navigate(`/app/checkout/${order.id}`);
    } catch (err) {
      showToast({
        judul: 'Paket belum bisa dipilih',
        deskripsi: err instanceof Error ? err.message : undefined,
        tipe: 'error',
      });
    } finally {
      setOrdering(null);
    }
  };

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
    <div className="max-w-6xl mx-auto px-4 sm:px-8 py-6 sm:py-8 pb-16 space-y-8">
      {/* Judul halaman per menu */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          {view === 'ringkasan' ? (
            <>
              <h2 className="type-title text-[#2B1A11]">Halo, {user?.nama || ''}</h2>
              <p className="text-xs sm:text-[13px] text-[#7A6455]">Ringkasan undangan, tamu, dan pembayaran Anda.</p>
            </>
          ) : view === 'undangan' ? (
            <>
              <h2 className="type-section text-[#2B1A11]">Semua Undangan ({invitations.length})</h2>
              <p className="text-xs sm:text-[13px] text-[#7A6455]">
                Atur template, data acara, tamu, RSVP, dan ucapan untuk setiap undangan.
              </p>
            </>
          ) : (
            <>
              <h2 className="type-section text-[#2B1A11]">Paket Undangan</h2>
              <p className="text-xs sm:text-[13px] text-[#7A6455]">
                Paket aktif setiap undangan, pilihan paket, dan riwayat pembayaran.
              </p>
            </>
          )}
        </div>
        {view !== 'paket' && (
          <Button type="button" size="md" leftIcon={<Plus className="w-4 h-4" />} onClick={() => setCreateModalOpen(true)}>
            Buat Undangan Baru
          </Button>
        )}
      </div>

      {/* Ringkasan angka & aksi cepat (menu Dashboard) */}
      {view === 'ringkasan' && !loadError && (
        <section className="space-y-6">
          <dl className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
            {[
              { label: 'Undangan', value: totals.undangan, icon: <FolderKanban className="w-4 h-4" /> },
              { label: 'Sudah terbit', value: totals.terbit, icon: <CheckCircle2 className="w-4 h-4" /> },
              { label: 'Tamu', value: totals.tamu, icon: <Users className="w-4 h-4" /> },
              { label: 'RSVP masuk', value: totals.rsvp, icon: <MailCheck className="w-4 h-4" /> },
              { label: 'Ucapan', value: totals.ucapan, icon: <Heart className="w-4 h-4" /> },
              { label: 'Menunggu bayar', value: totals.menunggu, icon: <Receipt className="w-4 h-4" /> },
            ].map((k) => (
              <div key={k.label} className="rounded-2xl border border-[#EBE0D3] bg-white p-4 flex flex-col-reverse gap-1.5">
                <dt className="flex items-center gap-1.5 text-[11.5px] text-[#7A6455]">
                  <span className="text-[#C4652A]">{k.icon}</span>
                  {k.label}
                </dt>
                <dd className="font-serif-elegant text-[1.6rem] leading-none text-[#2B1A11] [font-variant-numeric:lining-nums_tabular-nums]">
                  {loading ? '–' : k.value}
                </dd>
              </div>
            ))}
          </dl>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              { to: '/app/undangan', judul: 'Kelola undangan', isi: 'Ubah template, data acara, tamu, dan RSVP.', icon: <FolderKanban className="w-4 h-4" /> },
              {
                to: '/app/paket',
                judul: 'Paket & pembayaran',
                isi: totals.menunggu > 0 ? `${totals.menunggu} pembayaran menunggu.` : 'Lihat paket aktif dan riwayat transaksi.',
                icon: <Receipt className="w-4 h-4" />,
              },
              { to: '/app/bantuan', judul: 'Butuh bantuan?', isi: 'Kirim pertanyaan atau kendala ke tim kami.', icon: <LifeBuoy className="w-4 h-4" /> },
            ].map((a) => (
              <Link
                key={a.to}
                to={a.to}
                className="group rounded-2xl border border-[#EBE0D3] bg-white p-4 flex items-start gap-3 hover:border-[#D9773A]/60 hover:bg-[#FFFAF4] transition-colors"
              >
                <span className="h-9 w-9 shrink-0 rounded-full bg-[#FCEBDD] text-[#C4652A] grid place-items-center">{a.icon}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[13px] font-medium text-[#2B1A11]">{a.judul}</span>
                  <span className="block text-[12px] text-[#7A6455]">{a.isi}</span>
                </span>
                <ArrowRight className="w-4 h-4 mt-1 text-[#B2A091] group-hover:text-[#3B2418]" />
              </Link>
            ))}
          </div>

          {invitations.length > 0 && (
            <div className="flex items-center justify-between pt-2">
              <h3 className="type-section text-[#2B1A11]">Undangan terbaru</h3>
              <Link to="/app/undangan" className="text-[12.5px] font-medium text-[#C4652A] hover:underline underline-offset-4">
                Lihat semua ({invitations.length})
              </Link>
            </div>
          )}
        </section>
      )}

      {/* ==================================================================== */}
      {/* SECTION 1: DAFTAR UNDANGAN                                           */}
      {/* ==================================================================== */}
      {view !== 'paket' && (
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
              {shownInvitations.map((inv) => {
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
      {view === 'paket' && (
        <section className="space-y-6">
          {/* Paket aktif per undangan */}
          {loading ? (
            <Skeleton className="h-40 w-full" />
          ) : loadError ? (
            <div className="rounded-3xl bg-surface border border-border-warm p-10 text-center space-y-4">
              <p className="text-sm text-danger">{loadError}</p>
              <Button type="button" variant="outline" onClick={loadDashboardData}>
                Coba Lagi
              </Button>
            </div>
          ) : invitations.length > 0 && (
            <div className="rounded-[1.75rem] bg-surface border border-border-warm overflow-hidden">
              <div className="px-5 py-4 border-b border-border-warm">
                <h3 className="text-[14px] font-medium text-[#2B1A11]">Paket per undangan</h3>
                <p className="text-[12px] text-[#7A6455]">Template premium membutuhkan paket yang sesuai sebelum undangan diterbitkan.</p>
              </div>
              <ul className="divide-y divide-border-warm">
                {invitations.map((inv) => {
                  const aktif = paidPlanOf(inv.id);
                  const pending = orders.find((o) => o.invitationId === inv.id && o.status === 'menunggu');
                  const planNama = aktif ? plans.find((p) => p.id === aktif)?.nama || aktif : null;
                  return (
                    <li key={inv.id} className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
                      <div className="min-w-0">
                        <p className="text-[13.5px] font-medium text-[#2B1A11] truncate">{coupleOf(inv)}</p>
                        <p className="text-[12px] text-[#7A6455]">
                          {planNama ? (
                            <>
                              Paket aktif: <strong className="font-medium text-[#3B2418]">{planNama}</strong>
                            </>
                          ) : (
                            'Belum ada paket aktif'
                          )}
                          {pending && <> · pembayaran {pending.konfirmasiPada ? 'menunggu verifikasi' : 'belum selesai'}</>}
                        </p>
                      </div>
                      <div className="flex gap-2 shrink-0">
                        {pending && (
                          <Button type="button" size="sm" onClick={() => navigate(`/app/checkout/${pending.id}`)}>
                            Lanjutkan Bayar
                          </Button>
                        )}
                        {aktif !== 'eksklusif' && !pending && (
                          <Button type="button" size="sm" variant="outline" onClick={() => setPlanTarget(inv)}>
                            {aktif ? 'Tingkatkan Paket' : 'Pilih Paket'}
                          </Button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {/* Daftar paket */}
          {plans.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {plans.map((plan) => {
                const pres = planPresentation(plan);
                return (
                  <div
                    key={plan.id}
                    className={`rounded-2xl border bg-white p-5 flex flex-col gap-3 ${
                      plan.populer ? 'border-[#D9773A] ring-1 ring-[#D9773A]/30' : 'border-[#EBE0D3]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[15px] font-medium text-[#2B1A11]">{plan.nama}</p>
                        {pres.badge && <Badge tone="rose">{pres.badge}</Badge>}
                      </div>
                      <p className="text-[12px] text-[#7A6455]">{pres.tagline}</p>
                    </div>
                    <p className="font-serif-elegant text-[1.5rem] leading-none text-[#2B1A11]">
                      {formatRupiah(plan.harga)}
                      {plan.hargaCoret > plan.harga && (
                        <span className="ml-2 text-[12px] font-sans text-[#B2A091] line-through">{formatRupiah(plan.hargaCoret)}</span>
                      )}
                    </p>
                    <ul className="space-y-1.5 text-[12.5px] text-[#3B2418]">
                      {planCardFeatures(plan).map((f) => (
                        <li key={f.text} className="flex gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#5E8B6B]" />
                          <span>{f.text}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="type-section text-[#2B1A11]">
                Riwayat Transaksi &amp; Pembayaran
              </h3>
              <p className="text-xs sm:text-[13px] text-[#7A6455] leading-relaxed">
                Pesanan dibuat saat Anda memilih paket di sini atau menerbitkan undangan dari editor.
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

      {/* MODAL: PILIH PAKET UNTUK SATU UNDANGAN */}
      <Modal
        open={Boolean(planTarget)}
        onClose={() => setPlanTarget(null)}
        judul="Pilih Paket"
        deskripsi={planTarget ? `Untuk undangan ${coupleOf(planTarget)}. Total akhir dihitung di halaman pembayaran.` : undefined}
        ukuran="md"
      >
        <div className="space-y-2.5">
          {plans
            .filter((p) => {
              const aktif = planTarget ? paidPlanOf(planTarget.id) : undefined;
              return !aktif || TIER_ORDER.indexOf(p.id) > TIER_ORDER.indexOf(aktif);
            })
            .map((p) => (
              <button
                key={p.id}
                type="button"
                disabled={ordering !== null}
                onClick={() => handleChoosePlan(p.id)}
                className="w-full text-left rounded-2xl border border-[#EBE0D3] p-4 flex items-center justify-between gap-3 hover:border-[#D9773A] hover:bg-[#FFFAF4] disabled:opacity-60 cursor-pointer"
              >
                <span>
                  <span className="block text-[14px] font-medium text-[#2B1A11]">{p.nama}</span>
                  <span className="block text-[12px] text-[#7A6455]">Masa aktif {p.batas.masaAktif.toLowerCase()}</span>
                </span>
                <span className="text-[14px] font-medium text-[#3B2418]">
                  {ordering === p.id ? 'Memproses…' : formatRupiah(p.harga)}
                </span>
              </button>
            ))}
        </div>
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
