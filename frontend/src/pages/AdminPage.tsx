import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  LayoutGrid,
  CreditCard,
  Users,
  LifeBuoy,
  LayoutDashboard,
  Receipt,
  Wallet,
  ChevronRight,
  Trash2,
  Eye,
  EyeOff,
  Menu,
  Plus,
  Upload,
  CheckCircle2,
  XCircle,
  Search,
  Sparkles,
  LogOut,
  ArrowUpRight,
  AlertTriangle,
} from 'lucide-react';
import {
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
import { adminData } from '../lib/adminApi';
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
import { salinTeks } from '../lib/clipboard';
import { BrandLogo } from '../legacy/components/BrandLogo';
import { TemplateThumb } from '../components/marketing/DesignShowcase';
import { NotificationBell } from '../components/system/NotificationBell';
import { AdminSupportPanel } from '../components/support/AdminSupportPanel';
import { supportApi } from '../lib/supportApi';
import { AdminProfileMenu } from '../components/admin/AdminProfileMenu';
import { PaymentSettingsPanel } from '../components/admin/PaymentSettingsPanel';

type AdminTab = 'statistik' | 'template' | 'paket' | 'direktori' | 'pembayaran' | 'bantuan';
/** Menu sidebar admin. "pengguna" & "transaksi" sama-sama memakai tab direktori. */
type AdminMenu = 'dashboard' | 'paket' | 'template' | 'pengguna' | 'transaksi' | 'pembayaran' | 'bantuan';
const ADMIN_MENUS: AdminMenu[] = ['dashboard', 'paket', 'template', 'pengguna', 'transaksi', 'pembayaran', 'bantuan'];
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
  const [searchParams, setSearchParams] = useSearchParams();
  const ticketId = searchParams.get('tiket');
  const [openTickets, setOpenTickets] = useState(0);

  // State data dari dataLayer
  const [templates, setTemplates] = useState<Template[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [promos, setPromos] = useState<PromoCodeRecord[]>([]);
  const [reports, setReports] = useState<ModerationReport[]>([]);
  const [allWishes, setAllWishes] = useState<(Wish & { invitationSlug?: string })[]>([]);

  /**
   * Jalankan aksi admin; galat dari backend (mis. slug ganda, harga tidak valid)
   * ditampilkan sebagai toast alih-alih gagal diam-diam.
   */
  const safely =
    <A extends unknown[]>(fn: (...args: A) => Promise<void>) =>
    async (...args: A) => {
      try {
        await fn(...args);
      } catch (err) {
        showToast({ judul: err instanceof Error ? err.message : 'Perubahan gagal disimpan.', tipe: 'error' });
      }
    };

  const loadAllAdminData = async () => {
    const [tpls, plns, usrs, invs, ords, prms, rpts] = await Promise.all([
      adminData.getTemplates(),
      adminData.getPlans(),
      adminData.listUsers(),
      adminData.listInvitations(),
      adminData.listOrders(),
      adminData.listPromoCodes(),
      adminData.listModerationReports(),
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
      const wList = await adminData.listWishes(inv.id);
      wList.forEach((w) => wishesList.push({ ...w, invitationSlug: inv.slug }));
    }
    setAllWishes(wishesList);
  };

  // Sambungkan ke backend dulu (fallback ke data lokal bila backend mati), lalu muat data.
  useEffect(() => {
    (async () => {
      try {
        await adminData.connect();
      } catch (err) {
        showToast({
          judul: `Backend menolak akun ini: ${err instanceof Error ? err.message : 'tidak diizinkan'}. Memakai data lokal.`,
          tipe: 'error',
        });
      }
      await loadAllAdminData();
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --- 1. STATISTIK PLATFORM ---
  const stats = useMemo(() => {
    const totalUsers = users.length;
    const publishedInvitations = invitations.filter((i) => i.status === 'terbit').length;
    const paidOrders = orders.filter((o) => o.status === 'lunas');
    const totalRevenue = paidOrders.reduce((acc, o) => acc + o.jumlah, 0);

    // Hitung frekuensi pemakaian template
    // Kunci hitungan = id template; undangan lama yang menyimpan slug dipetakan ke id-nya.
    const usageCount: Record<string, number> = {};
    invitations.forEach((inv) => {
      const tpl = templates.find((t) => t.id === inv.templateId || t.slug === inv.templateId);
      const key = tpl?.id || inv.templateId;
      usageCount[key] = (usageCount[key] || 0) + 1;
    });

    // Urutkan berdasarkan jumlah undangan nyata; angka "populer" (data katalog) hanya
    // pemecah seri. Sebelumnya `usage || populer` dibandingkan langsung, sehingga
    // template dengan populer tinggi tapi 0 undangan selalu mengalahkan yang benar-benar dipakai.
    const sortedTemplates = [...templates].sort(
      (a, b) => (usageCount[b.id] || 0) - (usageCount[a.id] || 0) || b.populer - a.populer
    );
    const topTemplate = sortedTemplates[0];
    const topTemplates = sortedTemplates.slice(0, 5);
    const maxPopuler = Math.max(1, ...templates.map((t) => t.populer));
    const maxUsage = Math.max(0, ...Object.values(usageCount));

    const pendingOrders = orders.filter((o) => o.status === 'menunggu').length;
    const pendingReports = reports.filter((r) => r.status === 'menunggu').length;
    const suspendedUsers = users.filter((u) => u.status === 'ditangguhkan').length;
    const recentOrders = [...orders]
      .sort((a, b) => new Date(b.waktu).getTime() - new Date(a.waktu).getTime())
      .slice(0, 4);

    return {
      totalUsers,
      activeUsers: users.filter((u) => u.status === 'aktif').length,
      publishedInvitations,
      totalRevenue,
      paidOrdersCount: paidOrders.length,
      topTemplate,
      topTemplates,
      maxPopuler,
      maxUsage,
      usageCount,
      pendingOrders,
      pendingReports,
      suspendedUsers,
      recentOrders,
    };
  }, [users, invitations, orders, templates, reports]);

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
  const [templateQuery, setTemplateQuery] = useState('');
  const [templateStatusFilter, setTemplateStatusFilter] = useState<'semua' | 'aktif' | 'nonaktif'>('semua');
  const [showPackageUpload, setShowPackageUpload] = useState(false);

  const filteredTemplates = useMemo(() => {
    const q = templateQuery.trim().toLowerCase();
    return templates.filter((t) => {
      if (templateStatusFilter === 'aktif' && !t.aktif) return false;
      if (templateStatusFilter === 'nonaktif' && t.aktif) return false;
      if (!q) return true;
      return `${t.nama} ${t.slug} ${t.kategori}`.toLowerCase().includes(q);
    });
  }, [templates, templateQuery, templateStatusFilter]);

  const handleToggleTemplateActive = safely(async (tpl: Template) => {
    await adminData.saveTemplate({ ...tpl, aktif: !tpl.aktif });
    await loadAllAdminData();
    showToast({ judul: `${tpl.nama} ${tpl.aktif ? 'dinonaktifkan' : 'diaktifkan'}.`, tipe: 'info' });
  });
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

  const handleSaveTemplate = safely(async (e: React.FormEvent) => {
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

    await adminData.saveTemplate(payload);
    await loadAllAdminData();
    setTemplateModalOpen(false);
    showToast({
      judul: editingTemplate
        ? 'Template berhasil diperbarui.'
        : 'Template baru berhasil ditambahkan.',
      tipe: 'success',
    });
  });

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
  // Disimpan sebagai teks agar kolom angka bisa dikosongkan saat mengetik
  const [planHarga, setPlanHarga] = useState('0');
  const [planHargaCoret, setPlanHargaCoret] = useState('0');
  const [planDeskripsi, setPlanDeskripsi] = useState('');
  const [planMaksFoto, setPlanMaksFoto] = useState('10');
  const [planMasaAktif, setPlanMasaAktif] = useState('6 Bulan');
  const [planNama, setPlanNama] = useState('');
  const [planTamu, setPlanTamu] = useState('100');
  const [planTamuUnlimited, setPlanTamuUnlimited] = useState(false);
  const [planFitur, setPlanFitur] = useState<{ nama: string; termasuk: boolean }[]>([]);
  const [planPopuler, setPlanPopuler] = useState(false);
  const [planAktif, setPlanAktif] = useState(true);

  const [newPromoKode, setNewPromoKode] = useState('');
  const [newPromoPersen, setNewPromoPersen] = useState(15);
  const [newPromoKet, setNewPromoKet] = useState('');

  const openEditPlan = (plan: Plan) => {
    setEditingPlan(plan);
    setPlanHarga(String(plan.harga));
    setPlanHargaCoret(String(plan.hargaCoret));
    setPlanDeskripsi(plan.deskripsi || '');
    setPlanMaksFoto(String(plan.batas.foto));
    setPlanMasaAktif(plan.batas.masaAktif);
    setPlanNama(plan.nama);
    const unlimited = typeof plan.batas.tamu !== 'number';
    setPlanTamuUnlimited(unlimited);
    setPlanTamu(unlimited ? '500' : String(plan.batas.tamu));
    setPlanFitur(plan.fitur.map((f) => ({ ...f })));
    setPlanPopuler(Boolean(plan.populer));
    setPlanAktif(plan.aktif !== false);
  };

  const handleSavePlan = safely(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPlan) return;
    const nama = planNama.trim();
    if (!nama) throw new Error('Nama paket wajib diisi.');
    const updated: Plan = {
      ...editingPlan,
      nama,
      harga: Number(planHarga) || 0,
      hargaCoret: Number(planHargaCoret) || 0,
      deskripsi: planDeskripsi.trim(),
      populer: planPopuler,
      aktif: planAktif,
      fitur: planFitur.map((f) => ({ nama: f.nama.trim(), termasuk: f.termasuk })).filter((f) => f.nama),
      batas: {
        ...editingPlan.batas,
        tamu: planTamuUnlimited ? 'Tak Terbatas' : Math.max(1, Number(planTamu) || 1),
        foto: Number(planMaksFoto) || 4,
        masaAktif: planMasaAktif.trim() || '6 Bulan',
      },
    };
    await adminData.savePlan(updated);
    await loadAllAdminData();
    setEditingPlan(null);
    showToast({ judul: `Paket ${updated.nama} berhasil diperbarui.`, tipe: 'success' });
  });

  /** Tampilkan / sembunyikan paket dari beranda, halaman harga, dan pilihan paket pengguna. */
  const handleTogglePlan = safely(async (plan: Plan) => {
    const aktif = plan.aktif === false;
    await adminData.savePlan({ ...plan, aktif });
    setPlans((prev) => prev.map((p) => (p.id === plan.id ? { ...p, aktif } : p)));
    showToast({ judul: aktif ? `Paket ${plan.nama} ditampilkan.` : `Paket ${plan.nama} disembunyikan.`, tipe: 'success' });
  });

  /** Label status pesanan; "Sudah transfer" bila pengguna sudah konfirmasi pembayaran. */
  const orderStatusLabel = (ord: Order) =>
    ord.status === 'lunas' ? 'Lunas' : ord.status === 'menunggu' ? (ord.konfirmasiPada ? 'Sudah transfer' : 'Menunggu') : 'Gagal';

  /** Verifikasi pembayaran manual: lunas (pengguna bisa menerbitkan) atau tolak. */
  const handleVerifyOrder = safely(async (ord: Order, terima: boolean) => {
    const updated = await adminData.verifyOrder(ord.id, terima);
    setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
    showToast({ judul: terima ? `Pesanan ${ord.id} ditandai lunas` : `Pesanan ${ord.id} ditolak`, tipe: 'success' });
  });

  const handleCreatePromo = safely(async (e: React.FormEvent) => {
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
    await adminData.savePromoCode(promo);
    await loadAllAdminData();
    setNewPromoKode('');
    setNewPromoKet('');
    showToast({ judul: `Kode promo ${cleanCode} berhasil ditambahkan.`, tipe: 'success' });
  });

  const handleTogglePromo = safely(async (promo: PromoCodeRecord) => {
    await adminData.savePromoCode({ ...promo, aktif: !promo.aktif });
    await loadAllAdminData();
    showToast({
      judul: `Kode promo ${promo.kode} ${!promo.aktif ? 'diaktifkan' : 'dinonaktifkan'}.`,
      tipe: 'info',
    });
  });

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

  /**
   * Label undangan untuk sebuah transaksi: judul pasangan dari undangan yang masih ada,
   * atau cuplikan `judulUndangan` + "(undangan dihapus)"; tidak pernah id mentah.
   */
  const orderInvitationLabel = (ord: Order): string => {
    const inv = invitations.find((i) => i.id === ord.invitationId);
    if (inv) {
      const w = inv.config?.mempelai?.wanita?.namaPanggilan;
      const p = inv.config?.mempelai?.pria?.namaPanggilan;
      return w || p ? `${w || '…'} & ${p || '…'}` : ord.judulUndangan || 'Undangan tanpa judul';
    }
    if (!ord.invitationId) return ord.judulUndangan || 'Tanpa undangan';
    return ord.judulUndangan ? `${ord.judulUndangan} (undangan dihapus)` : 'Undangan dihapus';
  };

  const filteredOrders = useMemo(() => {
    return orders.filter((ord) => {
      const q = dirSearch.toLowerCase();
      const owner = users.find((u) => u.id === ord.userId);
      const matchQuery =
        !q ||
        ord.id.toLowerCase().includes(q) ||
        orderInvitationLabel(ord).toLowerCase().includes(q) ||
        ord.planId.toLowerCase().includes(q) ||
        !!owner?.nama.toLowerCase().includes(q) ||
        !!owner?.email.toLowerCase().includes(q);
      const matchStatus = dirFilterStatus === 'semua' || ord.status === dirFilterStatus;
      return matchQuery && matchStatus;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orders, users, invitations, dirSearch, dirFilterStatus]);

  /** Buka tab Pengguna & Transaksi langsung pada sub-tab & filter tertentu. */
  const openDirectory = (sub: DirectorySubTab, status = 'semua') => {
    setDirSubTab(sub);
    setDirFilterStatus(status);
    setDirSearch('');
    setActiveTab('direktori');
  };

  const activeMenu: AdminMenu =
    activeTab === 'statistik'
      ? 'dashboard'
      : activeTab === 'direktori'
        ? dirSubTab === 'transaksi'
          ? 'transaksi'
          : 'pengguna'
        : activeTab;

  const goMenu = (menu: AdminMenu) => {
    if (menu === 'dashboard') setActiveTab('statistik');
    else if (menu === 'pengguna') openDirectory(dirSubTab === 'transaksi' ? 'pengguna' : dirSubTab);
    else if (menu === 'transaksi') openDirectory('transaksi');
    else setActiveTab(menu);
  };

  // Tautan dari notifikasi: /admin?menu=bantuan&tiket=... atau /admin?menu=transaksi
  const menuParam = searchParams.get('menu');
  useEffect(() => {
    if (!menuParam || !ADMIN_MENUS.includes(menuParam as AdminMenu)) return;
    if (menuParam === 'transaksi') openDirectory('transaksi', 'menunggu');
    else goMenu(menuParam as AdminMenu);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [menuParam, ticketId]);

  const openTicket = (id: string | null) => {
    const next = new URLSearchParams(searchParams);
    next.set('menu', 'bantuan');
    if (id) next.set('tiket', id);
    else next.delete('tiket');
    setSearchParams(next, { replace: !id });
  };

  useEffect(() => {
    supportApi
      .list(true)
      .then((ts) => setOpenTickets(ts.filter((t) => t.status !== 'selesai').length))
      .catch(() => undefined);
  }, []);
  const onTicketCount = useCallback((n: number) => setOpenTickets(n), []);

  // --- 5. MODERASI & MODAL KONFIRMASI TAKEDOWN ---
  const [modFilter, setModFilter] = useState<'semua' | 'menunggu' | 'ditindak' | 'diabaikan'>('menunggu');
  const [wishFilter, setWishFilter] = useState<'semua' | 'tampil' | 'disembunyikan'>('semua');
  const [showAllWishes, setShowAllWishes] = useState(false);
  // --- Tautan reset kata sandi (dibuat admin, dikirim manual ke pengguna) ---
  const [resetLinkState, setResetLinkState] = useState<{
    user: User;
    loading: boolean;
    url?: string;
    berlakuSampai?: string;
    error?: string;
  } | null>(null);

  const handleCreateResetLink = async (u: User) => {
    setResetLinkState({ user: u, loading: true });
    try {
      const { url, berlakuSampai } = await adminData.createResetLink(u.id);
      setResetLinkState({ user: u, loading: false, url, berlakuSampai });
    } catch (err) {
      setResetLinkState({
        user: u,
        loading: false,
        error: err instanceof Error ? err.message : 'Gagal membuat tautan reset. Coba lagi.',
      });
    }
  };

  const [takedownTarget, setTakedownTarget] = useState<{
    invitationId: string;
    invitationTitle: string;
    reportId?: string;
  } | null>(null);
  const [takedownReason, setTakedownReason] = useState('');

  const filteredReports = useMemo(() => {
    return reports.filter((r) => modFilter === 'semua' || r.status === modFilter);
  }, [reports, modFilter]);

  const handleConfirmTakedown = safely(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!takedownTarget) return;
    if (!takedownReason.trim()) {
      showToast({ judul: 'Mohon isi catatan alasan takedown untuk log audit.', tipe: 'error' });
      return;
    }

    await adminData.takedownInvitation(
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
  });

  const handleHideReportedWish = safely(async (report: ModerationReport) => {
    if (report.tipe !== 'ucapan') return;
    await adminData.hideWish(report.targetId, false);
    await adminData.resolveModerationReport(
      report.id,
      'ditindak',
      'Ucapan disembunyikan oleh moderator.'
    );
    await loadAllAdminData();
    showToast({ judul: 'Ucapan disembunyikan dan laporan ditandai selesai.', tipe: 'success' });
  });

  const handleIgnoreReport = safely(async (report: ModerationReport) => {
    await adminData.resolveModerationReport(
      report.id,
      'diabaikan',
      'Laporan ditinjau dan tidak ditemukan pelanggaran.'
    );
    await loadAllAdminData();
    showToast({ judul: 'Laporan ditandai diabaikan.', tipe: 'info' });
  });

  const handleLogout = async () => {
    await dataLayer.logout();
    showToast({ judul: 'Anda telah keluar dari sesi Admin.', tipe: 'info' });
    navigate('/');
  };

  const navItems: { id: AdminMenu; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'paket', label: 'Kelola Paket', icon: <CreditCard className="w-4 h-4" /> },
    { id: 'template', label: 'Kelola Template', icon: <LayoutGrid className="w-4 h-4" /> },
    { id: 'pengguna', label: 'Kelola Pengguna', icon: <Users className="w-4 h-4" /> },
    {
      id: 'transaksi',
      label: 'Kelola Transaksi',
      icon: <Receipt className="w-4 h-4" />,
      badge: orders.filter((o) => o.status === 'menunggu' && o.konfirmasiPada).length,
    },
    { id: 'pembayaran', label: 'Pembayaran', icon: <Wallet className="w-4 h-4" /> },
    {
      id: 'bantuan',
      label: 'Bantuan',
      icon: <LifeBuoy className="w-4 h-4" />,
      badge: openTickets + reports.filter((r) => r.status === 'menunggu').length,
    },
  ];

  const activeLabel = navItems.find((n) => n.id === activeMenu)?.label || '';

  function goMenuFromNav(menu: AdminMenu) {
    goMenu(menu);
    if (searchParams.has('menu') || searchParams.has('tiket')) setSearchParams({}, { replace: true });
    setMobileDrawerOpen(false);
  }

  const breadcrumb: { label: string; onClick?: () => void }[] = [
    { label: 'Panel Admin', onClick: () => goMenuFromNav('dashboard') },
    ...(activeMenu === 'dashboard' ? [] : [{ label: activeLabel, onClick: () => goMenuFromNav(activeMenu) }]),
    ...(activeMenu === 'pengguna' ? [{ label: dirSubTab === 'undangan' ? 'Undangan' : 'Pengguna' }] : []),
    ...(activeMenu === 'bantuan' && ticketId ? [{ label: `Tiket #${ticketId.replace(/^tkt-/, '').toUpperCase()}` }] : []),
  ];

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full justify-between">
      <div className="space-y-6">
        <div className="px-3 space-y-1">
          <Link to="/" className="flex items-center gap-2.5">
            <BrandLogo size="sm" variant="light" withTagline={false} />
          </Link>
          <span className="block text-[11px] sm:text-[10px] uppercase tracking-[0.14em] text-[#C4652A]">Panel Admin</span>
        </div>

        <nav aria-label="Menu Admin" className="space-y-1">
          {navItems.map((item) => {
            const isActive = activeMenu === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => goMenuFromNav(item.id)}
                className={`w-full min-h-[42px] px-4 py-2.5 rounded-full text-[13px] font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#3B2418] text-[#FCF6EE]'
                    : 'text-[#7A6455] hover:bg-[#FCEBDD]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  {item.icon}
                  <span>{item.label}</span>
                </span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    className={`px-2 py-0.5 text-xs rounded-full font-semibold ${
                      isActive ? 'bg-white text-[#3B2418]' : 'bg-[#EBE0D3] text-[#3B2418]'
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

      <div className="pt-6 border-t border-[#EBE0D3] space-y-2">
        <Link
          to="/app"
          className="w-full min-h-[42px] px-4 py-2.5 rounded-full text-xs font-semibold text-[#7A6455] hover:bg-[#FCF6EE] flex items-center justify-between"
        >
          <span>Lihat Dasbor Pasangan</span>
          <ArrowUpRight className="w-4 h-4 text-[#3B2418]" />
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full min-h-[42px] px-4 py-2.5 rounded-full text-xs font-semibold text-[#3B2418] hover:bg-[#FCEBDD] flex items-center gap-2 cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Keluar Sesi Admin</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="admin-compact min-h-screen bg-[#FFFDF9] text-[#2B1A11] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col border-r border-[#EBE0D3] bg-white p-5 sticky top-0 h-screen">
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
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-[#EBE0D3] px-4 sm:px-8 h-16 flex items-center justify-between lg:justify-end">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Buka menu navigasi admin"
              className="lg:hidden min-h-[44px] min-w-[44px] rounded-xl border border-[#EBE0D3] flex items-center justify-center text-[#7A6455] hover:bg-[#FCF6EE] cursor-pointer"
            >
              <Menu className="w-5 h-5 text-[#3B2418]" />
            </button>
            <span className="lg:hidden text-[13px] font-semibold text-[#2B1A11]">{activeLabel}</span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <NotificationBell />
            <AdminProfileMenu onLogout={handleLogout} />
          </div>
        </header>

        <main className="p-4 sm:p-8 max-w-6xl w-full mx-auto space-y-8">
          {/* Judul fitur + breadcrumb */}
          <div className="space-y-1.5">
            <h1 className="type-title text-[#2B1A11]">{activeLabel}</h1>
            <nav aria-label="Breadcrumb">
              <ol className="flex flex-wrap items-center gap-1 text-[12.5px] text-[#7A6455]">
                {breadcrumb.map((b, i) => {
                  const last = i === breadcrumb.length - 1;
                  return (
                    <li key={`${b.label}-${i}`} className="flex items-center gap-1">
                      {i > 0 && <ChevronRight className="w-3.5 h-3.5 text-[#B2A091]" aria-hidden="true" />}
                      {last || !b.onClick ? (
                        <span aria-current={last ? 'page' : undefined} className={last ? 'text-[#2B1A11] font-semibold' : ''}>
                          {b.label}
                        </span>
                      ) : (
                        <button type="button" onClick={b.onClick} className="hover:text-[#3B2418] hover:underline cursor-pointer">
                          {b.label}
                        </button>
                      )}
                    </li>
                  );
                })}
              </ol>
            </nav>
          </div>

          {activeTab === 'pembayaran' && <PaymentSettingsPanel />}
          {/* TAB 1: STATISTIK PLATFORM */}
          {activeTab === 'statistik' && (
            <div className="space-y-6">
              {/* Angka utama: satu baris, bisa diklik ke tab terkait */}
              <div className="grid grid-cols-2 lg:grid-cols-4 rounded-[1.5rem] bg-white border border-[#EBE0D3]/80 divide-[#EBE0D3]/80 [&>*]:border-[#EBE0D3]/80 overflow-hidden">
                {[
                  {
                    label: 'Pengguna',
                    value: stats.totalUsers,
                    note: `${stats.activeUsers} aktif`,
                    tab: 'direktori' as AdminTab,
                  },
                  {
                    label: 'Undangan Terbit',
                    value: stats.publishedInvitations,
                    note: `dari ${invitations.length} dibuat`,
                    tab: 'direktori' as AdminTab,
                  },
                  {
                    label: 'Pendapatan',
                    value: formatRupiah(stats.totalRevenue),
                    note: `${stats.paidOrdersCount} transaksi lunas`,
                    tab: 'direktori' as AdminTab,
                  },
                  {
                    label: 'Template Aktif',
                    value: templates.filter((t) => t.aktif).length,
                    note: `dari ${templates.length} template`,
                    tab: 'template' as AdminTab,
                  },
                ].map((kpi, i) => (
                  <button
                    key={kpi.label}
                    type="button"
                    onClick={() => setActiveTab(kpi.tab)}
                    className={`text-left p-4 sm:p-5 hover:bg-[#FFFDF9] transition-colors cursor-pointer ${
                      i % 2 === 1 ? 'border-l' : ''
                    } ${i >= 2 ? 'border-t lg:border-t-0' : ''} ${i === 2 ? 'lg:border-l' : ''}`}
                  >
                    <p className="text-[11px] sm:text-[10.5px] uppercase tracking-[0.14em] text-[#7A6455]">{kpi.label}</p>
                    <p className="type-stat text-[#2B1A11] mt-1.5 truncate">{kpi.value}</p>
                    <p className="text-[11.5px] text-[#7A6455] mt-1">{kpi.note}</p>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                {/* Template teratas */}
                <section className="lg:col-span-2 bg-white rounded-[1.5rem] border border-[#EBE0D3]/80 p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <h2 className="type-section text-[#2B1A11]">Template Teratas</h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('template')}
                      className="tap-target text-xs text-[#3B2418] hover:underline cursor-pointer"
                    >
                      Lihat semua
                    </button>
                  </div>
                  <ol className="divide-y divide-[#EBE0D3]/60">
                    {stats.topTemplates.map((tpl, idx) => {
                      const count = stats.usageCount[tpl.id] || 0;
                      const pct =
                        stats.maxUsage > 0
                          ? Math.max(count > 0 ? 6 : 0, Math.round((count / stats.maxUsage) * 100))
                          : Math.max(6, Math.round((tpl.populer / stats.maxPopuler) * 100));
                      return (
                        <li key={tpl.id} className="py-3 flex items-center gap-4">
                          <span className="w-5 text-[13px] text-[#A8968A] tabular-nums">{idx + 1}</span>
                          <div className="flex-1 min-w-0 space-y-1.5">
                            <div className="flex items-baseline justify-between gap-3">
                              <p className="text-[13px] text-[#2B1A11] truncate">
                                {tpl.nama}
                                <span className="ml-2 text-[11px] text-[#A8968A]">{tpl.kategori}</span>
                              </p>
                              <p className="text-[11.5px] text-[#7A6455] tabular-nums shrink-0">
                                {count} undangan
                              </p>
                            </div>
                            <div className="h-1 bg-[#FCEBDD] rounded-full overflow-hidden">
                              <div className="h-full bg-[#3B2418] rounded-full" style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                </section>

                <div className="space-y-6">
                  {/* Perlu tindakan */}
                  <section className="bg-white rounded-[1.5rem] border border-[#EBE0D3]/80 p-5 sm:p-6">
                    <h2 className="type-section text-[#2B1A11] mb-3">Perlu Tindakan</h2>
                    <ul className="space-y-1">
                      {[
                        { label: 'Transaksi menunggu', count: stats.pendingOrders, go: () => openDirectory('transaksi', 'menunggu') },
                        { label: 'Laporan konten', count: stats.pendingReports, go: () => setActiveTab('bantuan') },
                        { label: 'Akun ditangguhkan', count: stats.suspendedUsers, go: () => openDirectory('pengguna', 'ditangguhkan') },
                      ].map((item) => (
                        <li key={item.label}>
                          <button
                            type="button"
                            onClick={item.go}
                            className="w-full flex items-center justify-between gap-3 px-3 py-2.5 -mx-3 rounded-xl text-[13px] text-[#2B1A11] hover:bg-[#FCEBDD] transition-colors cursor-pointer"
                          >
                            <span className="flex items-center gap-2.5">
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${item.count > 0 ? 'bg-[#D9773A]' : 'bg-[#EBE0D3]'}`}
                              />
                              {item.label}
                            </span>
                            <span className={`tabular-nums ${item.count > 0 ? 'text-[#3B2418]' : 'text-[#A8968A]'}`}>
                              {item.count}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </section>

                  {/* Transaksi terbaru */}
                  <section className="bg-white rounded-[1.5rem] border border-[#EBE0D3]/80 p-5 sm:p-6">
                    <h2 className="type-section text-[#2B1A11] mb-3">Transaksi Terbaru</h2>
                    {stats.recentOrders.length === 0 ? (
                      <p className="text-xs text-[#7A6455]">Belum ada transaksi.</p>
                    ) : (
                      <ul className="divide-y divide-[#EBE0D3]/60">
                        {stats.recentOrders.map((o) => (
                          <li key={o.id} className="py-2.5 flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <p className="text-[13px] text-[#2B1A11] truncate">
                                {users.find((u) => u.id === o.userId)?.nama || 'Pengguna dihapus'}
                              </p>
                              <p className="text-[11px] text-[#A8968A] truncate">
                                <span className="uppercase tracking-[0.08em]">{o.planId}</span> · {orderInvitationLabel(o)}
                              </p>
                            </div>
                            <div className="text-right shrink-0">
                              <p className="text-[13px] text-[#2B1A11] tabular-nums">{formatRupiah(o.jumlah)}</p>
                              <p className={`text-[11px] ${o.status === 'lunas' ? 'text-[#1E7145]' : 'text-[#3B2418]'}`}>
                                {o.status === 'lunas' ? 'Lunas' : o.status === 'menunggu' ? 'Menunggu' : 'Gagal'}
                              </p>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: MANAJEMEN TEMPLATE & SIMULASI UNGGAH PAKET TEMA */}
          {activeTab === 'template' && (
            <div className="space-y-6">
              {/* Toolbar: cari, filter status, aksi */}
              <div className="flex flex-col lg:flex-row lg:items-center gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#A8968A] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={templateQuery}
                    onChange={(e) => setTemplateQuery(e.target.value)}
                    placeholder="Cari nama, slug, atau kategori"
                    aria-label="Cari template"
                    className="w-full h-10 pl-10 pr-4 rounded-full bg-white border border-[#EBE0D3] text-[13px] text-[#2B1A11] placeholder:text-[#A8968A] focus:outline-none focus:border-[#3B2418]/50"
                  />
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <div className="flex items-center p-1 rounded-full bg-white border border-[#EBE0D3] text-xs" role="tablist">
                    {([
                      ['semua', `Semua ${templates.length}`],
                      ['aktif', `Aktif ${templates.filter((t) => t.aktif).length}`],
                      ['nonaktif', `Nonaktif ${templates.filter((t) => !t.aktif).length}`],
                    ] as const).map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        role="tab"
                        aria-selected={templateStatusFilter === key}
                        onClick={() => setTemplateStatusFilter(key)}
                        className={`px-3 h-8 rounded-full transition-colors cursor-pointer tabular-nums ${
                          templateStatusFilter === key ? 'bg-[#3B2418] text-[#FCF6EE]' : 'text-[#7A6455] hover:text-[#3B2418]'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowPackageUpload((v) => !v)}
                    aria-expanded={showPackageUpload}
                    leftIcon={<Upload className="w-4 h-4" />}
                  >
                    Unggah Paket
                  </Button>
                  <Button variant="primary" size="sm" onClick={openAddTemplateModal} leftIcon={<Plus className="w-4 h-4" />}>
                    Tambah
                  </Button>
                </div>
              </div>

              {/* Validator paket tema: dilipat sampai dibutuhkan */}
              {showPackageUpload && (
                <section className="bg-white rounded-[1.5rem] border border-[#EBE0D3]/80 p-5 sm:p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <h2 className="type-section text-[#2B1A11]">Unggah Paket Tema</h2>
                    <div className="flex items-center gap-3 text-xs whitespace-nowrap">
                      <span className="text-[#A8968A]">Coba:</span>
                      <button
                        type="button"
                        onClick={() => setUploadedFileNames(['theme.ts', 'assets.ts', 'preview.webp'])}
                        className="text-[#3B2418] hover:underline cursor-pointer"
                      >
                        paket valid
                      </button>
                      <button
                        type="button"
                        onClick={() => setUploadedFileNames(['theme.ts', 'README.md'])}
                        className="text-[#3B2418] hover:underline cursor-pointer"
                      >
                        paket kurang
                      </button>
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
                    className={`border border-dashed rounded-[1.25rem] px-5 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 transition-colors ${
                      isDraggingPackage ? 'border-[#3B2418] bg-[#FCEBDD]' : 'border-[#D9773A]/40 bg-[#FFFDF9]'
                    }`}
                  >
                    <div className="flex items-center gap-3 text-center sm:text-left">
                      <Upload className="w-5 h-5 text-[#3B2418] shrink-0 hidden sm:block" />
                      <p className="text-[13px] text-[#2B1A11]">
                        Tarik berkas ke sini. Wajib <code className="font-mono text-[#3B2418]">theme.ts</code> &amp;{' '}
                        <code className="font-mono text-[#3B2418]">assets.ts</code>
                      </p>
                    </div>
                    <label className="inline-flex items-center justify-center h-9 px-4 rounded-full bg-white border border-[#3B2418]/25 text-xs text-[#3B2418] hover:bg-[#FCEBDD] cursor-pointer shrink-0">
                      Pilih Berkas
                      <input
                        type="file"
                        multiple
                        onChange={(e) => handlePackageFilesSelected(e.target.files)}
                        className="sr-only"
                      />
                    </label>
                  </div>

                  {packageValidation && (
                    <div role="status" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px]">
                      <span className={`flex items-center gap-1.5 ${packageValidation.valid ? 'text-[#1E7145]' : 'text-[#3B2418]'}`}>
                        {packageValidation.valid ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                        {packageValidation.valid ? 'Paket valid' : 'Paket belum lengkap'}
                      </span>
                      {([
                        ['theme.ts', packageValidation.hasThemeTs],
                        ['assets.ts', packageValidation.hasAssetsTs],
                      ] as const).map(([file, ok]) => (
                        <span key={file} className="flex items-center gap-1.5 text-[#7A6455]">
                          <span className={`w-1.5 h-1.5 rounded-full ${ok ? 'bg-[#1E7145]' : 'bg-[#D9773A]'}`} />
                          <code className="font-mono">{file}</code>
                        </span>
                      ))}
                      <span className="text-xs text-[#A8968A] truncate">{uploadedFileNames.length} berkas</span>
                      <button
                        type="button"
                        onClick={() => setUploadedFileNames([])}
                        className="ml-auto text-xs text-[#7A6455] hover:text-[#3B2418] cursor-pointer"
                      >
                        Bersihkan
                      </button>
                    </div>
                  )}
                </section>
              )}

              {/* Daftar template */}
              <section className="bg-white rounded-[1.5rem] border border-[#EBE0D3]/80 overflow-hidden">
                {filteredTemplates.length === 0 ? (
                  <p className="p-8 text-center text-[13px] text-[#7A6455]">Tidak ada template yang cocok.</p>
                ) : (
                  <>
                    {/* Desktop: tabel ringkas */}
                    <table className="hidden md:table w-full text-left text-[13px]">
                      <thead>
                        <tr className="border-b border-[#EBE0D3]/80 text-[11px] sm:text-[10.5px] uppercase tracking-[0.14em] text-[#7A6455]">
                          <th className="py-3.5 px-5 font-medium">Template</th>
                          <th className="py-3.5 px-3 font-medium">Paket</th>
                          <th className="py-3.5 px-3 font-medium">Sampul</th>
                          <th className="py-3.5 px-3 font-medium">Status</th>
                          <th className="py-3.5 px-5 font-medium text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EBE0D3]/60">
                        {filteredTemplates.map((tpl) => (
                          <tr key={tpl.id} className={`hover:bg-[#FFFDF9] ${tpl.aktif ? '' : 'opacity-60'}`}>
                            <td className="py-2.5 px-5">
                              <div className="flex items-center gap-3">
                                <TemplateThumb template={tpl} className="w-[26px]" />
                                <div className="min-w-0">
                                  <p className="text-[#2B1A11] truncate">{tpl.nama}</p>
                                  <p className="text-[11px] text-[#A8968A] truncate">
                                    {tpl.kategori} · v{tpl.schemaVersion}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="py-2.5 px-3 text-[11px] uppercase tracking-[0.1em] text-[#7A6455]">
                              {tpl.paketMinimal}
                            </td>
                            <td className="py-2.5 px-3 text-[#7A6455]" title={tpl.varianSampul.join(', ')}>
                              {tpl.varianSampul.length} varian
                              {tpl.punya3D && <span className="ml-1.5 text-[11px] text-[#3B2418]">· 3D</span>}
                            </td>
                            <td className="py-2.5 px-3">
                              <button
                                type="button"
                                role="switch"
                                aria-checked={tpl.aktif}
                                aria-label={`${tpl.aktif ? 'Nonaktifkan' : 'Aktifkan'} ${tpl.nama}`}
                                onClick={() => handleToggleTemplateActive(tpl)}
                                className={`relative w-9 h-5 rounded-full transition-colors cursor-pointer ${
                                  tpl.aktif ? 'bg-[#3B2418]' : 'bg-[#EBE0D3]'
                                }`}
                              >
                                <span
                                  className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${
                                    tpl.aktif ? 'left-[18px]' : 'left-0.5'
                                  }`}
                                />
                              </button>
                            </td>
                            <td className="py-2.5 px-5 text-right">
                              <button
                                type="button"
                                onClick={() => openEditTemplateModal(tpl)}
                                className="tap-target text-xs text-[#3B2418] hover:underline cursor-pointer"
                              >
                                Edit
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    {/* HP: daftar ringkas */}
                    <ul className="md:hidden divide-y divide-[#EBE0D3]/60">
                      {filteredTemplates.map((tpl) => (
                        <li key={tpl.id} className={`flex items-center gap-3 px-4 py-3 ${tpl.aktif ? '' : 'opacity-60'}`}>
                          <TemplateThumb template={tpl} className="w-7" />
                          <button
                            type="button"
                            onClick={() => openEditTemplateModal(tpl)}
                            className="flex-1 min-w-0 text-left cursor-pointer"
                          >
                            <p className="text-[13px] text-[#2B1A11] truncate">{tpl.nama}</p>
                            <p className="text-[11px] text-[#A8968A] truncate">
                              {tpl.kategori} · {tpl.paketMinimal}
                              {tpl.punya3D ? ' · 3D' : ''}
                            </p>
                          </button>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={tpl.aktif}
                            aria-label={`${tpl.aktif ? 'Nonaktifkan' : 'Aktifkan'} ${tpl.nama}`}
                            onClick={() => handleToggleTemplateActive(tpl)}
                            className={`relative w-9 h-5 rounded-full transition-colors cursor-pointer shrink-0 ${
                              tpl.aktif ? 'bg-[#3B2418]' : 'bg-[#EBE0D3]'
                            }`}
                          >
                            <span
                              className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${
                                tpl.aktif ? 'left-[18px]' : 'left-0.5'
                              }`}
                            />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </section>
            </div>
          )}

          {/* TAB 3: PAKET & HARGA + KODE PROMO */}
          {activeTab === 'paket' && (
            <div className="space-y-6">
              {/* Paket harga: satu tabel ringkas */}
              <section className="bg-white rounded-[1.5rem] border border-[#EBE0D3]/80 overflow-hidden">
                <div className="px-5 sm:px-6 pt-5 pb-3">
                  <h2 className="type-section text-[#2B1A11]">Daftar Paket</h2>
                  <p className="text-[12px] text-[#7A6455]">
                    Paket yang ditampilkan muncul di beranda, halaman harga, dan pilihan paket pengguna. Sembunyikan paket yang sedang tidak dijual.
                  </p>
                </div>
                <table className="hidden md:table w-full text-left text-[13px]">
                  <thead>
                    <tr className="border-y border-[#EBE0D3]/80 text-[11px] sm:text-[10.5px] uppercase tracking-[0.14em] text-[#7A6455]">
                      <th className="py-3 px-6 font-medium">Paket</th>
                      <th className="py-3 px-3 font-medium">Harga</th>
                      <th className="py-3 px-3 font-medium">Foto</th>
                      <th className="py-3 px-3 font-medium">Tamu</th>
                      <th className="py-3 px-3 font-medium">Masa Aktif</th>
                      <th className="py-3 px-3 font-medium">Terjual</th>
                      <th className="py-3 px-3 font-medium">Status</th>
                      <th className="py-3 px-6 font-medium text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EBE0D3]/60">
                    {plans.map((plan) => (
                      <tr key={plan.id} className={`hover:bg-[#FFFDF9] ${plan.aktif === false ? 'opacity-60' : ''}`}>
                        <td className="py-3 px-6">
                          <span className="text-[#2B1A11]">{plan.nama}</span>
                          {plan.populer && (
                            <span className="ml-2 text-[11px] sm:text-[10px] uppercase tracking-[0.12em] text-[#C4652A]">Rekomendasi</span>
                          )}
                        </td>
                        <td className="py-3 px-3 tabular-nums">
                          <span className="text-[#2B1A11]">{formatRupiah(plan.harga)}</span>
                          {plan.hargaCoret > plan.harga && (
                            <span className="ml-2 text-[11px] text-[#A8968A] line-through">{formatRupiah(plan.hargaCoret)}</span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-[#7A6455] tabular-nums">{plan.batas.foto}</td>
                        <td className="py-3 px-3 text-[#7A6455] tabular-nums">{plan.batas.tamu}</td>
                        <td className="py-3 px-3 text-[#7A6455]">{plan.batas.masaAktif}</td>
                        <td className="py-3 px-3 text-[#7A6455] tabular-nums">
                          {orders.filter((o) => o.planId === plan.id && o.status === 'lunas').length}
                        </td>
                        <td className="py-3 px-3">
                          <span className={`inline-flex items-center gap-1.5 text-[12px] ${plan.aktif === false ? 'text-[#A8968A]' : 'text-[#1E7145]'}`}>
                            <span className={`h-1.5 w-1.5 rounded-full ${plan.aktif === false ? 'bg-[#DCCFC2]' : 'bg-[#1E7145]'}`} />
                            {plan.aktif === false ? 'Disembunyikan' : 'Tampil'}
                          </span>
                        </td>
                        <td className="py-3 px-6 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => handleTogglePlan(plan)}
                            className="tap-target text-xs text-[#7A6455] hover:text-[#3B2418] hover:underline cursor-pointer mr-3"
                          >
                            {plan.aktif === false ? 'Tampilkan' : 'Sembunyikan'}
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditPlan(plan)}
                            className="tap-target text-xs font-semibold text-[#3B2418] hover:underline cursor-pointer"
                          >
                            Edit
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <ul className="md:hidden divide-y divide-[#EBE0D3]/60 border-t border-[#EBE0D3]/80">
                  {plans.map((plan) => (
                    <li key={plan.id}>
                      <button
                        type="button"
                        onClick={() => openEditPlan(plan)}
                        className="w-full flex items-center justify-between gap-3 px-5 py-3 text-left hover:bg-[#FFFDF9] cursor-pointer"
                      >
                        <div className="min-w-0">
                          <p className="text-[13px] text-[#2B1A11]">
                            {plan.nama}
                            {plan.populer && <span className="ml-2 text-[11px] sm:text-[10px] uppercase tracking-[0.12em] text-[#C4652A]">Rekomendasi</span>}
                          </p>
                          <p className="text-[11px] text-[#A8968A] truncate">
                            {plan.aktif === false ? 'Disembunyikan · ' : ''}
                            {plan.batas.foto} foto · {plan.batas.tamu} tamu · {plan.batas.masaAktif}
                          </p>
                        </div>
                        <span className="text-[13px] text-[#2B1A11] tabular-nums shrink-0">{formatRupiah(plan.harga)}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>

              {/* Kode promo */}
              <section className="bg-white rounded-[1.5rem] border border-[#EBE0D3]/80 overflow-hidden">
                <div className="px-5 sm:px-6 pt-5 pb-4 space-y-4">
                  <div className="flex items-baseline justify-between gap-3">
                    <h2 className="type-section text-[#2B1A11]">Kode Promo</h2>
                    <span className="text-xs text-[#7A6455] tabular-nums">
                      {promos.filter((p) => p.aktif).length} aktif dari {promos.length}
                    </span>
                  </div>

                  {/* Buat kode baru: satu baris */}
                  <form onSubmit={handleCreatePromo} className="grid grid-cols-2 sm:grid-cols-[1fr_96px_2fr_auto] gap-2">
                    <input
                      aria-label="Kode promo"
                      placeholder="KODE"
                      value={newPromoKode}
                      onChange={(e) => setNewPromoKode(e.target.value.toUpperCase())}
                      className="h-10 px-4 rounded-full bg-white border border-[#EBE0D3] text-[13px] text-[#2B1A11] placeholder:text-[#A8968A] focus:outline-none focus:border-[#3B2418]/50 font-mono uppercase"
                    />
                    <div className="relative">
                      <input
                        aria-label="Potongan persen"
                        type="number"
                        min={1}
                        max={90}
                        value={String(newPromoPersen)}
                        onChange={(e) => setNewPromoPersen(Number(e.target.value))}
                        className="h-10 px-4 rounded-full bg-white border border-[#EBE0D3] text-[13px] text-[#2B1A11] placeholder:text-[#A8968A] focus:outline-none focus:border-[#3B2418]/50 w-full pr-8 tabular-nums"
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[13px] text-[#A8968A] pointer-events-none">%</span>
                    </div>
                    <input
                      aria-label="Keterangan"
                      placeholder="Keterangan (opsional)"
                      value={newPromoKet}
                      onChange={(e) => setNewPromoKet(e.target.value)}
                      className="h-10 px-4 rounded-full bg-white border border-[#EBE0D3] text-[13px] text-[#2B1A11] placeholder:text-[#A8968A] focus:outline-none focus:border-[#3B2418]/50 col-span-2 sm:col-span-1"
                    />
                    <Button type="submit" variant="primary" size="sm" className="col-span-2 sm:col-span-1 !min-h-[40px]" leftIcon={<Plus className="w-4 h-4" />}>
                      Buat
                    </Button>
                  </form>
                </div>

                {promos.length === 0 ? (
                  <p className="px-6 pb-6 text-[13px] text-[#7A6455]">Belum ada kode promo.</p>
                ) : (
                  <ul className="divide-y divide-[#EBE0D3]/60 border-t border-[#EBE0D3]/80">
                    {promos.map((p) => (
                      <li key={p.kode} className={`flex items-center gap-4 px-5 sm:px-6 py-3 ${p.aktif ? '' : 'opacity-60'}`}>
                        <span className="font-mono text-[13px] text-[#2B1A11] w-28 sm:w-36 truncate">{p.kode}</span>
                        <span className="text-[13px] text-[#3B2418] tabular-nums w-12 shrink-0">{p.diskonPersen}%</span>
                        <span className="flex-1 min-w-0 text-xs text-[#7A6455] truncate hidden sm:block">{p.deskripsi}</span>
                        <span className="flex-1 sm:hidden" />
                        <button
                                type="button"
                                role="switch"
                                aria-checked={p.aktif}
                                aria-label={`${p.aktif ? 'Nonaktifkan' : 'Aktifkan'} kode ${p.kode}`}
                                onClick={() => handleTogglePromo(p)}
                                className={`relative w-9 h-5 rounded-full transition-colors cursor-pointer shrink-0 ${
                                  p.aktif ? 'bg-[#3B2418]' : 'bg-[#EBE0D3]'
                                }`}
                              >
                                <span
                                  className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${
                                    p.aktif ? 'left-[18px]' : 'left-0.5'
                                  }`}
                                />
                              </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          )}

          {/* TAB 4: DIREKTORI PENGGUNA, UNDANGAN, TRANSAKSI */}
          {activeTab === 'direktori' && (() => {
            const FILTERS: Record<DirectorySubTab, Array<[string, string, number]>> = {
              pengguna: [
                ['semua', 'Semua', users.length],
                ['aktif', 'Aktif', users.filter((u) => u.status === 'aktif').length],
                ['ditangguhkan', 'Ditangguhkan', users.filter((u) => u.status === 'ditangguhkan').length],
              ],
              undangan: [
                ['semua', 'Semua', invitations.length],
                ['terbit', 'Terbit', invitations.filter((i) => i.status === 'terbit').length],
                ['draf', 'Draf', invitations.filter((i) => i.status === 'draf').length],
                ['kedaluwarsa', 'Takedown', invitations.filter((i) => i.status === 'kedaluwarsa').length],
              ],
              transaksi: [
                ['semua', 'Semua', orders.length],
                ['lunas', 'Lunas', orders.filter((o) => o.status === 'lunas').length],
                ['menunggu', 'Menunggu', orders.filter((o) => o.status === 'menunggu').length],
                ['gagal', 'Gagal', orders.filter((o) => o.status === 'gagal').length],
              ],
            };
            const statusDot = (tone: 'ok' | 'wait' | 'bad') =>
              tone === 'ok' ? 'bg-[#1E7145]' : tone === 'wait' ? 'bg-[#D9773A]' : 'bg-[#A8968A]';
            const ownerOf = (userId: string) => users.find((u) => u.id === userId);
            const invCount = (userId: string) => invitations.filter((i) => i.ownerId === userId).length;
            const tplName = (id: string) => templates.find((t) => t.id === id || t.slug === id)?.nama || id;
            const toggleUser = safely(async (u: User) => {
              const nextStatus = u.status === 'aktif' ? 'ditangguhkan' : 'aktif';
              await adminData.updateUserStatus(u.id, nextStatus);
              await loadAllAdminData();
              showToast({ judul: `${u.nama} ${nextStatus === 'aktif' ? 'diaktifkan' : 'ditangguhkan'}.`, tipe: 'info' });
            });
            const empty = <p className="p-8 text-center text-[13px] text-[#7A6455]">Tidak ada data yang cocok.</p>;
            const TH = 'py-3 px-3 font-medium';
            const TD = 'py-3 px-3';
            const LINK = 'tap-target text-xs text-[#3B2418] hover:underline cursor-pointer';

            return (
              <div className="space-y-5">
                {/* Sub-tab (Kelola Pengguna: akun & undangan mereka) */}
                {dirSubTab !== 'transaksi' && (
                <div className="flex items-center p-1 rounded-full bg-white border border-[#EBE0D3] text-[13px] w-full sm:w-fit" role="tablist">
                  {([
                    ['pengguna', 'Pengguna', users.length],
                    ['undangan', 'Undangan', invitations.length],
                  ] as Array<[DirectorySubTab, string, number]>).map(([id, label, count]) => (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      aria-selected={dirSubTab === id}
                      onClick={() => {
                        setDirSubTab(id);
                        setDirFilterStatus('semua');
                      }}
                      className={`flex-1 sm:flex-none px-4 h-9 rounded-full transition-colors cursor-pointer whitespace-nowrap ${
                        dirSubTab === id ? 'bg-[#3B2418] text-[#FCF6EE]' : 'text-[#7A6455] hover:text-[#3B2418]'
                      }`}
                    >
                      {label} <span className="opacity-70 tabular-nums">{count}</span>
                    </button>
                  ))}
                </div>
                )}

                {/* Cari + filter status */}
                <div className="flex flex-col lg:flex-row lg:items-center gap-3">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-[#A8968A] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="search"
                      aria-label="Cari data"
                      placeholder={
                        dirSubTab === 'pengguna'
                          ? 'Cari nama atau email'
                          : dirSubTab === 'undangan'
                          ? 'Cari nama mempelai atau slug'
                          : 'Cari ID, paket, atau nama pengguna'
                      }
                      value={dirSearch}
                      onChange={(e) => setDirSearch(e.target.value)}
                      className="w-full h-10 pl-10 pr-4 rounded-full bg-white border border-[#EBE0D3] text-[13px] text-[#2B1A11] placeholder:text-[#A8968A] focus:outline-none focus:border-[#3B2418]/50"
                    />
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {FILTERS[dirSubTab].map(([value, label, count]) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setDirFilterStatus(value)}
                        className={`h-8 px-3 rounded-full text-xs border transition-colors cursor-pointer tabular-nums ${
                          dirFilterStatus === value
                            ? 'border-[#3B2418] bg-[#FCEBDD] text-[#3B2418]'
                            : 'border-[#EBE0D3] bg-white text-[#7A6455] hover:text-[#3B2418]'
                        }`}
                      >
                        {label} {count}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Ringkasan transaksi */}
                {dirSubTab === 'transaksi' && (
                  <p className="text-xs text-[#7A6455]">
                    Lunas <span className="text-[#2B1A11] tabular-nums">{formatRupiah(stats.totalRevenue)}</span>
                    <span className="mx-2 text-[#EBE0D3]">·</span>
                    Menunggu{' '}
                    <span className="text-[#2B1A11] tabular-nums">
                      {formatRupiah(orders.filter((o) => o.status === 'menunggu').reduce((a, o) => a + o.jumlah, 0))}
                    </span>
                  </p>
                )}

                <section className="bg-white rounded-[1.5rem] border border-[#EBE0D3]/80 overflow-hidden">
                  {/* ---------- Pengguna ---------- */}
                  {dirSubTab === 'pengguna' &&
                    (filteredUsers.length === 0 ? empty : (
                      <>
                        <table className="hidden md:table w-full text-left text-[13px]">
                          <thead>
                            <tr className="border-b border-[#EBE0D3]/80 text-[11px] sm:text-[10.5px] uppercase tracking-[0.14em] text-[#7A6455]">
                              <th className={`${TH} pl-6`}>Pengguna</th>
                              <th className={TH}>Peran</th>
                              <th className={TH}>Undangan</th>
                              <th className={TH}>Terdaftar</th>
                              <th className={TH}>Status</th>
                              <th className={`${TH} pr-6 text-right`}>Aksi</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#EBE0D3]/60">
                            {filteredUsers.map((u) => (
                              <tr key={u.id} className="hover:bg-[#FFFDF9]">
                                <td className={`${TD} pl-6`}>
                                  <p className="text-[#2B1A11]">{u.nama}</p>
                                  <p className="text-[11px] text-[#A8968A]">{u.email}</p>
                                </td>
                                <td className={`${TD} text-[11px] uppercase tracking-[0.1em] text-[#7A6455]`}>{u.peran}</td>
                                <td className={`${TD} text-[#7A6455] tabular-nums`}>{invCount(u.id)}</td>
                                <td className={`${TD} text-[#7A6455]`}>{u.dibuatPada ? formatTanggalSingkat(u.dibuatPada) : '-'}</td>
                                <td className={TD}>
                                  <span className="inline-flex items-center gap-1.5 text-[#7A6455]">
                                    <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${statusDot(u.status === 'aktif' ? 'ok' : 'wait')}`} />
                                    {u.status === 'aktif' ? 'Aktif' : 'Ditangguhkan'}
                                  </span>
                                </td>
                                <td className={`${TD} pr-6 text-right whitespace-nowrap`}>
                                  <button type="button" onClick={() => handleCreateResetLink(u)} className={LINK}>
                                    Buat tautan reset sandi
                                  </button>
                                  {u.peran !== 'admin' && (
                                    <button type="button" onClick={() => toggleUser(u)} className={`${LINK} ml-4`}>
                                      {u.status === 'aktif' ? 'Tangguhkan' : 'Aktifkan'}
                                    </button>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        <ul className="md:hidden divide-y divide-[#EBE0D3]/60">
                          {filteredUsers.map((u) => (
                            <li key={u.id} className="flex items-center gap-3 px-4 py-3">
                              <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${statusDot(u.status === 'aktif' ? 'ok' : 'wait')}`} />
                              <div className="flex-1 min-w-0">
                                <p className="text-[13px] text-[#2B1A11] truncate">{u.nama}</p>
                                <p className="text-[11px] text-[#A8968A] truncate">{u.email}</p>
                              </div>
                              <div className="flex flex-col items-end gap-1 shrink-0">
                                {u.peran !== 'admin' ? (
                                  <button type="button" onClick={() => toggleUser(u)} className={LINK}>
                                    {u.status === 'aktif' ? 'Tangguhkan' : 'Aktifkan'}
                                  </button>
                                ) : (
                                  <span className="text-[11px] sm:text-[10px] uppercase tracking-[0.1em] text-[#A8968A]">Admin</span>
                                )}
                                <button type="button" onClick={() => handleCreateResetLink(u)} className={LINK}>
                                  Tautan reset sandi
                                </button>
                              </div>
                            </li>
                          ))}
                        </ul>
                      </>
                    ))}

                  {/* ---------- Undangan ---------- */}
                  {dirSubTab === 'undangan' &&
                    (filteredInvitations.length === 0 ? empty : (
                      <>
                        <table className="hidden md:table w-full text-left text-[13px]">
                          <thead>
                            <tr className="border-b border-[#EBE0D3]/80 text-[11px] sm:text-[10.5px] uppercase tracking-[0.14em] text-[#7A6455]">
                              <th className={`${TH} pl-6`}>Mempelai</th>
                              <th className={TH}>Template</th>
                              <th className={TH}>Acara</th>
                              <th className={TH}>Status</th>
                              <th className={`${TH} pr-6 text-right`}>Aksi</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#EBE0D3]/60">
                            {filteredInvitations.map((inv) => {
                              const coupleTitle = `${inv.config.mempelai.wanita.namaPanggilan} & ${inv.config.mempelai.pria.namaPanggilan}`;
                              return (
                                <tr key={inv.id} className="hover:bg-[#FFFDF9]">
                                  <td className={`${TD} pl-6`}>
                                    <p className="text-[#2B1A11]">{coupleTitle}</p>
                                    <p className="text-[11px] text-[#A8968A] font-mono">/u/{inv.slug}</p>
                                  </td>
                                  <td className={`${TD} text-[#7A6455]`}>{tplName(inv.templateId)}</td>
                                  <td className={`${TD} text-[#7A6455]`}>{formatTanggalSingkat(inv.tanggalAcara)}</td>
                                  <td className={TD}>
                                    <span className="inline-flex items-center gap-1.5 text-[#7A6455] capitalize">
                                      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${statusDot(inv.status === 'terbit' ? 'ok' : inv.status === 'draf' ? 'wait' : 'bad')}`} />
                                      {inv.status === 'kedaluwarsa' ? 'Takedown' : inv.status}
                                    </span>
                                  </td>
                                  <td className={`${TD} pr-6 text-right whitespace-nowrap`}>
                                    <Link to={`/u/${inv.slug}`} className={LINK}>Lihat</Link>
                                    {inv.status !== 'kedaluwarsa' && (
                                      <button
                                        type="button"
                                        onClick={() => setTakedownTarget({ invitationId: inv.id, invitationTitle: coupleTitle })}
                                        className="tap-target ml-4 text-xs text-[#7A6455] hover:text-[#3B2418] hover:underline cursor-pointer"
                                      >
                                        Takedown
                                      </button>
                                    )}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                        <ul className="md:hidden divide-y divide-[#EBE0D3]/60">
                          {filteredInvitations.map((inv) => {
                            const coupleTitle = `${inv.config.mempelai.wanita.namaPanggilan} & ${inv.config.mempelai.pria.namaPanggilan}`;
                            return (
                              <li key={inv.id} className="flex items-center gap-3 px-4 py-3">
                                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${statusDot(inv.status === 'terbit' ? 'ok' : inv.status === 'draf' ? 'wait' : 'bad')}`} />
                                <div className="flex-1 min-w-0">
                                  <p className="text-[13px] text-[#2B1A11] truncate">{coupleTitle}</p>
                                  <p className="text-[11px] text-[#A8968A] truncate">
                                    {tplName(inv.templateId)} · {formatTanggalSingkat(inv.tanggalAcara)}
                                  </p>
                                </div>
                                <Link to={`/u/${inv.slug}`} className={`${LINK} shrink-0`}>Lihat</Link>
                              </li>
                            );
                          })}
                        </ul>
                      </>
                    ))}

                  {/* ---------- Transaksi ---------- */}
                  {dirSubTab === 'transaksi' &&
                    (filteredOrders.length === 0 ? empty : (
                      <>
                        <table className="hidden md:table w-full text-left text-[13px]">
                          <thead>
                            <tr className="border-b border-[#EBE0D3]/80 text-[11px] sm:text-[10.5px] uppercase tracking-[0.14em] text-[#7A6455]">
                              <th className={`${TH} pl-6`}>Pengguna</th>
                              <th className={TH}>Paket</th>
                              <th className={TH}>Metode</th>
                              <th className={TH}>Tanggal</th>
                              <th className={`${TH} text-right`}>Nominal</th>
                              <th className={TH}>Status</th>
                              <th className={`${TH} pr-6 text-right`}>Aksi</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#EBE0D3]/60">
                            {filteredOrders.map((ord) => (
                              <tr key={ord.id} className="hover:bg-[#FFFDF9]">
                                <td className={`${TD} pl-6`}>
                                  <p className="text-[#2B1A11]">{ownerOf(ord.userId)?.nama || 'Pengguna dihapus'}</p>
                                  <p className="text-[11px] text-[#A8968A]" title={`ID transaksi: ${ord.id}`}>
                                    {orderInvitationLabel(ord)}
                                  </p>
                                </td>
                                <td className={`${TD} text-[11px] uppercase tracking-[0.1em] text-[#7A6455]`}>{ord.planId}</td>
                                <td className={`${TD} text-[#7A6455]`}>{ord.metode}</td>
                                <td className={`${TD} text-[#7A6455]`}>{formatTanggalSingkat(ord.waktu)}</td>
                                <td className={`${TD} text-right text-[#2B1A11] tabular-nums`}>{formatRupiah(ord.jumlah)}</td>
                                <td className={TD}>
                                  <span className="inline-flex items-center gap-1.5 text-[#7A6455]">
                                    <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${statusDot(ord.status === 'lunas' ? 'ok' : ord.status === 'menunggu' ? 'wait' : 'bad')}`} />
                                    {orderStatusLabel(ord)}
                                  </span>
                                </td>
                                <td className={`${TD} pr-6 text-right whitespace-nowrap`}>
                                  {ord.status === 'menunggu' ? (
                                    <>
                                      <button type="button" onClick={() => handleVerifyOrder(ord, true)} className={LINK}>
                                        Tandai lunas
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleVerifyOrder(ord, false)}
                                        className="tap-target ml-4 text-xs text-[#7A6455] hover:text-[#3B2418] hover:underline cursor-pointer"
                                      >
                                        Tolak
                                      </button>
                                    </>
                                  ) : (
                                    <span className="text-xs text-[#A8968A]">—</span>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        <ul className="md:hidden divide-y divide-[#EBE0D3]/60">
                          {filteredOrders.map((ord) => (
                            <li key={ord.id} className="flex items-center gap-3 px-4 py-3">
                              <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${statusDot(ord.status === 'lunas' ? 'ok' : ord.status === 'menunggu' ? 'wait' : 'bad')}`} />
                              <div className="flex-1 min-w-0">
                                <p className="text-[13px] text-[#2B1A11] truncate">{ownerOf(ord.userId)?.nama || 'Pengguna dihapus'}</p>
                                <p className="text-[11px] text-[#7A6455] truncate">{orderInvitationLabel(ord)}</p>
                                <p className="text-[11px] text-[#A8968A] truncate uppercase tracking-[0.06em]">
                                  {ord.planId} · {ord.metode}
                                </p>
                              </div>
                              <div className="text-right shrink-0">
                                <p className="text-[13px] text-[#2B1A11] tabular-nums">{formatRupiah(ord.jumlah)}</p>
                                {ord.status === 'menunggu' ? (
                                  <span className="inline-flex gap-3">
                                    <button type="button" onClick={() => handleVerifyOrder(ord, true)} className={LINK}>Lunas</button>
                                    <button type="button" onClick={() => handleVerifyOrder(ord, false)} className="tap-target text-xs text-[#7A6455] hover:underline cursor-pointer">Tolak</button>
                                  </span>
                                ) : (
                                  <p className="text-[11px] text-[#A8968A]">{orderStatusLabel(ord)}</p>
                                )}
                              </div>
                            </li>
                          ))}
                        </ul>
                      </>
                    ))}
                </section>
              </div>
            );
          })()}

          {/* TAB 5: BANTUAN — tiket pengguna + moderasi laporan & ucapan */}
          {activeTab === 'bantuan' && (
            <AdminSupportPanel ticketId={ticketId} onOpenTicket={openTicket} onCountChange={onTicketCount} />
          )}
          {activeTab === 'bantuan' && (() => {
            const visibleWishes = allWishes.filter((w) =>
              wishFilter === 'semua' ? true : wishFilter === 'tampil' ? w.tampil : !w.tampil
            );
            const shownWishes = showAllWishes ? visibleWishes : visibleWishes.slice(0, 8);
            const toggleWish = safely(async (w: (typeof allWishes)[number]) => {
              await adminData.hideWish(w.id, !w.tampil);
              await loadAllAdminData();
              showToast({ judul: w.tampil ? 'Ucapan disembunyikan.' : 'Ucapan ditampilkan kembali.', tipe: 'info' });
            });
            const pill = (active: boolean) =>
              `h-8 px-3 rounded-full text-xs border transition-colors cursor-pointer tabular-nums ${
                active
                  ? 'border-[#3B2418] bg-[#FCEBDD] text-[#3B2418]'
                  : 'border-[#EBE0D3] bg-white text-[#7A6455] hover:text-[#3B2418]'
              }`;
            const LINK = 'tap-target text-xs text-[#3B2418] hover:underline cursor-pointer';
            const MUTED_LINK = 'tap-target text-xs text-[#7A6455] hover:text-[#3B2418] hover:underline cursor-pointer';

            return (
              <div className="space-y-6">
                {/* ---------- Antrean laporan ---------- */}
                <section className="bg-white rounded-[1.5rem] border border-[#EBE0D3]/80 overflow-hidden">
                  <div className="px-5 sm:px-6 pt-5 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <h2 className="type-section text-[#2B1A11]">Laporan</h2>
                    <div className="flex flex-wrap gap-1.5">
                      {([
                        ['menunggu', 'Menunggu'],
                        ['ditindak', 'Ditindak'],
                        ['diabaikan', 'Diabaikan'],
                        ['semua', 'Semua'],
                      ] as const).map(([st, label]) => (
                        <button key={st} type="button" onClick={() => setModFilter(st)} className={pill(modFilter === st)}>
                          {label} {st === 'semua' ? reports.length : reports.filter((r) => r.status === st).length}
                        </button>
                      ))}
                    </div>
                  </div>

                  {filteredReports.length === 0 ? (
                    <p className="px-6 pb-8 pt-2 text-center text-[13px] text-[#7A6455]">
                      {modFilter === 'menunggu' ? 'Semua laporan sudah ditinjau.' : 'Tidak ada laporan.'}
                    </p>
                  ) : (
                    <ul className="divide-y divide-[#EBE0D3]/60 border-t border-[#EBE0D3]/80">
                      {filteredReports.map((rep) => (
                        <li key={rep.id} className="px-5 sm:px-6 py-4 flex flex-col md:flex-row md:items-start gap-3 md:gap-6">
                          <div className="flex-1 min-w-0 space-y-1">
                            <div className="flex items-center gap-2 text-[11px] sm:text-[10.5px] uppercase tracking-[0.12em]">
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  rep.status === 'menunggu'
                                    ? 'bg-[#D9773A]'
                                    : rep.status === 'ditindak'
                                    ? 'bg-[#1E7145]'
                                    : 'bg-[#A8968A]'
                                }`}
                              />
                              <span className="text-[#3B2418]/80">{rep.tipe}</span>
                              <span className="text-[#A8968A] normal-case tracking-normal text-[11px]">
                                {rep.pelapor} · {formatTanggalSingkat(rep.waktu)}
                              </span>
                            </div>
                            <p className="text-[13px] text-[#2B1A11]">{rep.targetRingkasan}</p>
                            <p className="text-xs text-[#7A6455]">{rep.alasan}</p>
                            {rep.catatanTindakan && (
                              <p className="text-xs text-[#A8968A] italic">Catatan: {rep.catatanTindakan}</p>
                            )}
                          </div>

                          {rep.status === 'menunggu' && (
                            <div className="flex items-center gap-4 shrink-0 md:pt-5">
                              {rep.tipe === 'ucapan' && (
                                <button type="button" onClick={() => handleHideReportedWish(rep)} className={LINK}>
                                  Sembunyikan
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  setTakedownTarget({
                                    invitationId: rep.tipe === 'undangan' ? rep.targetId : 'inv-laras-bima',
                                    invitationTitle: rep.targetRingkasan,
                                    reportId: rep.id,
                                  })
                                }
                                className={LINK}
                              >
                                Takedown
                              </button>
                              <button type="button" onClick={() => handleIgnoreReport(rep)} className={MUTED_LINK}>
                                Abaikan
                              </button>
                            </div>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </section>

                {/* ---------- Ucapan tamu ---------- */}
                <section className="bg-white rounded-[1.5rem] border border-[#EBE0D3]/80 overflow-hidden">
                  <div className="px-5 sm:px-6 pt-5 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <h2 className="type-section text-[#2B1A11]">Ucapan Tamu</h2>
                    <div className="flex flex-wrap gap-1.5">
                      {([
                        ['semua', 'Semua', allWishes.length],
                        ['tampil', 'Tampil', allWishes.filter((w) => w.tampil).length],
                        ['disembunyikan', 'Disembunyikan', allWishes.filter((w) => !w.tampil).length],
                      ] as const).map(([key, label, count]) => (
                        <button key={key} type="button" onClick={() => setWishFilter(key)} className={pill(wishFilter === key)}>
                          {label} {count}
                        </button>
                      ))}
                    </div>
                  </div>

                  {visibleWishes.length === 0 ? (
                    <p className="px-6 pb-8 pt-2 text-center text-[13px] text-[#7A6455]">Tidak ada ucapan.</p>
                  ) : (
                    <ul className="divide-y divide-[#EBE0D3]/60 border-t border-[#EBE0D3]/80">
                      {shownWishes.map((w) => (
                        <li key={w.id} className={`px-5 sm:px-6 py-3 flex items-center gap-4 ${w.tampil ? '' : 'opacity-60'}`}>
                          <div className="flex-1 min-w-0">
                            <p className="text-[13px] text-[#2B1A11] truncate">
                              {w.nama}
                              {w.invitationSlug && (
                                <span className="ml-2 text-[11px] text-[#A8968A] font-mono">/u/{w.invitationSlug}</span>
                              )}
                            </p>
                            <p className="text-xs text-[#7A6455] line-clamp-1">{w.isi}</p>
                          </div>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={w.tampil}
                            aria-label={`${w.tampil ? 'Sembunyikan' : 'Tampilkan'} ucapan dari ${w.nama}`}
                            title={w.tampil ? 'Tampil' : 'Disembunyikan'}
                            onClick={() => toggleWish(w)}
                            className={`relative w-9 h-5 rounded-full transition-colors cursor-pointer shrink-0 ${
                              w.tampil ? 'bg-[#3B2418]' : 'bg-[#EBE0D3]'
                            }`}
                          >
                            <span
                              className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${
                                w.tampil ? 'left-[18px]' : 'left-0.5'
                              }`}
                            />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                  {visibleWishes.length > 8 && (
                    <div className="border-t border-[#EBE0D3]/80 px-6 py-3 text-center">
                      <button type="button" onClick={() => setShowAllWishes((v) => !v)} className={LINK}>
                        {showAllWishes ? 'Tampilkan lebih sedikit' : `Lihat semua (${visibleWishes.length})`}
                      </button>
                    </div>
                  )}
                </section>
              </div>
            );
          })()}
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
          <Input label="Nama Paket" value={planNama} maxLength={40} onChange={(e) => setPlanNama(e.target.value)} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Harga Jual (Rp)"
              type="number"
              min={0}
              value={planHarga}
              onChange={(e) => setPlanHarga(e.target.value)}
            />
            <Input
              label="Harga Coret / Asli (Rp)"
              type="number"
              min={0}
              value={planHargaCoret}
              onChange={(e) => setPlanHargaCoret(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Maksimal Foto Galeri"
              type="number"
              min={1}
              value={planMaksFoto}
              onChange={(e) => setPlanMaksFoto(e.target.value)}
            />
            <Input
              label="Masa Aktif"
              value={planMasaAktif}
              onChange={(e) => setPlanMasaAktif(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
            <Input
              label="Batas Tamu"
              type="number"
              min={1}
              value={planTamu}
              disabled={planTamuUnlimited}
              onChange={(e) => setPlanTamu(e.target.value)}
            />
            <label className="flex items-center gap-2 text-sm text-stone-800 h-11 cursor-pointer">
              <input
                type="checkbox"
                checked={planTamuUnlimited}
                onChange={(e) => setPlanTamuUnlimited(e.target.checked)}
                className="h-4 w-4 accent-[#3B2418]"
              />
              Tamu tak terbatas
            </label>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-stone-800">Fitur Paket</span>
              <button
                type="button"
                onClick={() => setPlanFitur((f) => [...f, { nama: '', termasuk: true }])}
                disabled={planFitur.length >= 30}
                className="text-xs font-semibold text-[#3B2418] hover:underline cursor-pointer disabled:opacity-40 flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Tambah fitur
              </button>
            </div>
            <ul className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
              {planFitur.map((f, i) => (
                <li key={i} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={f.termasuk}
                    aria-label="Termasuk dalam paket"
                    title="Termasuk dalam paket"
                    onChange={(e) => setPlanFitur((arr) => arr.map((x, j) => (j === i ? { ...x, termasuk: e.target.checked } : x)))}
                    className="h-4 w-4 accent-[#3B2418] shrink-0"
                  />
                  <input
                    value={f.nama}
                    maxLength={120}
                    aria-label={`Nama fitur ${i + 1}`}
                    placeholder="Nama fitur"
                    onChange={(e) => setPlanFitur((arr) => arr.map((x, j) => (j === i ? { ...x, nama: e.target.value } : x)))}
                    className={`flex-1 h-9 px-3 rounded-xl border border-stone-300 text-[13px] focus:outline-none focus:ring-2 focus:ring-amber-700 ${f.termasuk ? 'text-stone-900' : 'text-stone-400 line-through'}`}
                  />
                  <button
                    type="button"
                    aria-label={`Hapus fitur ${f.nama || i + 1}`}
                    onClick={() => setPlanFitur((arr) => arr.filter((_, j) => j !== i))}
                    className="h-9 w-9 grid place-items-center rounded-xl text-[#7A6455] hover:bg-[#FCEBDD] cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>
            <p className="text-[11px] text-stone-500">Centang = termasuk; tanpa centang = ditampilkan dicoret.</p>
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
          <div className="grid sm:grid-cols-2 gap-2">
            <label className="flex items-start gap-2 rounded-2xl border border-stone-200 p-3 cursor-pointer">
              <input type="checkbox" checked={planAktif} onChange={(e) => setPlanAktif(e.target.checked)} className="h-4 w-4 mt-0.5 accent-[#3B2418]" />
              <span className="text-[13px] text-stone-800">
                <span className="font-semibold flex items-center gap-1.5">
                  {planAktif ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />} Tampilkan paket
                </span>
                <span className="block text-[11.5px] text-stone-500">Muncul di beranda dan halaman pengguna.</span>
              </span>
            </label>
            <label className="flex items-start gap-2 rounded-2xl border border-stone-200 p-3 cursor-pointer">
              <input type="checkbox" checked={planPopuler} onChange={(e) => setPlanPopuler(e.target.checked)} className="h-4 w-4 mt-0.5 accent-[#3B2418]" />
              <span className="text-[13px] text-stone-800">
                <span className="font-semibold">Tandai Rekomendasi</span>
                <span className="block text-[11.5px] text-stone-500">Hanya satu paket yang bisa direkomendasikan.</span>
              </span>
            </label>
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
              <p className="font-medium">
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

      {/* MODAL TAUTAN RESET KATA SANDI */}
      <Modal
        open={Boolean(resetLinkState)}
        onClose={() => setResetLinkState(null)}
        judul="Tautan Reset Kata Sandi"
        deskripsi={resetLinkState ? `Untuk ${resetLinkState.user.nama} (${resetLinkState.user.email})` : undefined}
        ukuran="md"
      >
        {resetLinkState && (
          <div className="space-y-4 text-sm">
            {resetLinkState.loading ? (
              <p className="text-[#7A6455]" aria-live="polite">Membuat tautan…</p>
            ) : resetLinkState.error ? (
              <p role="alert" className="text-rose-700">{resetLinkState.error}</p>
            ) : resetLinkState.url ? (
              <>
                <p className="text-[#7A6455] text-xs">
                  Kirim tautan ini ke pengguna secara pribadi (mis. lewat WhatsApp). Tautan hanya bisa dipakai
                  sekali; setelah dipakai, semua sesi lama pengguna akan keluar.
                </p>
                <div className="flex items-stretch gap-2">
                  <input
                    readOnly
                    value={resetLinkState.url}
                    aria-label="Tautan reset kata sandi"
                    onFocus={(e) => e.currentTarget.select()}
                    className="flex-1 min-w-0 rounded-xl bg-[#FFFDF9] border border-[#EBE0D3] px-3 py-2 text-xs font-mono text-[#2B1A11]"
                  />
                  <Button
                    type="button"
                    size="sm"
                    onClick={async () => {
                      const ok = await salinTeks(resetLinkState.url || '');
                      showToast({
                        judul: ok ? 'Tautan reset disalin.' : 'Gagal menyalin. Salin manual dari kolom tautan.',
                        tipe: ok ? 'success' : 'error',
                      });
                    }}
                  >
                    Salin
                  </Button>
                </div>
                {resetLinkState.berlakuSampai && (
                  <p className="text-xs text-[#7A6455]">
                    Berlaku sampai{' '}
                    <strong className="text-[#2B1A11]">
                      {new Date(resetLinkState.berlakuSampai).toLocaleString('id-ID', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </strong>
                  </p>
                )}
              </>
            ) : null}
            <div className="flex justify-end pt-2 border-t border-stone-200">
              <Button type="button" variant="ghost" onClick={() => setResetLinkState(null)}>
                Tutup
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
export default AdminPage;
