import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  LayoutGrid,
  CreditCard,
  Users,
  ShieldAlert,
  Menu,
  Plus,
  Upload,
  CheckCircle2,
  XCircle,
  Search,
  Eye,
  EyeOff,
  Ban,
  Sparkles,
  LogOut,
  ArrowUpRight,
  FileCode,
  Tag,
  AlertTriangle,
} from 'lucide-react';
import {
  Badge,
  Button,
  Drawer,
  Input,
  Modal,
  Select,
  useToast,
} from '../components/ui';
import {
  dataLayer,
  ModerationReport,
  PromoCodeRecord,
} from '../lib/dataLayer';
import {
  Invitation,
  Order,
  Plan,
  PlanTier,
  Template,
  TemplateCategory,
  User,
  Wish,
} from '../types';
import { formatRupiah, formatTanggalSingkat } from '../lib/date';

type AdminTab = 'statistik' | 'template' | 'paket' | 'direktori' | 'moderasi';
type DirectorySubTab = 'pengguna' | 'undangan' | 'transaksi';

const ALL_COVER_VARIANTS: { id: string; label: string }[] = [
  { id: 'classic', label: 'Classic 2D' },
  { id: 'parallax3d', label: 'Parallax 3D (CSS)' },
  { id: 'gate3d', label: 'Gerbang 3D (CSS)' },
  { id: 'envelope3d', label: 'Amplop 3D (WebGL)' },
];

export const AdminPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<AdminTab>('statistik');
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  // State data dari dataLayer
  const [templates, setTemplates] = useState<Template[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [promos, setPromos] = useState<PromoCodeRecord[]>([]);
  const [reports, setReports] = useState<ModerationReport[]>([]);
  const [allWishes, setAllWishes] = useState<(Wish & { invitationSlug?: string })[]>([]);

  const loadAllAdminData = async () => {
    const [tpls, plns, usrs, invs, ords, prms, rpts] = await Promise.all([
      dataLayer.getTemplates(),
      dataLayer.getPlans(),
      dataLayer.listUsers(),
      dataLayer.adminListInvitations(),
      dataLayer.adminListOrders(),
      dataLayer.listPromoCodes(),
      dataLayer.listModerationReports(),
    ]);
    setTemplates(tpls);
    setPlans(plns);
    setUsers(usrs);
    setInvitations(invs);
    setOrders(ords);
    setPromos(prms);
    setReports(rpts);

    // Load wishes across invitations for moderation
    const wishesList: (Wish & { invitationSlug?: string })[] = [];
    for (const inv of invs) {
      const wList = await dataLayer.listWishes(inv.id, true);
      wList.forEach((w) => wishesList.push({ ...w, invitationSlug: inv.slug }));
    }
    setAllWishes(wishesList);
  };

  useEffect(() => {
    loadAllAdminData();
  }, []);

  // --- 1. STATISTIK PLATFORM ---
  const stats = useMemo(() => {
    const totalUsers = users.length;
    const publishedInvitations = invitations.filter((i) => i.status === 'terbit').length;
    const paidOrders = orders.filter((o) => o.status === 'lunas');
    const totalRevenue = paidOrders.reduce((acc, o) => acc + o.jumlah, 0);

    // Hitung frekuensi pemakaian template
    const usageCount: Record<string, number> = {};
    invitations.forEach((inv) => {
      usageCount[inv.templateId] = (usageCount[inv.templateId] || 0) + 1;
    });

    const sortedTemplates = [...templates].sort(
      (a, b) => (usageCount[b.id] || b.populer) - (usageCount[a.id] || a.populer)
    );
    const topTemplate = sortedTemplates[0];

    return {
      totalUsers,
      publishedInvitations,
      totalRevenue,
      paidOrdersCount: paidOrders.length,
      topTemplate,
      usageCount,
    };
  }, [users, invitations, orders, templates]);

  // --- 2. TEMPLATE FORM & SIMULASI UNGGAH PAKET TEMA ---
  const [templateModalOpen, setTemplateModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
  const [tplNama, setTplNama] = useState('');
  const [tplSlug, setTplSlug] = useState('');
  const [tplKategori, setTplKategori] = useState<TemplateCategory>('Minimalis');
  const [tplPaket, setTplPaket] = useState<PlanTier>('basic');
  const [tplAktif, setTplAktif] = useState(true);
  const [tplThumbnail, setTplThumbnail] = useState('https://picsum.photos/seed/tema-baru/800/1000');
  const [tplSchemaVersion, setTplSchemaVersion] = useState(1);
  const [tplPunya3D, setTplPunya3D] = useState(false);
  const [tplVarianSampul, setTplVarianSampul] = useState<string[]>(['classic']);

  // State simulasi unggah paket tema
  const [uploadedFileNames, setUploadedFileNames] = useState<string[]>([]);
  const [isDraggingPackage, setIsDraggingPackage] = useState(false);

  const openAddTemplateModal = () => {
    setEditingTemplate(null);
    setTplNama('');
    setTplSlug('');
    setTplKategori('Minimalis');
    setTplPaket('basic');
    setTplAktif(true);
    setTplThumbnail('https://picsum.photos/seed/tema-baru/800/1000');
    setTplSchemaVersion(1);
    setTplPunya3D(false);
    setTplVarianSampul(['classic']);
    setTemplateModalOpen(true);
  };

  const openEditTemplateModal = (tpl: Template) => {
    setEditingTemplate(tpl);
    setTplNama(tpl.nama);
    setTplSlug(tpl.slug);
    setTplKategori(tpl.kategori);
    setTplPaket(tpl.paketMinimal);
    setTplAktif(tpl.aktif);
    setTplThumbnail(tpl.thumbnail);
    setTplSchemaVersion(tpl.schemaVersion);
    setTplPunya3D(tpl.punya3D);
    setTplVarianSampul(tpl.varianSampul.length > 0 ? tpl.varianSampul : ['classic']);
    setTemplateModalOpen(true);
  };

  const handleToggleCoverVariant = (variantId: string) => {
    setTplVarianSampul((prev) => {
      if (prev.includes(variantId)) {
        const next = prev.filter((v) => v !== variantId);
        return next.length === 0 ? ['classic'] : next;
      }
      return [...prev, variantId];
    });
  };

  const handleSaveTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tplNama.trim()) {
      showToast({ judul: 'Nama template wajib diisi.', tipe: 'error' });
      return;
    }
    const cleanSlug =
      tplSlug.trim() ||
      tplNama
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

    const payload: Template = {
      id: editingTemplate?.id || `tpl-${Date.now()}`,
      slug: cleanSlug,
      nama: tplNama.trim(),
      kategori: tplKategori,
      paketMinimal: tplPaket,
      punya3D: tplPunya3D,
      varianSampul: tplVarianSampul,
      warnaDominan: editingTemplate?.warnaDominan || ['#FAF7F2', '#1C1917', '#B45309'],
      thumbnail: tplThumbnail.trim() || 'https://picsum.photos/seed/tema-baru/800/1000',
      deskripsi:
        editingTemplate?.deskripsi ||
        `Tema undangan kategori ${tplKategori} dengan dukungan sampul ${tplVarianSampul.join(', ')}.`,
      fitur: editingTemplate?.fitur || [
        'Tipografi kurasi',
        'Animasi halus',
        'Responsif di semua layar',
      ],
      schemaVersion: Number(tplSchemaVersion) || 1,
      aktif: tplAktif,
      populer: editingTemplate?.populer || 85,
      dibuatPada: editingTemplate?.dibuatPada || new Date().toISOString().slice(0, 10),
      themeSlug: editingTemplate?.themeSlug || 'minimal-ivory',
    };

    await dataLayer.saveTemplate(payload);
    await loadAllAdminData();
    setTemplateModalOpen(false);
    showToast({
      judul: editingTemplate
        ? 'Template berhasil diperbarui.'
        : 'Template baru berhasil ditambahkan.',
      tipe: 'success',
    });
  };

  const handlePackageFilesSelected = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const names = Array.from(files).map((f) => f.name.trim());
    setUploadedFileNames(names);
  };

  const packageValidation = useMemo(() => {
    if (uploadedFileNames.length === 0) return null;
    const lowerNames = uploadedFileNames.map((n) => n.toLowerCase());
    const hasThemeTs = lowerNames.some((n) => n === 'theme.ts' || n.endsWith('/theme.ts'));
    const hasAssetsTs = lowerNames.some((n) => n === 'assets.ts' || n.endsWith('/assets.ts'));
    return {
      valid: hasThemeTs && hasAssetsTs,
      hasThemeTs,
      hasAssetsTs,
    };
  }, [uploadedFileNames]);

  // --- 3. PAKET & HARGA + KODE PROMO ---
  const [editingPlan, setEditingPlan] = useState<Plan | null>(null);
  const [planHarga, setPlanHarga] = useState(0);
  const [planHargaCoret, setPlanHargaCoret] = useState(0);
  const [planDeskripsi, setPlanDeskripsi] = useState('');
  const [planMaksFoto, setPlanMaksFoto] = useState(10);
  const [planMasaAktif, setPlanMasaAktif] = useState('6 Bulan');

  const [newPromoKode, setNewPromoKode] = useState('');
  const [newPromoPersen, setNewPromoPersen] = useState(15);
  const [newPromoKet, setNewPromoKet] = useState('');

  const openEditPlan = (plan: Plan) => {
    setEditingPlan(plan);
    setPlanHarga(plan.harga);
    setPlanHargaCoret(plan.hargaCoret);
    setPlanDeskripsi(plan.deskripsi || '');
    setPlanMaksFoto(plan.batas.foto);
    setPlanMasaAktif(plan.batas.masaAktif);
  };

  const handleSavePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPlan) return;
    const updated: Plan = {
      ...editingPlan,
      harga: Number(planHarga) || 0,
      hargaCoret: Number(planHargaCoret) || 0,
      deskripsi: planDeskripsi.trim(),
      batas: {
        ...editingPlan.batas,
        foto: Number(planMaksFoto) || 4,
        masaAktif: planMasaAktif.trim() || '6 Bulan',
      },
    };
    await dataLayer.savePlan(updated);
    await loadAllAdminData();
    setEditingPlan(null);
    showToast({ judul: `Paket ${updated.nama} berhasil diperbarui.`, tipe: 'success' });
  };

  /** Verifikasi pembayaran manual: lunas (pengguna bisa menerbitkan) atau tolak. */
  const handleVerifyOrder = async (ord: Order, terima: boolean) => {
    try {
      const updated = await dataLayer.verifyOrder(ord.id, terima);
      setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
      showToast({ judul: terima ? `Pesanan ${ord.id} ditandai lunas` : `Pesanan ${ord.id} ditolak`, tipe: 'success' });
    } catch (err) {
      showToast({ judul: err instanceof Error ? err.message : 'Gagal memverifikasi', tipe: 'error' });
    }
  };

  const handleCreatePromo = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = newPromoKode.trim().toUpperCase().replace(/\s+/g, '');
    if (!cleanCode) {
      showToast({ judul: 'Masukkan kode promo terlebih dahulu.', tipe: 'error' });
      return;
    }
    const promo: PromoCodeRecord = {
      kode: cleanCode,
      diskonPersen: Math.min(90, Math.max(1, Number(newPromoPersen) || 10)),
      aktif: true,
      deskripsi: newPromoKet.trim() || `Potongan ${newPromoPersen}%`,
    };
    await dataLayer.savePromoCode(promo);
    await loadAllAdminData();
    setNewPromoKode('');
    setNewPromoKet('');
    showToast({ judul: `Kode promo ${cleanCode} berhasil ditambahkan.`, tipe: 'success' });
  };

  const handleTogglePromo = async (promo: PromoCodeRecord) => {
    await dataLayer.savePromoCode({ ...promo, aktif: !promo.aktif });
    await loadAllAdminData();
    showToast({
      judul: `Kode promo ${promo.kode} ${!promo.aktif ? 'diaktifkan' : 'dinonaktifkan'}.`,
      tipe: 'info',
    });
  };

  // --- 4. DIREKTORI PENGGUNA, UNDANGAN, TRANSAKSI ---
  const [dirSubTab, setDirSubTab] = useState<DirectorySubTab>('pengguna');
  const [dirSearch, setDirSearch] = useState('');
  const [dirFilterStatus, setDirFilterStatus] = useState('semua');

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const q = dirSearch.toLowerCase();
      const matchQuery =
        !q || u.nama.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
      const matchStatus =
        dirFilterStatus === 'semua' || u.status === dirFilterStatus || u.peran === dirFilterStatus;
      return matchQuery && matchStatus;
    });
  }, [users, dirSearch, dirFilterStatus]);

  const filteredInvitations = useMemo(() => {
    return invitations.filter((inv) => {
      const q = dirSearch.toLowerCase();
      const matchQuery =
        !q ||
        inv.slug.toLowerCase().includes(q) ||
        inv.config.mempelai.wanita.namaPanggilan.toLowerCase().includes(q) ||
        inv.config.mempelai.pria.namaPanggilan.toLowerCase().includes(q);
      const matchStatus = dirFilterStatus === 'semua' || inv.status === dirFilterStatus;
      return matchQuery && matchStatus;
    });
  }, [invitations, dirSearch, dirFilterStatus]);

  const filteredOrders = useMemo(() => {
    return orders.filter((ord) => {
      const q = dirSearch.toLowerCase();
      const matchQuery =
        !q || ord.id.toLowerCase().includes(q) || ord.planId.toLowerCase().includes(q);
      const matchStatus = dirFilterStatus === 'semua' || ord.status === dirFilterStatus;
      return matchQuery && matchStatus;
    });
  }, [orders, dirSearch, dirFilterStatus]);

  // --- 5. MODERASI & MODAL KONFIRMASI TAKEDOWN ---
  const [modFilter, setModFilter] = useState<'semua' | 'menunggu' | 'ditindak' | 'diabaikan'>('semua');
  const [takedownTarget, setTakedownTarget] = useState<{
    invitationId: string;
    invitationTitle: string;
    reportId?: string;
  } | null>(null);
  const [takedownReason, setTakedownReason] = useState('');

  const filteredReports = useMemo(() => {
    return reports.filter((r) => modFilter === 'semua' || r.status === modFilter);
  }, [reports, modFilter]);

  const handleConfirmTakedown = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!takedownTarget) return;
    if (!takedownReason.trim()) {
      showToast({ judul: 'Mohon isi catatan alasan takedown untuk log audit.', tipe: 'error' });
      return;
    }

    await dataLayer.takedownInvitation(
      takedownTarget.invitationId,
      takedownReason.trim(),
      takedownTarget.reportId
    );

    await loadAllAdminData();
    setTakedownTarget(null);
    setTakedownReason('');
    showToast({
      judul: 'Undangan telah diturunkan (status diubah menjadi kedaluwarsa).',
      tipe: 'info',
    });
  };

  const handleHideReportedWish = async (report: ModerationReport) => {
    if (report.tipe !== 'ucapan') return;
    await dataLayer.hideWish(report.targetId, false);
    await dataLayer.resolveModerationReport(
      report.id,
      'ditindak',
      'Ucapan disembunyikan oleh moderator.'
    );
    await loadAllAdminData();
    showToast({ judul: 'Ucapan disembunyikan dan laporan ditandai selesai.', tipe: 'success' });
  };

  const handleIgnoreReport = async (report: ModerationReport) => {
    await dataLayer.resolveModerationReport(
      report.id,
      'diabaikan',
      'Laporan ditinjau dan tidak ditemukan pelanggaran.'
    );
    await loadAllAdminData();
    showToast({ judul: 'Laporan ditandai diabaikan.', tipe: 'info' });
  };

  const handleLogout = async () => {
    await dataLayer.logout();
    showToast({ judul: 'Anda telah keluar dari sesi Admin.', tipe: 'info' });
    navigate('/');
  };

  const navItems: { id: AdminTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'statistik', label: 'Statistik Platform', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'template', label: 'Template & Paket Tema', icon: <LayoutGrid className="w-4 h-4" /> },
    { id: 'paket', label: 'Paket & Kode Promo', icon: <CreditCard className="w-4 h-4" /> },
    { id: 'direktori', label: 'Pengguna & Transaksi', icon: <Users className="w-4 h-4" /> },
    {
      id: 'moderasi',
      label: 'Moderasi Konten',
      icon: <ShieldAlert className="w-4 h-4" />,
      badge: reports.filter((r) => r.status === 'menunggu').length,
    },
  ];

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full justify-between">
      <div className="space-y-6">
        <div className="flex items-center justify-between px-3">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-800 text-amber-50 flex items-center justify-center font-display font-bold text-lg">
              U
            </div>
            <div>
              <span className="font-display font-bold text-lg text-stone-900 block leading-none">
                Undangin
              </span>
              <span className="text-[11px] font-medium text-amber-800">Panel Admin</span>
            </div>
          </Link>
        </div>

        <nav aria-label="Menu Admin" className="space-y-1">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileDrawerOpen(false);
                }}
                className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-medium flex items-center justify-between transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-amber-800 text-white shadow-xs'
                    : 'text-stone-700 hover:bg-stone-100'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  {item.icon}
                  <span>{item.label}</span>
                </span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    className={`px-2 py-0.5 text-xs rounded-full font-semibold ${
                      isActive ? 'bg-white text-amber-900' : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="pt-6 border-t border-stone-200/80 space-y-2">
        <Link
          to="/app"
          className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-xs font-medium text-stone-700 hover:bg-stone-100 flex items-center justify-between"
        >
          <span>Lihat Dasbor Pasangan</span>
          <ArrowUpRight className="w-4 h-4 text-stone-500" />
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-xs font-medium text-rose-700 hover:bg-rose-50 flex items-center gap-2 cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Keluar Sesi Admin</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-stone-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col border-r border-stone-200/80 bg-white p-5 sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      <Drawer
        open={mobileDrawerOpen}
        onClose={() => setMobileDrawerOpen(false)}
        title="Navigasi Admin"
      >
        {renderSidebarContent()}
      </Drawer>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Header */}
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-stone-200/80 px-4 sm:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Buka menu navigasi admin"
              className="lg:hidden min-h-[44px] min-w-[44px] rounded-xl border border-stone-200 flex items-center justify-center text-stone-700 hover:bg-stone-100 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="font-display text-lg sm:text-xl font-bold text-stone-900">
                {navItems.find((n) => n.id === activeTab)?.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Badge tone="gold">Mode Administrator</Badge>
          </div>
        </header>

        <main className="p-4 sm:p-8 max-w-6xl w-full mx-auto space-y-8">
          {/* TAB 1: STATISTIK PLATFORM */}
          {activeTab === 'statistik' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl border border-stone-200/80 p-5 space-y-1">
                  <p className="text-xs font-medium text-stone-600">Total Pendaftar</p>
                  <p className="font-display text-3xl font-bold text-stone-900 tabular-nums">
                    {stats.totalUsers}
                  </p>
                  <p className="text-xs text-emerald-700 font-medium">
                    {users.filter((u) => u.status === 'aktif').length} akun aktif
                  </p>
                </div>

                <div className="bg-white rounded-2xl border border-stone-200/80 p-5 space-y-1">
                  <p className="text-xs font-medium text-stone-600">Undangan Terbit</p>
                  <p className="font-display text-3xl font-bold text-stone-900 tabular-nums">
                    {stats.publishedInvitations}
                  </p>
                  <p className="text-xs text-stone-600">
                    Dari total {invitations.length} undangan dibuat
                  </p>
                </div>

                <div className="bg-white rounded-2xl border border-stone-200/80 p-5 space-y-1">
                  <p className="text-xs font-medium text-stone-600">Total Pendapatan (Lunas)</p>
                  <p className="font-display text-2xl sm:text-3xl font-bold text-amber-800 tabular-nums">
                    {formatRupiah(stats.totalRevenue)}
                  </p>
                  <p className="text-xs text-stone-600">
                    {stats.paidOrdersCount} transaksi selesai
                  </p>
                </div>

                <div className="bg-white rounded-2xl border border-stone-200/80 p-5 space-y-1">
                  <p className="text-xs font-medium text-stone-600">Template Terpopuler</p>
                  <p className="font-display text-xl font-bold text-stone-900 truncate">
                    {stats.topTemplate?.nama || '-'}
                  </p>
                  <p className="text-xs text-amber-800 font-medium">
                    Kategori {stats.topTemplate?.kategori} • Skor {stats.topTemplate?.populer}
                  </p>
                </div>
              </div>

              {/* Grafik Performa Template */}
              <div className="bg-white rounded-2xl border border-stone-200/80 p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display text-lg font-bold text-stone-900">
                      Tingkat Popularitas & Penggunaan Template
                    </h2>
                    <p className="text-xs text-stone-600">
                      Perbandingan skor popularitas dan jumlah undangan aktif per tema
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setActiveTab('template')}
                  >
                    Kelola Template
                  </Button>
                </div>

                <div className="space-y-4">
                  {templates.slice(0, 8).map((tpl) => {
                    const count = stats.usageCount[tpl.id] || 0;
                    const pct = Math.min(100, Math.max(15, tpl.populer));
                    return (
                      <div key={tpl.id} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-stone-800 flex items-center gap-2">
                            {tpl.nama}
                            <Badge tone="neutral">{tpl.kategori}</Badge>
                            {tpl.punya3D && <Badge tone="gold">3D</Badge>}
                          </span>
                          <span className="text-stone-600 tabular-nums">
                            {count} undangan • Skor {tpl.populer}/100
                          </span>
                        </div>
                        <div className="w-full h-2.5 bg-stone-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-amber-700 rounded-full transition-all duration-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: MANAJEMEN TEMPLATE & SIMULASI UNGGAH PAKET TEMA */}
          {activeTab === 'template' && (
            <div className="space-y-8">
              <div className="bg-white rounded-2xl border border-stone-200/80 p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-bold text-stone-900">
                      Daftar Template Undangan ({templates.length})
                    </h2>
                    <p className="text-xs text-stone-600">
                      Atur metadata template, paket minimal, versi schema, dan varian sampul yang
                      didukung.
                    </p>
                  </div>
                  <Button variant="primary" size="sm" onClick={openAddTemplateModal}>
                    <Plus className="w-4 h-4" />
                    Tambah Template
                  </Button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-stone-200 text-xs text-stone-600 uppercase">
                        <th className="py-3 px-3">Template</th>
                        <th className="py-3 px-3">Kategori</th>
                        <th className="py-3 px-3">Paket Min.</th>
                        <th className="py-3 px-3">Sampul & 3D</th>
                        <th className="py-3 px-3">Schema</th>
                        <th className="py-3 px-3">Status</th>
                        <th className="py-3 px-3 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-200/70">
                      {templates.map((tpl) => (
                        <tr key={tpl.id} className="hover:bg-stone-50/80">
                          <td className="py-3.5 px-3">
                            <div className="flex items-center gap-3">
                              <img
                                src={tpl.thumbnail}
                                alt={tpl.nama}
                                loading="lazy"
                                className="w-10 h-12 rounded-lg object-cover border border-stone-200 shrink-0"
                              />
                              <div>
                                <p className="font-semibold text-stone-900">{tpl.nama}</p>
                                <p className="text-xs text-stone-500 font-mono">{tpl.slug}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-3">
                            <Badge tone="neutral">{tpl.kategori}</Badge>
                          </td>
                          <td className="py-3.5 px-3">
                            <Badge
                              tone={
                                tpl.paketMinimal === 'eksklusif'
                                  ? 'gold'
                                  : tpl.paketMinimal === 'premium'
                                  ? 'sage'
                                  : 'neutral'
                              }
                            >
                              {tpl.paketMinimal.toUpperCase()}
                            </Badge>
                          </td>
                          <td className="py-3.5 px-3">
                            <div className="flex flex-wrap gap-1">
                              {tpl.punya3D && <Badge tone="gold">3D</Badge>}
                              {tpl.varianSampul.map((v: string) => (
                                <span
                                  key={v}
                                  className="px-2 py-0.5 rounded-md bg-stone-100 text-stone-700 text-[11px] font-mono"
                                >
                                  {v}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="py-3.5 px-3 font-mono text-xs text-stone-700">
                            v{tpl.schemaVersion}
                          </td>
                          <td className="py-3.5 px-3">
                            <Badge tone={tpl.aktif ? 'sage' : 'danger'}>
                              {tpl.aktif ? 'Aktif' : 'Nonaktif'}
                            </Badge>
                          </td>
                          <td className="py-3.5 px-3 text-right">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openEditTemplateModal(tpl)}
                            >
                              Edit
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Simulasi Unggah Paket Tema */}
              <div className="bg-white rounded-2xl border border-stone-200/80 p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display text-lg font-bold text-stone-900 flex items-center gap-2">
                      <FileCode className="w-5 h-5 text-amber-800" />
                      Validator & Simulasi Unggah Paket Tema
                    </h2>
                    <p className="text-xs text-stone-600">
                      Tarik dan lepas berkas folder tema ke zona di bawah untuk memvalidasi
                      keberadaan berkas wajib <code className="font-mono">theme.ts</code> dan{' '}
                      <code className="font-mono">assets.ts</code>.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setUploadedFileNames(['theme.ts', 'assets.ts', 'preview.webp'])
                      }
                    >
                      Simulasi Paket Valid
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setUploadedFileNames(['theme.ts', 'README.md'])}
                    >
                      Simulasi Kurang assets.ts
                    </Button>
                  </div>
                </div>

                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDraggingPackage(true);
                  }}
                  onDragLeave={() => setIsDraggingPackage(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDraggingPackage(false);
                    handlePackageFilesSelected(e.dataTransfer.files);
                  }}
                  className={`border-2 border-dashed rounded-2xl p-8 text-center transition-colors ${
                    isDraggingPackage
                      ? 'border-amber-700 bg-amber-50/50'
                      : 'border-stone-300 bg-stone-50/60'
                  }`}
                >
                  <Upload className="w-8 h-8 text-amber-800 mx-auto mb-3" />
                  <p className="text-sm font-semibold text-stone-900">
                    Jatuhkan berkas paket tema di sini, atau pilih berkas dari komputer Anda
                  </p>
                  <p className="text-xs text-stone-600 mt-1 mb-4">
                    Wajib menyertakan <code className="font-mono font-semibold">theme.ts</code>{' '}
                    (token desain) dan <code className="font-mono font-semibold">assets.ts</code>{' '}
                    (ornamen SVG inline).
                  </p>
                  <label className="inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-xl bg-white border border-stone-300 text-xs font-semibold text-stone-800 hover:bg-stone-100 cursor-pointer">
                    <span>Pilih Berkas Paket Tema</span>
                    <input
                      type="file"
                      multiple
                      onChange={(e) => handlePackageFilesSelected(e.target.files)}
                      className="sr-only"
                    />
                  </label>
                </div>

                {packageValidation && (
                  <div
                    role="status"
                    className={`rounded-2xl border p-4 space-y-3 ${
                      packageValidation.valid
                        ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
                        : 'bg-rose-50/80 border-rose-200 text-rose-950'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 font-semibold text-sm">
                        {packageValidation.valid ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-700" />
                        ) : (
                          <XCircle className="w-5 h-5 text-rose-700" />
                        )}
                        <span>
                          {packageValidation.valid
                            ? 'Paket tema valid dan siap didaftarkan ke katalog!'
                            : 'Paket tema belum memenuhi syarat struktur berkas.'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setUploadedFileNames([])}
                        className="text-xs underline cursor-pointer"
                      >
                        Bersihkan
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      <div className="flex items-center gap-2 bg-white/80 rounded-xl p-2.5 border border-black/5">
                        {packageValidation.hasThemeTs ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                        ) : (
                          <XCircle className="w-4 h-4 text-rose-700 shrink-0" />
                        )}
                        <span>
                          Berkas <code className="font-mono font-semibold">theme.ts</code>:{' '}
                          {packageValidation.hasThemeTs ? 'Ditemukan' : 'Tidak ditemukan'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 bg-white/80 rounded-xl p-2.5 border border-black/5">
                        {packageValidation.hasAssetsTs ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                        ) : (
                          <XCircle className="w-4 h-4 text-rose-700 shrink-0" />
                        )}
                        <span>
                          Berkas <code className="font-mono font-semibold">assets.ts</code>:{' '}
                          {packageValidation.hasAssetsTs ? 'Ditemukan' : 'Tidak ditemukan'}
                        </span>
                      </div>
                    </div>

                    <p className="text-xs opacity-80">
                      Berkas terdeteksi ({uploadedFileNames.length}):{' '}
                      <span className="font-mono">{uploadedFileNames.join(', ')}</span>
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: PAKET & HARGA + KODE PROMO */}
          {activeTab === 'paket' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {plans.map((plan) => (
                  <div
                    key={plan.id}
                    className="bg-white rounded-2xl border border-stone-200/80 p-6 flex flex-col justify-between space-y-5"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="font-display text-xl font-bold text-stone-900">{plan.nama}</h3>
                        {plan.populer && <Badge tone="gold">Rekomendasi</Badge>}
                      </div>
                      <div>
                        {plan.hargaCoret > plan.harga && (
                          <p className="text-xs text-stone-500 line-through tabular-nums">
                            {formatRupiah(plan.hargaCoret)}
                          </p>
                        )}
                        <p className="font-display text-2xl font-bold text-amber-800 tabular-nums">
                          {formatRupiah(plan.harga)}
                        </p>
                      </div>
                      <p className="text-xs text-stone-600">{plan.deskripsi}</p>
                      <div className="pt-2 border-t border-stone-100 text-xs text-stone-700 space-y-1">
                        <p>• Maks. Foto Galeri: {plan.batas.foto} foto</p>
                        <p>• Maks. Tamu Terdaftar: {plan.batas.tamu}</p>
                        <p>• Masa Aktif: {plan.batas.masaAktif}</p>
                      </div>
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEditPlan(plan)}
                      className="w-full"
                    >
                      Edit Paket {plan.nama}
                    </Button>
                  </div>
                ))}
              </div>

              {/* Kelola Kode Promo */}
              <div className="bg-white rounded-2xl border border-stone-200/80 p-6 space-y-6">
                <div>
                  <h2 className="font-display text-lg font-bold text-stone-900 flex items-center gap-2">
                    <Tag className="w-5 h-5 text-amber-800" />
                    Manajemen Kode Promo Checkout
                  </h2>
                  <p className="text-xs text-stone-600">
                    Buat kode promo baru atau nonaktifkan kode promo yang sudah berakhir.
                  </p>
                </div>

                <form
                  onSubmit={handleCreatePromo}
                  className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end bg-stone-50 p-4 rounded-2xl border border-stone-200/70"
                >
                  <Input
                    label="Kode Promo"
                    placeholder="Mis. BERKAH25"
                    value={newPromoKode}
                    onChange={(e) => setNewPromoKode(e.target.value.toUpperCase())}
                  />
                  <Input
                    label="Potongan (%)"
                    type="number"
                    min={1}
                    max={90}
                    value={String(newPromoPersen)}
                    onChange={(e) => setNewPromoPersen(Number(e.target.value))}
                  />
                  <Input
                    label="Keterangan"
                    placeholder="Diskon spesial akhir pekan"
                    value={newPromoKet}
                    onChange={(e) => setNewPromoKet(e.target.value)}
                  />
                  <Button type="submit" variant="primary">
                    <Plus className="w-4 h-4" />
                    Buat Kode Promo
                  </Button>
                </form>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-stone-200 text-xs text-stone-600 uppercase">
                        <th className="py-3 px-3">Kode</th>
                        <th className="py-3 px-3">Potongan</th>
                        <th className="py-3 px-3">Keterangan</th>
                        <th className="py-3 px-3">Status</th>
                        <th className="py-3 px-3 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-200/70">
                      {promos.map((p) => (
                        <tr key={p.kode}>
                          <td className="py-3 px-3 font-mono font-bold text-stone-900">
                            {p.kode}
                          </td>
                          <td className="py-3 px-3 font-semibold text-amber-800 tabular-nums">
                            {p.diskonPersen}%
                          </td>
                          <td className="py-3 px-3 text-stone-600 text-xs">{p.deskripsi}</td>
                          <td className="py-3 px-3">
                            <Badge tone={p.aktif ? 'sage' : 'neutral'}>
                              {p.aktif ? 'Aktif' : 'Nonaktif'}
                            </Badge>
                          </td>
                          <td className="py-3 px-3 text-right">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleTogglePromo(p)}
                            >
                              {p.aktif ? 'Nonaktifkan' : 'Aktifkan'}
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: DIREKTORI PENGGUNA, UNDANGAN, TRANSAKSI */}
          {activeTab === 'direktori' && (
            <div className="bg-white rounded-2xl border border-stone-200/80 p-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: 'pengguna', label: `Pengguna (${users.length})` },
                      { id: 'undangan', label: `Undangan (${invitations.length})` },
                      { id: 'transaksi', label: `Transaksi (${orders.length})` },
                    ] as { id: DirectorySubTab; label: string }[]
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setDirSubTab(t.id);
                        setDirFilterStatus('semua');
                      }}
                      className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                        dirSubTab === t.id
                          ? 'bg-stone-900 text-white'
                          : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <div className="relative">
                    <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="search"
                      aria-label="Cari data direktori"
                      placeholder="Cari nama, email, slug, ID..."
                      value={dirSearch}
                      onChange={(e) => setDirSearch(e.target.value)}
                      className="min-h-[44px] pl-9 pr-4 py-2 rounded-xl border border-stone-300 text-xs focus:outline-none focus:ring-2 focus:ring-amber-700"
                    />
                  </div>
                  <Select
                    aria-label="Filter status"
                    value={dirFilterStatus}
                    onChange={(e) => setDirFilterStatus(e.target.value)}
                    options={
                      dirSubTab === 'pengguna'
                        ? [
                            { value: 'semua', label: 'Semua Status/Peran' },
                            { value: 'aktif', label: 'Status: Aktif' },
                            { value: 'ditangguhkan', label: 'Status: Ditangguhkan' },
                            { value: 'pasangan', label: 'Peran: Pasangan' },
                            { value: 'admin', label: 'Peran: Admin' },
                          ]
                        : dirSubTab === 'undangan'
                        ? [
                            { value: 'semua', label: 'Semua Status' },
                            { value: 'terbit', label: 'Terbit' },
                            { value: 'draf', label: 'Draf' },
                            { value: 'kedaluwarsa', label: 'Kedaluwarsa / Takedown' },
                          ]
                        : [
                            { value: 'semua', label: 'Semua Status' },
                            { value: 'lunas', label: 'Lunas' },
                            { value: 'menunggu', label: 'Menunggu Pembayaran' },
                            { value: 'gagal', label: 'Gagal' },
                          ]
                    }
                  />
                </div>
              </div>

              {/* Tabel Pengguna */}
              {dirSubTab === 'pengguna' && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-stone-200 text-xs text-stone-600 uppercase">
                        <th className="py-3 px-3">Nama</th>
                        <th className="py-3 px-3">Email</th>
                        <th className="py-3 px-3">Peran</th>
                        <th className="py-3 px-3">Terdaftar</th>
                        <th className="py-3 px-3">Status</th>
                        <th className="py-3 px-3 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-200/70">
                      {filteredUsers.map((u) => (
                        <tr key={u.id}>
                          <td className="py-3 px-3 font-semibold text-stone-900">{u.nama}</td>
                          <td className="py-3 px-3 text-stone-600 text-xs">{u.email}</td>
                          <td className="py-3 px-3">
                            <Badge tone={u.peran === 'admin' ? 'gold' : 'neutral'}>
                              {u.peran === 'admin' ? 'Admin' : 'Pasangan'}
                            </Badge>
                          </td>
                          <td className="py-3 px-3 text-xs text-stone-600">
                            {u.dibuatPada ? formatTanggalSingkat(u.dibuatPada) : '-'}
                          </td>
                          <td className="py-3 px-3">
                            <Badge tone={u.status === 'aktif' ? 'sage' : 'danger'}>
                              {u.status === 'aktif' ? 'Aktif' : 'Ditangguhkan'}
                            </Badge>
                          </td>
                          <td className="py-3 px-3 text-right">
                            {u.peran !== 'admin' && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={async () => {
                                  const nextStatus =
                                    u.status === 'aktif' ? 'ditangguhkan' : 'aktif';
                                  await dataLayer.updateUserStatus(u.id, nextStatus);
                                  await loadAllAdminData();
                                  showToast({
                                    judul: `Status pengguna ${u.nama} diubah menjadi ${nextStatus}.`,
                                    tipe: 'info',
                                  });
                                }}
                              >
                                {u.status === 'aktif' ? 'Tangguhkan' : 'Aktifkan'}
                              </Button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Tabel Undangan */}
              {dirSubTab === 'undangan' && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-stone-200 text-xs text-stone-600 uppercase">
                        <th className="py-3 px-3">Mempelai & Slug</th>
                        <th className="py-3 px-3">ID Template</th>
                        <th className="py-3 px-3">Tanggal Acara</th>
                        <th className="py-3 px-3">Status</th>
                        <th className="py-3 px-3 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-200/70">
                      {filteredInvitations.map((inv) => {
                        const coupleTitle = `${inv.config.mempelai.wanita.namaPanggilan} & ${inv.config.mempelai.pria.namaPanggilan}`;
                        return (
                          <tr key={inv.id}>
                            <td className="py-3 px-3">
                              <p className="font-semibold text-stone-900">{coupleTitle}</p>
                              <p className="text-xs font-mono text-stone-500">/u/{inv.slug}</p>
                            </td>
                            <td className="py-3 px-3 text-xs text-stone-700 font-mono">
                              {inv.templateId}
                            </td>
                            <td className="py-3 px-3 text-xs text-stone-600">
                              {formatTanggalSingkat(inv.tanggalAcara)}
                            </td>
                            <td className="py-3 px-3">
                              <Badge
                                tone={
                                  inv.status === 'terbit'
                                    ? 'sage'
                                    : inv.status === 'draf'
                                    ? 'gold'
                                    : 'danger'
                                }
                              >
                                {inv.status}
                              </Badge>
                            </td>
                            <td className="py-3 px-3 text-right">
                              <div className="inline-flex items-center gap-2">
                                <Link
                                  to={`/u/${inv.slug}`}
                                  className="min-h-[36px] px-3 py-1.5 rounded-xl border border-stone-200 text-xs font-medium text-stone-700 hover:bg-stone-100 inline-flex items-center gap-1"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  Lihat
                                </Link>
                                {inv.status !== 'kedaluwarsa' && (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() =>
                                      setTakedownTarget({
                                        invitationId: inv.id,
                                        invitationTitle: coupleTitle,
                                      })
                                    }
                                  >
                                    <Ban className="w-3.5 h-3.5 text-rose-700" />
                                    Takedown
                                  </Button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Tabel Transaksi */}
              {dirSubTab === 'transaksi' && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-stone-200 text-xs text-stone-600 uppercase">
                        <th className="py-3 px-3">ID Pesanan</th>
                        <th className="py-3 px-3">Paket</th>
                        <th className="py-3 px-3">Metode</th>
                        <th className="py-3 px-3">Total Nominal</th>
                        <th className="py-3 px-3">Status</th>
                        <th className="py-3 px-3 text-right">Verifikasi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-200/70">
                      {filteredOrders.map((ord) => (
                        <tr key={ord.id}>
                          <td className="py-3 px-3 font-mono text-xs font-semibold text-stone-900">
                            {ord.id}
                          </td>
                          <td className="py-3 px-3">
                            <Badge tone="gold">{ord.planId.toUpperCase()}</Badge>
                          </td>
                          <td className="py-3 px-3 text-xs text-stone-700">{ord.metode}</td>
                          <td className="py-3 px-3 font-semibold text-stone-900 tabular-nums">
                            {formatRupiah(ord.jumlah)}
                          </td>
                          <td className="py-3 px-3">
                            <Badge
                              tone={
                                ord.status === 'lunas'
                                  ? 'sage'
                                  : ord.status === 'menunggu'
                                  ? 'gold'
                                  : 'danger'
                              }
                            >
                              {ord.status === 'menunggu' && ord.konfirmasiPada ? 'sudah transfer' : ord.status}
                            </Badge>
                          </td>
                          <td className="py-3 px-3 text-right whitespace-nowrap">
                            {ord.status === 'menunggu' ? (
                              <div className="inline-flex gap-1.5">
                                <Button type="button" size="sm" onClick={() => handleVerifyOrder(ord, true)}>
                                  Tandai Lunas
                                </Button>
                                <Button type="button" size="sm" variant="ghost" onClick={() => handleVerifyOrder(ord, false)}>
                                  Tolak
                                </Button>
                              </div>
                            ) : (
                              <span className="text-xs text-stone-500">—</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 5: MODERASI KONTEN */}
          {activeTab === 'moderasi' && (
            <div className="space-y-8">
              <div className="bg-white rounded-2xl border border-stone-200/80 p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-bold text-stone-900">
                      Antrean Laporan Moderasi ({reports.length})
                    </h2>
                    <p className="text-xs text-stone-600">
                      Tinjau laporan ucapan atau undangan bermasalah, sembunyikan ucapan, atau
                      lakukan takedown undangan dengan alasan tercatat.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(['semua', 'menunggu', 'ditindak', 'diabaikan'] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setModFilter(st)}
                        className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold capitalize cursor-pointer ${
                          modFilter === st
                            ? 'bg-amber-800 text-white'
                            : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  {filteredReports.map((rep) => (
                    <div
                      key={rep.id}
                      className="rounded-2xl border border-stone-200 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge tone={rep.tipe === 'undangan' ? 'gold' : 'neutral'}>
                            Laporan {rep.tipe}
                          </Badge>
                          <Badge
                            tone={
                              rep.status === 'menunggu'
                                ? 'danger'
                                : rep.status === 'ditindak'
                                ? 'sage'
                                : 'neutral'
                            }
                          >
                            {rep.status}
                          </Badge>
                          <span className="text-xs text-stone-500">
                            Pelapor: {rep.pelapor} • {formatTanggalSingkat(rep.waktu)}
                          </span>
                        </div>
                        <p className="font-semibold text-sm text-stone-900">
                          {rep.targetRingkasan}
                        </p>
                        <p className="text-xs text-stone-700">
                          <span className="font-semibold">Alasan:</span> {rep.alasan}
                        </p>
                        {rep.catatanTindakan && (
                          <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200/70 rounded-xl px-3 py-1.5">
                            <span className="font-semibold">Catatan Moderator:</span>{' '}
                            {rep.catatanTindakan}
                          </p>
                        )}
                      </div>

                      {rep.status === 'menunggu' && (
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {rep.tipe === 'ucapan' && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleHideReportedWish(rep)}
                            >
                              <EyeOff className="w-4 h-4 text-amber-800" />
                              Sembunyikan Ucapan
                            </Button>
                          )}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              setTakedownTarget({
                                invitationId:
                                  rep.tipe === 'undangan'
                                    ? rep.targetId
                                    : allWishes.find((w) => w.id === rep.targetId)?.invitationId || rep.targetId,
                                invitationTitle: rep.targetRingkasan,
                                reportId: rep.id,
                              })
                            }
                          >
                            <Ban className="w-4 h-4 text-rose-700" />
                            Takedown Undangan
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleIgnoreReport(rep)}
                          >
                            Abaikan
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Daftar Cepat Moderasi Semua Ucapan */}
              <div className="bg-white rounded-2xl border border-stone-200/80 p-6 space-y-4">
                <h3 className="font-display text-base font-bold text-stone-900">
                  Moderasi Cepat Ucapan Tamu ({allWishes.length})
                </h3>
                <div className="divide-y divide-stone-200/70">
                  {allWishes.slice(0, 12).map((w) => (
                    <div
                      key={w.id}
                      className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm text-stone-900">{w.nama}</span>
                          {!w.tampil && <Badge tone="danger">Disembunyikan</Badge>}
                        </div>
                        <p className="text-xs text-stone-600">{w.isi}</p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={async () => {
                          await dataLayer.hideWish(w.id, !w.tampil);
                          await loadAllAdminData();
                          showToast({
                            judul: !w.tampil
                              ? 'Ucapan ditampilkan kembali.'
                              : 'Ucapan disembunyikan.',
                            tipe: 'info',
                          });
                        }}
                      >
                        {!w.tampil ? (
                          <>
                            <Eye className="w-3.5 h-3.5" /> Tampilkan
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-3.5 h-3.5" /> Sembunyikan
                          </>
                        )}
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* MODAL TAMBAH / EDIT TEMPLATE */}
      <Modal
        open={templateModalOpen}
        onClose={() => setTemplateModalOpen(false)}
        title={editingTemplate ? `Edit Template: ${editingTemplate.nama}` : 'Tambah Template Baru'}
      >
        <form onSubmit={handleSaveTemplate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Nama Template"
              value={tplNama}
              onChange={(e) => setTplNama(e.target.value)}
              placeholder="Mis. Sunda Sawargi"
              required
            />
            <Input
              label="Slug Template"
              value={tplSlug}
              onChange={(e) => setTplSlug(e.target.value)}
              placeholder="sunda-sawargi"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Select
              label="Kategori"
              value={tplKategori}
              onChange={(e) => setTplKategori(e.target.value as TemplateCategory)}
              options={[
                { value: 'Adat Nusantara', label: 'Adat Nusantara' },
                { value: 'Minimalis', label: 'Minimalis' },
                { value: 'Floral & Elegan', label: 'Floral & Elegan' },
                { value: 'Vintage', label: 'Vintage' },
                { value: 'Luxury', label: 'Luxury' },
                { value: 'Animasi & Game', label: 'Animasi & Game' },
              ]}
            />
            <Select
              label="Paket Minimal"
              value={tplPaket}
              onChange={(e) => setTplPaket(e.target.value as PlanTier)}
              options={[
                { value: 'basic', label: 'Basic' },
                { value: 'premium', label: 'Premium' },
                { value: 'eksklusif', label: 'Eksklusif' },
              ]}
            />
            <Input
              label="Versi Schema"
              type="number"
              min={1}
              value={String(tplSchemaVersion)}
              onChange={(e) => setTplSchemaVersion(Number(e.target.value))}
            />
          </div>

          <Input
            label="URL Thumbnail Pratinjau"
            value={tplThumbnail}
            onChange={(e) => setTplThumbnail(e.target.value)}
          />

          <div className="space-y-2">
            <p className="text-xs font-medium text-stone-700">
              Varian Sampul yang Didukung (Cover Registry)
            </p>
            <div className="grid grid-cols-2 gap-2">
              {ALL_COVER_VARIANTS.map((v) => {
                const checked = tplVarianSampul.includes(v.id);
                return (
                  <label
                    key={v.id}
                    className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-medium flex items-center gap-2 cursor-pointer ${
                      checked
                        ? 'border-amber-800 bg-amber-50/70 text-amber-950'
                        : 'border-stone-200 text-stone-700'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => handleToggleCoverVariant(v.id)}
                      className="rounded text-amber-800"
                    />
                    <span>{v.label}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-2">
            <label className="flex items-center gap-2 text-xs font-medium text-stone-800 cursor-pointer">
              <input
                type="checkbox"
                checked={tplPunya3D}
                onChange={(e) => setTplPunya3D(e.target.checked)}
                className="rounded text-amber-800"
              />
              <Sparkles className="w-4 h-4 text-amber-700" />
              <span>Tandai punya efek 3D</span>
            </label>

            <label className="flex items-center gap-2 text-xs font-medium text-stone-800 cursor-pointer">
              <input
                type="checkbox"
                checked={tplAktif}
                onChange={(e) => setTplAktif(e.target.checked)}
                className="rounded text-amber-800"
              />
              <span>Status Aktif di Katalog</span>
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-stone-200">
            <Button type="button" variant="ghost" onClick={() => setTemplateModalOpen(false)}>
              Batal
            </Button>
            <Button type="submit" variant="primary">
              Simpan Template
            </Button>
          </div>
        </form>
      </Modal>

      {/* MODAL EDIT PAKET HARGA */}
      <Modal
        open={Boolean(editingPlan)}
        onClose={() => setEditingPlan(null)}
        title={`Edit Paket ${editingPlan?.nama || ''}`}
      >
        <form onSubmit={handleSavePlan} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Harga Jual (Rp)"
              type="number"
              value={String(planHarga)}
              onChange={(e) => setPlanHarga(Number(e.target.value))}
            />
            <Input
              label="Harga Coret / Asli (Rp)"
              type="number"
              value={String(planHargaCoret)}
              onChange={(e) => setPlanHargaCoret(Number(e.target.value))}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Maksimal Foto Galeri"
              type="number"
              value={String(planMaksFoto)}
              onChange={(e) => setPlanMaksFoto(Number(e.target.value))}
            />
            <Input
              label="Masa Aktif"
              value={planMasaAktif}
              onChange={(e) => setPlanMasaAktif(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="plan-desc" className="text-sm font-medium text-stone-800">
              Deskripsi Singkat Paket
            </label>
            <textarea
              id="plan-desc"
              value={planDeskripsi}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                setPlanDeskripsi(e.target.value)
              }
              rows={2}
              className="w-full rounded-2xl bg-white border border-stone-300 px-4 py-2.5 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-700"
            />
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-stone-200">
            <Button type="button" variant="ghost" onClick={() => setEditingPlan(null)}>
              Batal
            </Button>
            <Button type="submit" variant="primary">
              Simpan Perubahan
            </Button>
          </div>
        </form>
      </Modal>

      {/* MODAL KONFIRMASI TAKEDOWN UNDANGAN */}
      <Modal
        open={Boolean(takedownTarget)}
        onClose={() => setTakedownTarget(null)}
        title="Konfirmasi Takedown Undangan"
      >
        <form onSubmit={handleConfirmTakedown} className="space-y-4">
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 flex items-start gap-3 text-xs">
            <AlertTriangle className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">
                Anda akan menurunkan undangan: {takedownTarget?.invitationTitle}
              </p>
              <p className="mt-0.5">
                Status undangan akan diubah menjadi <strong>kedaluwarsa</strong> sehingga tidak
                dapat diakses publik sampai diaktifkan kembali.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="takedown-reason" className="text-sm font-medium text-stone-800">
              Catatan Alasan Takedown (Wajib) *
            </label>
            <textarea
              id="takedown-reason"
              placeholder="Tuliskan alasan pelanggaran atau permintaan penonaktifan..."
              value={takedownReason}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                setTakedownReason(e.target.value)
              }
              rows={3}
              required
              className="w-full rounded-2xl bg-white border border-stone-300 px-4 py-2.5 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-700"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-stone-200">
            <Button type="button" variant="ghost" onClick={() => setTakedownTarget(null)}>
              Batal
            </Button>
            <Button type="submit" variant="primary">
              Konfirmasi Takedown
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
export default AdminPage;
