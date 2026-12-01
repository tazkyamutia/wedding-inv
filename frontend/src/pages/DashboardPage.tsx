import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Box,
  Calendar,
  CheckCircle2,
  ChevronRight,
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
import { orderTierOf, PLAN_TIER_RANK, planTierOf } from '../data/plans';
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
 * Halaman ruang pengguna. Satu komponen, empat menu sidebar:
 *  - ringkasan: Dashboard (angka ringkas, undangan terbaru, aksi cepat)
 *  - undangan : Undangan Saya (semua undangan, buat/duplikat/hapus)
 *  - paket    : Paket Undangan (paket per undangan + pilihan paket)
 *  - transaksi: Riwayat Transaksi (semua pesanan & invoice)
 */
export type DashboardView = 'ringkasan' | 'undangan' | 'paket' | 'transaksi';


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
  /** Paket yang dipilih dari kartu daftar paket → pilih undangannya di modal. */
  const [planChoice, setPlanChoice] = useState<Plan | null>(null);
  const [ordering, setOrdering] = useState<string | null>(null);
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
      setPlans(planList); // server sudah mengurutkan per tingkat lalu harga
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
  const paidPlanOf = (invId: string): PlanTier | undefined => {
    const best = orders
      .filter((o) => o.invitationId === invId && o.status === 'lunas')
      .sort((a, b) => PLAN_TIER_RANK[orderTierOf(b)] - PLAN_TIER_RANK[orderTierOf(a)])[0];
    return best ? orderTierOf(best) : undefined;
  };
  /** Template undangan (id atau slug) dan paket minimal yang dibutuhkannya. */
  const templateOf = (inv: Invitation) => templates.find((t) => t.id === inv.templateId || t.slug === inv.templateId);
  const requiredTierOf = (inv: Invitation): PlanTier => templateOf(inv)?.paketMinimal || 'basic';
  /** Nama tampilan sebuah tingkat paket (mengikuti nama paket dari admin bila ada). */
  const tierName = (tier: PlanTier) =>
    plans.find((p) => planTierOf(p) === tier)?.nama || `${tier.charAt(0).toUpperCase()}${tier.slice(1)}`;
  /**
   * Status paket satu undangan, cermin aturan server (assertCanPublish):
   * template boleh diedit bebas, tetapi terbit butuh paket lunas yang tingkatnya
   * >= paket minimal template dan masa aktifnya belum habis.
   */
  /** Akhir masa aktif sebuah pesanan lunas; null = tanpa batas waktu. */
  const endOf = (order: Order): Date | null => {
    const m = String(plans.find((p) => p.id === order.planId)?.batas.masaAktif || '').match(/(\d+)\s*(hari|minggu|bulan|tahun)/i);
    const start = Date.parse(order.dibayarPada || order.waktu);
    if (!m || Number.isNaN(start)) return null;
    const unit = m[2].toLowerCase();
    const days = Number(m[1]) * (unit === 'hari' ? 1 : unit === 'minggu' ? 7 : unit === 'bulan' ? 30 : 365);
    return new Date(start + days * 86_400_000);
  };
  /**
   * Satu akun hanya boleh punya satu paket aktif (cermin accountActivePlans di server):
   * di antara pesanan lunas yang masih berlaku dan undangannya masih ada, yang tingkatnya
   * tertinggi (lalu terbaru dibayar) adalah paket aktif. Sisanya dianggap tidak aktif.
   */
  const primaryOrder = useMemo(() => {
    const now = Date.now();
    return orders
      .filter((o) => o.status === 'lunas' && invitations.some((i) => i.id === o.invitationId))
      .filter((o) => {
        const end = endOf(o);
        return !end || end.getTime() >= now;
      })
      .sort(
        (a, b) =>
          PLAN_TIER_RANK[orderTierOf(b)] - PLAN_TIER_RANK[orderTierOf(a)] ||
          (b.dibayarPada || b.waktu).localeCompare(a.dibayarPada || a.waktu)
      )[0];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orders, invitations, plans]);
  const planStatusOf = (inv: Invitation) => {
    const required = requiredTierOf(inv);
    const paid = orders
      .filter((o) => o.invitationId === inv.id && o.status === 'lunas')
      .sort((a, b) => PLAN_TIER_RANK[orderTierOf(b)] - PLAN_TIER_RANK[orderTierOf(a)])[0];
    const tier = paid ? orderTierOf(paid) : undefined;
    const berlakuSampai = paid ? endOf(paid) : null;
    const expired = Boolean(berlakuSampai && berlakuSampai.getTime() < Date.now());
    const pending = orders.find((o) => o.invitationId === inv.id && o.status === 'menunggu');
    const kondisi: 'belum' | 'nonaktif' | 'kurang' | 'habis' | 'siap' = !tier
      ? 'belum'
      : !expired && primaryOrder && primaryOrder.invitationId !== inv.id
      ? 'nonaktif'
      : PLAN_TIER_RANK[tier] < PLAN_TIER_RANK[required]
      ? 'kurang'
      : berlakuSampai && berlakuSampai.getTime() < Date.now()
      ? 'habis'
      : 'siap';
    return { required, tier, berlakuSampai, pending, kondisi };
  };
  /**
   * Satu akun hanya boleh punya satu paket aktif (dijaga server di assertSingleActivePlan).
   * Undangan yang memegang paket aktif itu; undangan lain tidak bisa dibelikan paket
   * sampai masa aktifnya habis. Undangan ini sendiri masih bisa ditingkatkan.
   */
  const accountActive = (() => {
    let best: { inv: Invitation; st: ReturnType<typeof planStatusOf> } | null = null;
    for (const inv of invitations) {
      const st = planStatusOf(inv);
      if (!st.tier || st.kondisi === 'habis' || st.kondisi === 'nonaktif') continue;
      if (!best || PLAN_TIER_RANK[st.tier] > PLAN_TIER_RANK[best.st.tier!]) best = { inv, st };
    }
    return best;
  })();
  const blockedByActive = (inv: Invitation) => Boolean(accountActive && accountActive.inv.id !== inv.id);
  const ACTIVE_LIMIT_TEXT = 'Akun ini sudah punya paket aktif di undangan lain';
  /** Nama paket untuk sebuah pesanan (paket bisa sudah disembunyikan/dihapus). */
  const planNameOf = (planId: string) =>
    plans.find((p) => p.id === planId)?.nama || `${planId.charAt(0).toUpperCase()}${planId.slice(1)}`;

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

  const greeting = (() => {
    const h = new Date().getHours();
    return h < 11 ? 'Selamat pagi' : h < 15 ? 'Selamat siang' : h < 19 ? 'Selamat sore' : 'Selamat malam';
  })();

  const pendingOrders = orders.filter((o) => o.status === 'menunggu');

  /** Acara terdekat (hari ini atau nanti) dari semua undangan, untuk hitung mundur. */
  const nextEvent = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    let best: { inv: Invitation; tanggal: string; days: number } | null = null;
    for (const inv of invitations) {
      for (const ac of inv.config.acara) {
        if (!ac.tanggal) continue;
        const d = new Date(`${ac.tanggal.slice(0, 10)}T00:00:00`);
        if (Number.isNaN(d.getTime())) continue;
        const days = Math.round((d.getTime() - today.getTime()) / 86_400_000);
        if (days >= 0 && (!best || days < best.days)) best = { inv, tanggal: ac.tanggal, days };
      }
    }
    return best;
  }, [invitations]);

  /** Undangan yang dipantau di "Langkah Persiapan": acara terdekat, kalau tidak ada yang terbaru. */
  const focusInv = nextEvent?.inv ?? invitations[0];
  const steps = (() => {
    const kelola = focusInv ? `/app/undangan/${focusInv.id}/kelola` : '/app/undangan';
    const editor = focusInv ? `/app/undangan/${focusInv.id}/editor` : '/app/undangan';
    return [
      { label: 'Buat undangan', hint: 'Pilih template favorit', done: !!focusInv, to: '/app/undangan' },
      {
        label: 'Atur tanggal acara',
        hint: 'Akad, resepsi, dan lokasi',
        done: !!focusInv?.config.acara.some((a) => !!a.tanggal),
        to: editor,
      },
      {
        label: 'Pilih paket',
        hint: 'Aktifkan fitur sesuai kebutuhan',
        done: !!focusInv && !!paidPlanOf(focusInv.id),
        to: '/app/paket',
      },
      {
        label: 'Tambah daftar tamu',
        hint: 'Nama tamu untuk tautan personal',
        done: !!focusInv && (stats[focusInv.id]?.tamu ?? 0) > 0,
        to: `${kelola}?tab=tamu`,
      },
      { label: 'Terbitkan undangan', hint: 'Agar tautan bisa dibuka tamu', done: focusInv?.status === 'terbit', to: editor },
      {
        label: 'Terima RSVP pertama',
        hint: 'Bagikan tautan ke tamu',
        done: !!focusInv && (stats[focusInv.id]?.rsvp ?? 0) > 0,
        to: `${kelola}?tab=rsvp`,
      },
    ];
  })();
  const stepsDone = steps.filter((s) => s.done).length;

  /** Pilih / tingkatkan paket untuk satu undangan, lalu lanjut ke pembayaran. */
  const handleChoosePlan = async (planId: string, target: Invitation | null = planTarget) => {
    if (!target) return;
    setOrdering(target === planTarget ? planId : target.id);
    try {
      const order = await dataLayer.createOrder({ invitationId: target.id, planId });
      setPlanTarget(null);
      setPlanChoice(null);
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
      {/* Judul halaman per menu (Dashboard memakai kartu sambutan di bawah) */}
      {view !== 'ringkasan' && (
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h2 className="type-title user-page-title text-[#2B1A11]">
            {view === 'undangan'
              ? `Semua Undangan (${invitations.length})`
              : view === 'transaksi'
              ? 'Riwayat Transaksi'
              : 'Paket Undangan'}
          </h2>
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-1 text-[12.5px] text-[#7A6455]">
              <li>
                <Link to="/app" className="hover:text-[#3B2418] hover:underline">
                  Dashboard
                </Link>
              </li>
              <li className="flex items-center gap-1">
                <ChevronRight className="w-3.5 h-3.5 text-[#B2A091]" aria-hidden="true" />
                <span aria-current="page" className="text-[#2B1A11] font-semibold">
                  {view === 'undangan' ? 'Undangan Saya' : view === 'transaksi' ? 'Riwayat Transaksi' : 'Paket Undangan'}
                </span>
              </li>
            </ol>
          </nav>
          <p className="text-xs sm:text-[13px] text-[#7A6455]">
            {view === 'undangan'
              ? 'Atur template, data acara, tamu, RSVP, dan ucapan untuk setiap undangan.'
              : view === 'transaksi'
              ? 'Semua pesanan paket Anda beserta status pembayaran dan invoice-nya.'
              : 'Pilih paket untuk undangan Anda dan lihat paket yang sedang aktif.'}
          </p>
        </div>
        {view === 'paket' && (
          <Button type="button" size="md" variant="outline" leftIcon={<Receipt className="w-4 h-4" />} onClick={() => navigate('/app/transaksi')}>
            Riwayat Transaksi
          </Button>
        )}
        {view === 'undangan' && (
          <Button type="button" size="md" leftIcon={<Plus className="w-4 h-4" />} onClick={() => setCreateModalOpen(true)}>
            Buat Undangan Baru
          </Button>
        )}
      </div>
      )}

      {/* Ringkasan (menu Dashboard): sambutan + hitung mundur, angka, persiapan, aksi cepat */}
      {view === 'ringkasan' && !loadError && (
        <section className="space-y-6">
          {/* Kartu sambutan */}
          <div className="relative overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-[#3B2418] via-[#4A2E1F] to-[#6B4128] text-white p-6 sm:p-8">
            <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/[0.06]" aria-hidden="true" />
            <div className="pointer-events-none absolute right-28 -bottom-24 h-52 w-52 rounded-full bg-[#F1C9A5]/10" aria-hidden="true" />
            <Heart className="pointer-events-none absolute right-8 top-6 h-24 w-24 text-white/[0.05]" aria-hidden="true" />
            <div className="relative flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
              <div className="space-y-3 max-w-xl">
                <p className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] tracking-[0.12em] uppercase text-[#F6DCC4]">
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" /> Ruang pasangan
                </p>
                <h2 className="font-serif text-[26px] sm:text-[30px] leading-tight">
                  {greeting}, {user?.nama || 'Pasangan'}
                </h2>
                <p className="text-[13.5px] text-[#F3E3D3]/90 leading-relaxed">
                  {loading
                    ? 'Memuat ringkasan undangan Anda…'
                    : invitations.length === 0
                      ? 'Mulai buat undangan digital pertama Anda. Pilih template, isi data acara, lalu bagikan ke tamu.'
                      : totals.terbit > 0
                        ? `${totals.terbit} dari ${totals.undangan} undangan sudah terbit. ${totals.rsvp} tamu sudah mengisi RSVP.`
                        : 'Undangan Anda masih draf. Lengkapi data lalu terbitkan agar bisa dibagikan.'}
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setCreateModalOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white text-[#3B2418] px-4 h-9 text-[12.5px] font-semibold hover:bg-[#FCEBDD] transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" /> Buat undangan baru
                  </button>
                  {invitations.length > 0 && (
                    <Link
                      to="/app/undangan"
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-4 h-9 text-[12.5px] font-semibold hover:bg-white/10 transition-colors"
                    >
                      <FolderKanban className="w-4 h-4" aria-hidden="true" /> Undangan saya
                    </Link>
                  )}
                </div>
              </div>

              {/* Hitung mundur ke acara terdekat */}
              <div className="lg:text-right shrink-0">
                {nextEvent ? (
                  <>
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#F6DCC4]">
                      Menuju hari bahagia · {coupleOf(nextEvent.inv)}
                    </p>
                    <p className="font-serif text-[44px] sm:text-[52px] leading-none mt-2 tabular-nums">
                      {nextEvent.days === 0 ? 'Hari ini' : nextEvent.days}
                      {nextEvent.days > 0 && <span className="ml-2 text-[16px] font-sans text-[#F3E3D3]/90">hari lagi</span>}
                    </p>
                    <p className="mt-2 text-[12.5px] text-[#F3E3D3]/90 flex lg:justify-end items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-[#F6DCC4]" aria-hidden="true" />
                      {formatTanggalLengkap(nextEvent.tanggal, 'id')}
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#F6DCC4]">Hari bahagia</p>
                    <p className="font-serif text-[22px] leading-tight mt-2">Belum ada tanggal</p>
                    <p className="mt-1 text-[12.5px] text-[#F3E3D3]/90">Atur tanggal acara di editor undangan.</p>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Pembayaran menunggu */}
          {!loading && pendingOrders.length > 0 && (
            <Link
              to={`/app/checkout/${pendingOrders[0].id}`}
              className="group flex items-center gap-3 rounded-2xl border border-[#F1C9A5] bg-[#FFF4EA] px-4 py-3 hover:bg-[#FDEBDB] transition-colors"
            >
              <span className="h-9 w-9 shrink-0 rounded-full bg-white text-[#C4652A] grid place-items-center" aria-hidden="true">
                <Receipt className="w-4 h-4" />
              </span>
              <span className="min-w-0 flex-1 text-[13px] text-[#2B1A11]">
                <span className="font-medium">{pendingOrders.length} pembayaran menunggu.</span>{' '}
                <span className="text-[#7A6455]">Selesaikan agar fitur paket langsung aktif.</span>
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 text-[12.5px] font-medium text-[#C4652A]">
                Bayar sekarang <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </Link>
          )}

          {/* Angka ringkas */}
          <dl className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[
              {
                label: 'Undangan',
                value: totals.undangan,
                note: `${totals.terbit} terbit · ${totals.undangan - totals.terbit} draf`,
                icon: <FolderKanban className="w-5 h-5" />,
                tone: 'bg-[#FCEBDD] text-[#C4652A]',
              },
              {
                label: 'Tamu',
                value: totals.tamu,
                note: totals.tamu > 0 ? 'Di daftar tamu' : 'Belum ada tamu',
                icon: <Users className="w-5 h-5" />,
                tone: 'bg-[#E6EFF7] text-[#3C6A92]',
              },
              {
                label: 'RSVP masuk',
                value: totals.rsvp,
                note: totals.tamu > 0 ? `${Math.min(100, Math.round((totals.rsvp / totals.tamu) * 100))}% dari tamu` : 'Menunggu tamu',
                icon: <MailCheck className="w-5 h-5" />,
                tone: 'bg-[#E5F1E9] text-[#3F7A53]',
              },
              {
                label: 'Ucapan',
                value: totals.ucapan,
                note: totals.ucapan > 0 ? 'Doa & ucapan tamu' : 'Belum ada ucapan',
                icon: <Heart className="w-5 h-5" />,
                tone: 'bg-[#FBE7EC] text-[#B4466A]',
              },
            ].map((k) => (
              <div
                key={k.label}
                className="rounded-[1.25rem] border border-[#EBE0D3] bg-white p-4 sm:p-5 flex flex-col transition-all hover:-translate-y-0.5 hover:shadow-[0_10px_30px_-18px_rgba(59,36,24,0.45)]"
              >
                <dt className="text-[11px] uppercase tracking-[0.14em] text-[#7A6455]">
                  <span className={`mb-4 flex h-10 w-10 items-center justify-center rounded-2xl ${k.tone}`} aria-hidden="true">
                    {k.icon}
                  </span>
                  {k.label}
                </dt>
                <dd className="font-serif-elegant text-[2rem] leading-none mt-1.5 text-[#2B1A11] [font-variant-numeric:lining-nums_tabular-nums]">
                  {loading ? '–' : k.value}
                </dd>
                <dd className="text-[11.5px] text-[#7A6455] mt-1.5">{loading ? ' ' : k.note}</dd>
              </div>
            ))}
          </dl>

          {/* Persiapan + aksi cepat */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 items-stretch">
            <div className="lg:col-span-2 rounded-[1.25rem] border border-[#EBE0D3] bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="type-section text-[#2B1A11]">Langkah Persiapan</h3>
                  <p className="text-[12px] text-[#7A6455] mt-0.5">
                    {focusInv ? `Untuk undangan ${coupleOf(focusInv)}` : 'Buat undangan untuk memulai'}
                  </p>
                </div>
                <p className="text-[12px] text-[#7A6455] tabular-nums">
                  <span className="text-[18px] font-semibold text-[#2B1A11]">{stepsDone}</span>/{steps.length} selesai
                </p>
              </div>
              <div
                className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#F5EDE3]"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={steps.length}
                aria-valuenow={stepsDone}
                aria-label="Progres persiapan undangan"
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#D9773A] to-[#C4652A] transition-[width] duration-700"
                  style={{ width: `${(stepsDone / steps.length) * 100}%` }}
                />
              </div>
              <ol className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {steps.map((s, i) => (
                  <li key={s.label}>
                    <Link
                      to={s.to}
                      className={`group flex items-center gap-3 rounded-xl border px-3 py-2.5 transition-colors ${
                        s.done
                          ? 'border-[#D7E8DC] bg-[#F4FAF6]'
                          : 'border-[#EBE0D3] bg-[#FFFDF9] hover:border-[#D9773A]/60 hover:bg-[#FFFAF4]'
                      }`}
                    >
                      <span
                        className={`h-7 w-7 shrink-0 rounded-full grid place-items-center text-[11.5px] font-semibold ${
                          s.done ? 'bg-[#3F7A53] text-white' : 'bg-white border border-[#E4D6C7] text-[#7A6455]'
                        }`}
                        aria-hidden="true"
                      >
                        {s.done ? <CheckCircle2 className="w-4 h-4" /> : i + 1}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={`block text-[13px] font-medium ${s.done ? 'text-[#3F7A53]' : 'text-[#2B1A11]'}`}>
                          {s.label}
                          <span className="sr-only">{s.done ? ' (selesai)' : ' (belum)'}</span>
                        </span>
                        <span className="block text-[11.5px] text-[#7A6455] truncate">{s.hint}</span>
                      </span>
                      {!s.done && (
                        <ArrowRight className="w-4 h-4 text-[#C8B6A6] group-hover:text-[#3B2418] transition-colors" aria-hidden="true" />
                      )}
                    </Link>
                  </li>
                ))}
              </ol>
            </div>

            <div className="flex flex-col gap-3">
              {[
                { to: '/app/undangan', judul: 'Undangan saya', isi: 'Ubah template, data acara, tamu, dan RSVP.', icon: <FolderKanban className="w-4 h-4" /> },
                {
                  to: totals.menunggu > 0 ? '/app/transaksi' : '/app/paket',
                  judul: 'Paket & pembayaran',
                  isi: totals.menunggu > 0 ? `${totals.menunggu} pembayaran menunggu.` : 'Lihat paket aktif dan pilihan paket.',
                  icon: <Receipt className="w-4 h-4" />,
                },
                { to: '/template', judul: 'Jelajahi template', isi: 'Lihat desain lain untuk undangan Anda.', icon: <LayoutGrid className="w-4 h-4" /> },
                { to: '/app/bantuan', judul: 'Butuh bantuan?', isi: 'Kirim pertanyaan atau kendala ke tim kami.', icon: <LifeBuoy className="w-4 h-4" /> },
              ].map((a) => (
                <Link
                  key={a.to}
                  to={a.to}
                  className="group flex-1 rounded-[1.25rem] border border-[#EBE0D3] bg-white p-4 flex items-center gap-3 hover:border-[#D9773A]/60 hover:bg-[#FFFAF4] transition-colors"
                >
                  <span className="h-9 w-9 shrink-0 rounded-full bg-[#FCEBDD] text-[#C4652A] grid place-items-center" aria-hidden="true">
                    {a.icon}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px] font-medium text-[#2B1A11]">{a.judul}</span>
                    <span className="block text-[12px] text-[#7A6455]">{a.isi}</span>
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#B2A091] group-hover:text-[#3B2418] group-hover:translate-x-0.5 transition-all" aria-hidden="true" />
                </Link>
              ))}
            </div>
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
      {(view === 'ringkasan' || view === 'undangan') && (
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
                  ? `Paket ${planNameOf(paidOrder.planId)}`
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
          {!loading && !loadError && (
            <div
              className={`rounded-2xl border px-5 py-4 flex items-start gap-3 ${
                accountActive ? 'bg-[#EEF4EF] border-[#CFE0D3]' : 'bg-[#FCF8F3] border-[#EBE0D3]'
              }`}
            >
              <CheckCircle2 className={`w-5 h-5 mt-0.5 shrink-0 ${accountActive ? 'text-[#5E8B6B]' : 'text-[#B8A595]'}`} />
              <div className="text-[13px] leading-relaxed">
                {accountActive ? (
                  <>
                    <p className="font-semibold text-[#2F5A3C]">
                      Paket aktif: {tierName(accountActive.st.tier!)} untuk {coupleOf(accountActive.inv)}
                      {accountActive.st.berlakuSampai
                        ? ` · s.d. ${formatTanggalLengkap(accountActive.st.berlakuSampai.toISOString())}`
                        : ''}
                    </p>
                    <p className="text-[#3F6B4C]">
                      Satu akun hanya bisa memiliki satu paket aktif. Anda masih bisa meningkatkan paket undangan ini ke tingkat
                      yang lebih tinggi; paket untuk undangan lain bisa dibeli setelah masa aktifnya berakhir.
                    </p>
                  </>
                ) : (
                  <>
                    <p className="font-semibold text-[#2B1A11]">Belum ada paket aktif</p>
                    <p className="text-[#7A6455]">Satu akun hanya bisa memiliki satu paket aktif dalam satu waktu.</p>
                  </>
                )}
              </div>
            </div>
          )}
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
                <p className="text-[12px] text-[#7A6455]">
                  Semua template bebas dicoba dan diedit. Pembayaran baru diperlukan saat undangan diterbitkan, sesuai paket
                  minimal template yang dipakai.
                </p>
              </div>
              <ul className="divide-y divide-border-warm">
                {invitations.map((inv) => {
                  const st = planStatusOf(inv);
                  const tpl = templateOf(inv);
                  const editor = `/app/undangan/${inv.id}/editor`;
                  const badge = {
                    belum: { tone: 'gold' as const, text: 'Belum bayar' },
                    nonaktif: { tone: 'neutral' as const, text: 'Paket tidak aktif' },
                    kurang: { tone: 'danger' as const, text: `Perlu naik ke ${tierName(st.required)}` },
                    habis: { tone: 'danger' as const, text: 'Masa aktif habis' },
                    siap: { tone: 'sage' as const, text: inv.status === 'terbit' ? 'Terbit' : 'Siap terbit' },
                  }[st.kondisi];
                  return (
                    <li key={inv.id} className="px-5 py-4 flex flex-col md:flex-row md:items-center gap-3 justify-between">
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                          <p className="text-[13.5px] font-medium text-[#2B1A11] truncate">{coupleOf(inv)}</p>
                          <Badge tone={badge.tone}>{badge.text}</Badge>
                          {inv.status !== 'terbit' && <Badge tone="neutral">Draf</Badge>}
                        </div>
                        <dl className="grid grid-cols-1 sm:grid-cols-3 gap-x-5 gap-y-0.5 text-[12px] text-[#7A6455]">
                          <div className="flex gap-1">
                            <dt>Template:</dt>
                            <dd className="text-[#3B2418] truncate">
                              {tpl?.nama || '—'} <span className="text-[#7A6455]">(min. {tierName(st.required)})</span>
                            </dd>
                          </div>
                          <div className="flex gap-1">
                            <dt>Paket aktif:</dt>
                            <dd className="font-medium text-[#3B2418]">
                              {st.kondisi === 'nonaktif' ? (
                                <span className="font-normal text-[#7A6455]">Tidak aktif ({tierName(st.tier!)})</span>
                              ) : st.tier ? (
                                tierName(st.tier)
                              ) : (
                                'Belum ada'
                              )}
                            </dd>
                          </div>
                          <div className="flex gap-1">
                            <dt>Berlaku:</dt>
                            <dd className="text-[#3B2418]">
                              {st.kondisi === 'nonaktif'
                                ? '—'
                                : st.berlakuSampai
                                ? `${st.kondisi === 'habis' ? 'berakhir' : 's.d.'} ${formatTanggalLengkap(st.berlakuSampai.toISOString())}`
                                : st.tier
                                ? 'Tanpa batas'
                                : '—'}
                            </dd>
                          </div>
                        </dl>
                        {st.kondisi === 'nonaktif' && (
                          <p className="text-[12px] text-[#7A6455]">
                            Tidak bisa diterbitkan: akun Anda sudah memakai paket aktif di undangan lain.
                          </p>
                        )}
                        {st.pending && (
                          <p className="text-[12px] text-[#B4651F]">
                            Pesanan {planNameOf(st.pending.planId)}{' '}
                            {st.pending.konfirmasiPada ? 'menunggu verifikasi admin' : 'belum dibayar'}.
                          </p>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-2 shrink-0">
                        {st.pending ? (
                          <Button type="button" size="sm" onClick={() => navigate(`/app/checkout/${st.pending!.id}`)}>
                            {st.pending.konfirmasiPada ? 'Lihat Pembayaran' : 'Lanjutkan Bayar'}
                          </Button>
                        ) : st.kondisi === 'siap' ? (
                          <>
                            {inv.status !== 'terbit' && (
                              <Button type="button" size="sm" onClick={() => navigate(`${editor}?terbitkan=1`)}>
                                Terbitkan
                              </Button>
                            )}
                            {st.tier !== 'eksklusif' && (
                              <Button type="button" size="sm" variant="outline" onClick={() => setPlanTarget(inv)}>
                                Tingkatkan Paket
                              </Button>
                            )}
                          </>
                        ) : st.kondisi === 'nonaktif' ? null : (
                          <Button type="button" size="sm" onClick={() => setPlanTarget(inv)}>
                            {st.kondisi === 'belum'
                              ? 'Bayar & Terbitkan'
                              : st.kondisi === 'kurang'
                              ? 'Naik Paket'
                              : 'Perpanjang Paket'}
                          </Button>
                        )}
                        <Button type="button" size="sm" variant="ghost" onClick={() => navigate(editor)}>
                          Edit
                        </Button>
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
                const tplCount = templates.filter(
                  (t) => PLAN_TIER_RANK[t.paketMinimal || 'basic'] <= PLAN_TIER_RANK[planTierOf(plan)]
                ).length;
                /** Undangan yang saat ini memakai paket ini (lunas & masa aktif belum habis). */
                const activeFor = invitations.filter((inv) => {
                  const st = planStatusOf(inv);
                  return st.tier === planTierOf(plan) && (st.kondisi === 'siap' || st.kondisi === 'kurang');
                });
                const isActive = activeFor.length > 0;
                return (
                  <button
                    type="button"
                    key={plan.id}
                    onClick={() => setPlanChoice(plan)}
                    aria-label={`Pilih paket ${plan.nama}${isActive ? ' (sedang aktif)' : ''}`}
                    className={`group relative text-left rounded-2xl border bg-white p-5 flex flex-col gap-3 cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-md hover:border-[#D9773A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9773A] ${
                      isActive
                        ? 'border-[#5E8B6B] ring-1 ring-[#5E8B6B]/40'
                        : plan.populer
                        ? 'border-[#D9773A] ring-1 ring-[#D9773A]/30'
                        : 'border-[#EBE0D3]'
                    }`}
                  >
                    {isActive && (
                      <span className="absolute -top-3 left-5 inline-flex items-center gap-1 rounded-full bg-[#5E8B6B] px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Paket Aktif
                      </span>
                    )}
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[15px] font-medium text-[#2B1A11]">{plan.nama}</p>
                        {pres.badge && <Badge tone="rose">{pres.badge}</Badge>}
                      </div>
                      <p className="text-[12px] text-[#7A6455]">{pres.tagline}</p>
                    </div>
                    {isActive && (
                      <p className="rounded-xl bg-[#EEF4EF] px-3 py-2 text-[12px] text-[#3F6B4C]">
                        Aktif untuk <strong className="font-semibold">{activeFor.map(coupleOf).join(', ')}</strong>
                      </p>
                    )}
                    <p className="font-serif-elegant text-[1.5rem] leading-none text-[#2B1A11]">
                      {formatRupiah(plan.harga)}
                      {plan.hargaCoret > plan.harga && (
                        <span className="ml-2 text-[12px] font-sans text-[#B2A091] line-through">{formatRupiah(plan.hargaCoret)}</span>
                      )}
                    </p>
                    <p className="text-[12px] text-[#7A6455]">
                      Bisa menerbitkan <strong className="font-medium text-[#3B2418]">{tplCount}</strong> dari{' '}
                      {templates.length} template
                    </p>
                    <ul className="space-y-1.5 text-[12.5px] text-[#3B2418]">
                      {planCardFeatures(plan).map((f) => (
                        <li key={f.text} className="flex gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#5E8B6B]" />
                          <span>{f.text}</span>
                        </li>
                      ))}
                    </ul>
                    <span
                      className={`mt-auto pt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-[13px] font-semibold transition-colors ${
                        plan.populer
                          ? 'bg-[#3B2418] text-[#FCF6EE] group-hover:bg-[#2B1A11]'
                          : 'border border-[#3B2418] text-[#3B2418] group-hover:bg-[#3B2418] group-hover:text-[#FCF6EE]'
                      }`}
                    >
                      Pilih {plan.nama} <ArrowRight className="w-4 h-4" />
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Alur checkout singkat */}
          {plans.length > 0 && (
            <ol className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-[12px] text-[#7A6455]">
              {[
                'Pilih paket di atas',
                'Pilih undangan yang akan diterbitkan',
                'Bayar via QRIS lalu konfirmasi',
                'Admin verifikasi, undangan siap terbit',
              ].map((t, i) => (
                <li key={t} className="flex items-center gap-2 rounded-xl bg-[#FCF8F3] border border-[#EFE6DC] px-3 py-2">
                  <span className="h-5 w-5 shrink-0 rounded-full bg-[#3B2418] text-[#FCF6EE] grid place-items-center text-[10.5px] font-semibold">
                    {i + 1}
                  </span>
                  {t}
                </li>
              ))}
            </ol>
          )}

        </section>
      )}

      {/* ==================================================================== */}
      {/* SECTION 3: RIWAYAT TRANSAKSI & INVOICE (menu tersendiri)             */}
      {/* ==================================================================== */}
      {view === 'transaksi' && (
        <section className="space-y-4">
          <p className="text-xs sm:text-[13px] text-[#7A6455] leading-relaxed">
            Pesanan dibuat saat Anda memilih paket di menu{' '}
            <Link to="/app/paket" className="font-medium text-[#3B2418] underline underline-offset-2">
              Paket Undangan
            </Link>{' '}
            atau menerbitkan undangan dari editor.
          </p>
          {loading ? (
            <Skeleton className="h-48 w-full" />
          ) : loadError ? (
            <div className="rounded-3xl bg-surface border border-border-warm p-10 text-center space-y-4">
              <p className="text-sm text-danger">{loadError}</p>
              <Button type="button" variant="outline" onClick={loadDashboardData}>
                Coba Lagi
              </Button>
            </div>
          ) : userOrders.length === 0 ? (
            <div className="rounded-2xl bg-ivory border border-border-warm p-8 text-center space-y-3">
              <p className="text-sm text-ink-muted">Belum ada transaksi.</p>
              <Button type="button" size="sm" onClick={() => navigate('/app/paket')}>
                Lihat Paket Undangan
              </Button>
            </div>
          ) : (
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
                          {planNameOf(ord.planId)}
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
          )}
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

      {/* MODAL: PILIH UNDANGAN UNTUK PAKET DARI KARTU */}
      <Modal
        open={Boolean(planChoice)}
        onClose={() => setPlanChoice(null)}
        judul={planChoice ? `Paket ${planChoice.nama} untuk undangan mana?` : 'Pilih undangan'}
        deskripsi={
          planChoice
            ? `${formatRupiah(planChoice.harga)} per undangan. Setelah memilih, Anda diarahkan ke halaman pembayaran.`
            : undefined
        }
        ukuran="md"
      >
        {planChoice &&
          (invitations.length === 0 ? (
            <div className="space-y-4 text-center py-2">
              <p className="text-[13px] text-[#7A6455]">
                Paket dibeli per undangan. Buat undangan dulu (gratis), lalu pilih paket saat siap menerbitkan.
              </p>
              <Button
                type="button"
                leftIcon={<Plus className="w-4 h-4" />}
                onClick={() => {
                  setPlanChoice(null);
                  setCreateModalOpen(true);
                }}
              >
                Buat Undangan Baru
              </Button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {invitations.map((inv) => {
                const st = planStatusOf(inv);
                const rank = PLAN_TIER_RANK[planTierOf(planChoice)];
                const alasan = blockedByActive(inv)
                  ? ACTIVE_LIMIT_TEXT
                  : rank < PLAN_TIER_RANK[st.required]
                    ? `Template ${templateOf(inv)?.nama || 'ini'} butuh paket minimal ${tierName(st.required)}`
                    : st.tier && rank <= PLAN_TIER_RANK[st.tier] && st.kondisi !== 'habis' && st.kondisi !== 'nonaktif'
                    ? `Paket ${tierName(st.tier)} sudah aktif`
                    : st.pending?.konfirmasiPada
                    ? 'Pembayaran sedang diverifikasi admin'
                    : null;
                return (
                  <button
                    key={inv.id}
                    type="button"
                    disabled={Boolean(alasan) || ordering !== null}
                    onClick={() => handleChoosePlan(planChoice.id, inv)}
                    className={`w-full text-left rounded-2xl border p-4 flex items-center justify-between gap-3 transition-colors ${
                      alasan
                        ? 'border-[#EBE0D3] bg-[#FAF6F1] opacity-60 cursor-not-allowed'
                        : 'border-[#EBE0D3] cursor-pointer hover:border-[#D9773A] hover:bg-[#FFFAF4] disabled:opacity-60'
                    }`}
                  >
                    <span className="min-w-0">
                      <span className="block text-[14px] font-medium text-[#2B1A11] truncate">{coupleOf(inv)}</span>
                      <span className="block text-[12px] text-[#7A6455]">
                        {alasan ||
                          (st.pending
                            ? `Menggantikan pesanan ${planNameOf(st.pending.planId)} yang belum dibayar`
                            : `Template ${templateOf(inv)?.nama || '-'} · paket aktif: ${st.tier ? tierName(st.tier) : 'belum ada'}`)}
                      </span>
                    </span>
                    {!alasan && (
                      <span className="shrink-0 text-[13px] font-semibold text-[#3B2418] flex items-center gap-1">
                        {ordering === inv.id ? (
                          'Memproses…'
                        ) : (
                          <>
                            Bayar <ArrowRight className="w-4 h-4" />
                          </>
                        )}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
      </Modal>

      {/* MODAL: PILIH PAKET UNTUK SATU UNDANGAN */}
      <Modal
        open={Boolean(planTarget)}
        onClose={() => setPlanTarget(null)}
        judul="Pilih Paket untuk Menerbitkan"
        deskripsi={planTarget ? `Untuk undangan ${coupleOf(planTarget)}. Total akhir dihitung di halaman pembayaran.` : undefined}
        ukuran="md"
      >
        {planTarget && (() => {
          const st = planStatusOf(planTarget);
          // Paket di bawah kebutuhan template ditolak server; paket aktif yang masih
          // berlaku tidak perlu dibeli ulang (kecuali masa aktifnya habis → perpanjang).
          const minRank = Math.max(
            PLAN_TIER_RANK[st.required],
            st.tier ? PLAN_TIER_RANK[st.tier] + (st.kondisi === 'habis' ? 0 : 1) : 0
          );
          const blocked = blockedByActive(planTarget);
          const rekomendasi = blocked ? undefined : plans.find((p) => PLAN_TIER_RANK[planTierOf(p)] >= minRank)?.id;
          return (
            <div className="space-y-3">
              {blocked && accountActive && (
                <p className="rounded-2xl bg-[#FDF1EC] border border-[#F0CDBE] px-4 py-3 text-[12.5px] text-[#8A3B1E]">
                  Satu akun hanya bisa memiliki satu paket aktif. Paket{' '}
                  <strong className="font-semibold">{tierName(accountActive.st.tier!)}</strong> masih aktif untuk undangan{' '}
                  <strong className="font-semibold">{coupleOf(accountActive.inv)}</strong>
                  {accountActive.st.berlakuSampai
                    ? ` sampai ${formatTanggalLengkap(accountActive.st.berlakuSampai.toISOString())}`
                    : ''}
                  .
                </p>
              )}
              <p className="rounded-2xl bg-[#FCF8F3] border border-[#EBE0D3] px-4 py-3 text-[12.5px] text-[#3B2418]">
                Template <strong className="font-medium">{templateOf(planTarget)?.nama || 'undangan ini'}</strong> butuh paket
                minimal <strong className="font-medium">{tierName(st.required)}</strong>. Setelah lunas, undangan bisa langsung
                diterbitkan.
              </p>
              <div className="space-y-2.5">
                {plans.map((p) => {
                  const rank = PLAN_TIER_RANK[planTierOf(p)];
                  const eligible = !blocked && rank >= minRank;
                  const alasan = blocked
                    ? 'Tidak tersedia selama paket lain masih aktif'
                    : rank < PLAN_TIER_RANK[st.required]
                      ? `Tidak mencakup template ini`
                      : st.tier && rank <= PLAN_TIER_RANK[st.tier] && st.kondisi !== 'habis' && st.kondisi !== 'nonaktif'
                      ? 'Sudah aktif'
                      : null;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      disabled={!eligible || ordering !== null}
                      onClick={() => handleChoosePlan(p.id)}
                      className={`w-full text-left rounded-2xl border p-4 flex items-center justify-between gap-3 transition-colors ${
                        eligible
                          ? `cursor-pointer hover:border-[#D9773A] hover:bg-[#FFFAF4] disabled:opacity-60 ${
                              p.id === rekomendasi ? 'border-[#D9773A] ring-1 ring-[#D9773A]/30' : 'border-[#EBE0D3]'
                            }`
                          : 'border-[#EBE0D3] bg-[#FAF6F1] opacity-60 cursor-not-allowed'
                      }`}
                    >
                      <span>
                        <span className="flex items-center gap-2 text-[14px] font-medium text-[#2B1A11]">
                          {p.nama}
                          {eligible && p.id === rekomendasi && <Badge tone="rose">Disarankan</Badge>}
                        </span>
                        <span className="block text-[12px] text-[#7A6455]">
                          {alasan || `Masa aktif ${p.batas.masaAktif.toLowerCase()} · ${typeof p.batas.tamu === 'number' ? `hingga ${p.batas.tamu} tamu` : 'tamu tanpa batas'}`}
                        </span>
                      </span>
                      <span className="text-[14px] font-medium text-[#3B2418] tabular-nums">
                        {ordering === p.id ? 'Memproses…' : formatRupiah(p.harga)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })()}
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
