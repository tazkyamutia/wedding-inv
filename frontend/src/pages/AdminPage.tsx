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
  AlertTriangle,
  Mail,
  TicketPercent,
  Pencil,
  KeyRound,
  Shuffle,
} from 'lucide-react';
import {
  AlertDialog,
  Button,
  Drawer,
  Input,
  Modal,
  Select,
  useToast,
} from '../components/ui';
import {
  dataLayer,
  PromoCodeRecord,
} from '../lib/dataLayer';
import { adminData } from '../lib/adminApi';
import { planTierOf } from '../data/plans';
import {
  Invitation,
  Order,
  Plan,
  PlanTier,
  Template,
  TemplateCategory,
  User,
  UserRole,
  UserStatus,
} from '../types';
import { formatRupiah, formatTanggalSingkat } from '../lib/date';
import { BrandLogo } from '../legacy/components/BrandLogo';
import { SidebarToggle } from '../components/ui/SidebarToggle';
import { useSidebarCollapsed } from '../lib/useSidebarCollapsed';
import { TemplateThumb } from '../components/marketing/DesignShowcase';
import { NotificationBell } from '../components/system/NotificationBell';
import { AdminSupportPanel } from '../components/support/AdminSupportPanel';
import { supportApi } from '../lib/supportApi';
import { AdminProfileMenu } from '../components/admin/AdminProfileMenu';
import { PaymentSettingsPanel } from '../components/admin/PaymentSettingsPanel';
import { AdminDashboard } from '../components/admin/AdminDashboard';

type AdminTab = 'statistik' | 'template' | 'paket' | 'promo' | 'direktori' | 'pembayaran' | 'bantuan';
/** Menu sidebar admin. "pengguna", "undangan" & "transaksi" sama-sama memakai tab direktori. */
type AdminMenu = 'dashboard' | 'paket' | 'promo' | 'template' | 'pengguna' | 'undangan' | 'transaksi' | 'pembayaran' | 'bantuan';
const ADMIN_MENUS: AdminMenu[] = ['dashboard', 'paket', 'promo', 'template', 'pengguna', 'undangan', 'transaksi', 'pembayaran', 'bantuan'];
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
  const [sidebarCollapsed, toggleSidebar] = useSidebarCollapsed('undangin_sidebar_admin');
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
    const [tpls, plns, usrs, invs, ords, prms] = await Promise.all([
      adminData.getTemplates(),
      adminData.getPlans(),
      adminData.listUsers(),
      adminData.listInvitations(),
      adminData.listOrders(),
      adminData.listPromoCodes(),
    ]);
    setTemplates(tpls);
    setPlans(plns);
    setUsers(usrs);
    setInvitations(invs);
    setOrders(ords);
    setPromos(prms);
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
      suspendedUsers,
      recentOrders,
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

  // --- 3. PAKET & HARGA ---
  const TINGKAT_OPTIONS: { label: string; value: PlanTier }[] = [
    { label: 'Basic', value: 'basic' },
    { label: 'Premium', value: 'premium' },
    { label: 'Eksklusif', value: 'eksklusif' },
  ];
  const tingkatLabel = (t: PlanTier) => TINGKAT_OPTIONS.find((o) => o.value === t)?.label || t;
  const [editingPlan, setEditingPlan] = useState<Plan | null>(null);
  /** true = modal paket sedang menambah paket baru (bukan mengubah). */
  const [planIsNew, setPlanIsNew] = useState(false);
  const [planTingkat, setPlanTingkat] = useState<PlanTier>('basic');
  const [deletePlanTarget, setDeletePlanTarget] = useState<Plan | null>(null);
  const [deletePlanBusy, setDeletePlanBusy] = useState(false);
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

  const openEditPlan = (plan: Plan) => {
    setPlanIsNew(false);
    setPlanTingkat(planTierOf(plan));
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

  const openCreatePlan = () => {
    openEditPlan({
      id: '',
      nama: '',
      deskripsi: '',
      harga: 0,
      hargaCoret: 0,
      populer: false,
      aktif: true,
      batas: { tamu: 100, foto: 10, masaAktif: '6 Bulan' },
      fitur: [{ nama: '', termasuk: true }],
    });
    setPlanTingkat('basic');
    setPlanIsNew(true);
  };

  const handleSavePlan = safely(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPlan) return;
    const nama = planNama.trim();
    if (!nama) throw new Error('Nama paket wajib diisi.');
    const updated: Plan = {
      ...editingPlan,
      tingkat: planTingkat,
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
    if (planIsNew) {
      const { id: _id, ...baru } = updated;
      await adminData.createPlan(baru);
    } else {
      await adminData.savePlan(updated);
    }
    await loadAllAdminData();
    setEditingPlan(null);
    showToast({ judul: `Paket ${updated.nama} berhasil ${planIsNew ? 'ditambahkan' : 'diperbarui'}.`, tipe: 'success' });
  });

  const handleDeletePlan = async () => {
    if (!deletePlanTarget) return;
    setDeletePlanBusy(true);
    try {
      await adminData.deletePlan(deletePlanTarget.id);
      setPlans((prev) => prev.filter((p) => p.id !== deletePlanTarget.id));
      showToast({ judul: `Paket ${deletePlanTarget.nama} dihapus.`, tipe: 'success' });
      setDeletePlanTarget(null);
      setEditingPlan(null);
    } catch (err) {
      showToast({ judul: err instanceof Error ? err.message : 'Paket gagal dihapus.', tipe: 'error' });
    } finally {
      setDeletePlanBusy(false);
    }
  };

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

  // --- KODE PROMO ---
  const [promoForm, setPromoForm] = useState<{
    original?: PromoCodeRecord;
    kode: string;
    diskon: string;
    deskripsi: string;
    batasPakai: string;
    aktif: boolean;
  } | null>(null);
  const [promoFormError, setPromoFormError] = useState('');
  const [promoSaving, setPromoSaving] = useState(false);
  const [deletePromoTarget, setDeletePromoTarget] = useState<PromoCodeRecord | null>(null);
  const [deletePromoBusy, setDeletePromoBusy] = useState(false);

  /** Jumlah pemakaian kode promo pada transaksi lunas. */
  const promoUsage = (kode: string) => orders.filter((o) => o.status === 'lunas' && o.kodePromo === kode).length;

  const openPromoForm = (promo?: PromoCodeRecord) => {
    setPromoFormError('');
    setPromoForm({
      original: promo,
      kode: promo?.kode || '',
      diskon: String(promo?.diskonPersen ?? 10),
      deskripsi: promo?.deskripsi || '',
      batasPakai: promo?.batasPakai ? String(promo.batasPakai) : '',
      aktif: promo ? promo.aktif : true,
    });
  };

  const handleSavePromo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoForm) return;
    const kode = promoForm.kode.trim().toUpperCase();
    const diskon = Number(promoForm.diskon);
    const batas = promoForm.batasPakai.trim() ? Number(promoForm.batasPakai) : 0;
    if (!/^[A-Z0-9_-]{3,30}$/.test(kode)) return setPromoFormError('Kode 3–30 karakter: huruf, angka, - atau _.');
    if (!Number.isInteger(diskon) || diskon < 1 || diskon > 100) return setPromoFormError('Diskon harus bilangan bulat 1–100%.');
    if (!Number.isInteger(batas) || batas < 0) return setPromoFormError('Batas pemakaian harus bilangan bulat (kosongkan bila tanpa batas).');
    const promo: PromoCodeRecord = {
      kode,
      diskonPersen: diskon,
      deskripsi: promoForm.deskripsi.trim() || `Potongan ${diskon}%`,
      aktif: promoForm.aktif,
      ...(batas > 0 ? { batasPakai: batas } : {}),
    };
    setPromoSaving(true);
    setPromoFormError('');
    try {
      if (promoForm.original) await adminData.savePromoCode(promo);
      else await adminData.createPromoCode(promo);
      await loadAllAdminData();
      showToast({ judul: `Kode promo ${kode} ${promoForm.original ? 'diperbarui' : 'ditambahkan'}.`, tipe: 'success' });
      setPromoForm(null);
    } catch (err) {
      setPromoFormError(err instanceof Error ? err.message : 'Kode promo gagal disimpan.');
    } finally {
      setPromoSaving(false);
    }
  };

  const handleDeletePromo = async () => {
    if (!deletePromoTarget) return;
    setDeletePromoBusy(true);
    try {
      await adminData.deletePromoCode(deletePromoTarget.kode);
      setPromos((prev) => prev.filter((p) => p.kode !== deletePromoTarget.kode));
      showToast({ judul: `Kode promo ${deletePromoTarget.kode} dihapus.`, tipe: 'success' });
      setDeletePromoTarget(null);
    } catch (err) {
      showToast({ judul: err instanceof Error ? err.message : 'Kode promo gagal dihapus.', tipe: 'error' });
    } finally {
      setDeletePromoBusy(false);
    }
  };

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
    activeTab === 'statistik' ? 'dashboard' : activeTab === 'direktori' ? dirSubTab : activeTab;

  const goMenu = (menu: AdminMenu) => {
    if (menu === 'dashboard') setActiveTab('statistik');
    else if (menu === 'pengguna' || menu === 'undangan' || menu === 'transaksi') openDirectory(menu);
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
  // --- Tambah / ubah / hapus pengguna ---
  const me = dataLayer.getSessionSync();
  type UserForm = {
    original?: User;
    nama: string;
    email: string;
    whatsapp: string;
    peran: UserRole;
    status: UserStatus;
    password: string;
  };
  const [userForm, setUserForm] = useState<UserForm | null>(null);
  const [userFormError, setUserFormError] = useState('');
  const [userFormSaving, setUserFormSaving] = useState(false);
  const [showUserPw, setShowUserPw] = useState(false);

  /** Kata sandi acak 14 karakter (tanpa huruf mirip seperti l/1/O/0) dari crypto.getRandomValues. */
  const generatePassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
    const bytes = new Uint32Array(14);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => chars[b % chars.length]).join('');
  };

  const openUserForm = (u?: User) => {
    setUserFormError('');
    setShowUserPw(false);
    setUserForm(
      u
        ? { original: u, nama: u.nama, email: u.email, whatsapp: u.whatsapp || '', peran: u.peran, status: u.status, password: '' }
        : { nama: '', email: '', whatsapp: '', peran: 'pasangan', status: 'aktif', password: '' }
    );
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userForm || userFormSaving) return;
    const nama = userForm.nama.trim();
    const email = userForm.email.trim().toLowerCase();
    const whatsapp = userForm.whatsapp.trim();
    if (!nama || !email) return setUserFormError('Nama dan email wajib diisi.');
    setUserFormSaving(true);
    setUserFormError('');
    try {
      const o = userForm.original;
      if (o) {
        // Kirim hanya field yang berubah.
        const patch: Parameters<typeof adminData.updateUser>[1] = {};
        if (nama !== o.nama) patch.nama = nama;
        if (email !== o.email) patch.email = email;
        if (whatsapp !== (o.whatsapp || '')) patch.whatsapp = whatsapp;
        if (userForm.peran !== o.peran) patch.peran = userForm.peran;
        if (userForm.status !== o.status) patch.status = userForm.status;
        const newPassword = userForm.password;
        if (newPassword && newPassword.length < 8) {
          setUserFormSaving(false);
          return setUserFormError('Kata sandi baru minimal 8 karakter.');
        }
        if (Object.keys(patch).length > 0) await adminData.updateUser(o.id, patch);
        if (newPassword) {
          await adminData.resetUserPassword(o.id, newPassword);
          showToast({
            judul: `Kata sandi ${nama} diatur ulang.`,
            deskripsi: 'Sampaikan kata sandi baru secara pribadi. Pengguna sudah dikeluarkan dari semua perangkat.',
            tipe: 'success',
          });
        } else {
          showToast({ judul: `Data ${nama} disimpan.`, tipe: 'success' });
        }
      } else {
        if (userForm.password.length < 8) {
          setUserFormSaving(false);
          return setUserFormError('Kata sandi awal minimal 8 karakter.');
        }
        await adminData.createUser({
          nama,
          email,
          password: userForm.password,
          peran: userForm.peran,
          ...(whatsapp ? { whatsapp } : {}),
        });
        showToast({ judul: `Pengguna ${nama} ditambahkan.`, tipe: 'success' });
      }
      await loadAllAdminData();
      setUserForm(null);
    } catch (err) {
      setUserFormError(err instanceof Error ? err.message : 'Gagal menyimpan pengguna. Coba lagi.');
    } finally {
      setUserFormSaving(false);
    }
  };

  const [deleteUserTarget, setDeleteUserTarget] = useState<User | null>(null);
  const [deleteUserError, setDeleteUserError] = useState('');
  const [deleteUserBusy, setDeleteUserBusy] = useState(false);

  const openDeleteUser = (u: User) => {
    setDeleteUserError('');
    setDeleteUserTarget(u);
  };

  const handleDeleteUser = async () => {
    if (!deleteUserTarget || deleteUserBusy) return;
    setDeleteUserBusy(true);
    setDeleteUserError('');
    try {
      await adminData.deleteUser(deleteUserTarget.id);
      showToast({ judul: `${deleteUserTarget.nama} dihapus.`, tipe: 'info' });
      setDeleteUserTarget(null);
      await loadAllAdminData();
    } catch (err) {
      setDeleteUserError(err instanceof Error ? err.message : 'Gagal menghapus pengguna. Coba lagi.');
    } finally {
      setDeleteUserBusy(false);
    }
  };

  const [takedownTarget, setTakedownTarget] = useState<{
    invitationId: string;
    invitationTitle: string;
    reportId?: string;
  } | null>(null);
  const [takedownReason, setTakedownReason] = useState('');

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

  const handleLogout = async () => {
    await dataLayer.logout();
    showToast({ judul: 'Anda telah keluar dari sesi Admin.', tipe: 'info' });
    navigate('/');
  };

  const navItems: { id: AdminMenu; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'paket', label: 'Kelola Paket', icon: <CreditCard className="w-4 h-4" /> },
    { id: 'promo', label: 'Kode Promo', icon: <TicketPercent className="w-4 h-4" /> },
    { id: 'template', label: 'Kelola Template', icon: <LayoutGrid className="w-4 h-4" /> },
    { id: 'pengguna', label: 'Kelola Pengguna', icon: <Users className="w-4 h-4" /> },
    { id: 'undangan', label: 'Kelola Undangan', icon: <Mail className="w-4 h-4" /> },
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
      badge: openTickets,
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
    ...(activeMenu === 'bantuan' && ticketId ? [{ label: `Tiket #${ticketId.replace(/^tkt-/, '').toUpperCase()}` }] : []),
  ];

  /** Sidebar penuh, atau hanya ikon saat dilipat (desktop). Di laci ponsel selalu penuh. */
  const renderSidebarContent = (mini: boolean) => (
    <div className="flex flex-col h-full justify-between">
      <div className="space-y-6">
        <div className={mini ? 'flex justify-center' : 'px-3 space-y-1'}>
          <Link to="/admin" className="flex items-center gap-2.5" title={mini ? 'Panel Admin' : undefined}>
            <BrandLogo size="sm" variant="light" withTagline={false} iconOnly={mini} />
          </Link>
          {!mini && (
            <span className="block text-[11px] sm:text-[10px] uppercase tracking-[0.14em] text-[#C4652A]">Panel Admin</span>
          )}
        </div>

        <nav aria-label="Menu Admin" className="space-y-1">
          {navItems.map((item) => {
            const isActive = activeMenu === item.id;
            const hasBadge = item.badge !== undefined && item.badge > 0;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => goMenuFromNav(item.id)}
                title={mini ? (hasBadge ? `${item.label} (${item.badge})` : item.label) : undefined}
                aria-current={isActive ? 'page' : undefined}
                className={`relative w-full min-h-[42px] py-2.5 rounded-full text-[13px] font-semibold flex items-center transition-colors cursor-pointer ${
                  mini ? 'justify-center px-0' : 'justify-between px-4'
                } ${isActive ? 'bg-[#3B2418] text-[#FCF6EE]' : 'text-[#7A6455] hover:bg-[#FCEBDD]'}`}
              >
                <span className="flex items-center gap-2.5">
                  {item.icon}
                  <span className={mini ? 'sr-only' : undefined}>{item.label}</span>
                </span>
                {hasBadge &&
                  (mini ? (
                    <span
                      aria-hidden="true"
                      className="absolute top-1.5 right-2.5 w-2 h-2 rounded-full bg-[#C4652A] ring-2 ring-white"
                    />
                  ) : (
                    <span
                      className={`px-2 py-0.5 text-xs rounded-full font-semibold ${
                        isActive ? 'bg-white text-[#3B2418]' : 'bg-[#EBE0D3] text-[#3B2418]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  ))}
                {hasBadge && mini && <span className="sr-only">({item.badge})</span>}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="pt-6 border-t border-[#EBE0D3] space-y-2">
        <button
          type="button"
          onClick={handleLogout}
          title={mini ? 'Keluar Sesi Admin' : undefined}
          className={`w-full min-h-[42px] py-2.5 rounded-full text-xs font-semibold text-[#3B2418] hover:bg-[#FCEBDD] flex items-center gap-2 cursor-pointer ${
            mini ? 'justify-center px-0' : 'px-4'
          }`}
        >
          <LogOut className="w-4 h-4" />
          <span className={mini ? 'sr-only' : undefined}>Keluar Sesi Admin</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="admin-compact min-h-screen bg-[#FFFDF9] text-[#2B1A11] flex">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex lg:shrink-0 lg:flex-col border-r border-[#EBE0D3] bg-white sticky top-0 h-screen overflow-hidden transition-[width,padding] duration-300 ${
          sidebarCollapsed ? 'lg:w-[76px] px-3 py-5' : 'lg:w-64 p-5'
        }`}
      >
        {renderSidebarContent(sidebarCollapsed)}
      </aside>

      {/* Mobile Drawer */}
      <Drawer
        open={mobileDrawerOpen}
        onClose={() => setMobileDrawerOpen(false)}
        title="Navigasi Admin"
      >
        {renderSidebarContent(false)}
      </Drawer>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Header */}
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-[#EBE0D3] px-4 sm:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Buka menu navigasi admin"
              className="lg:hidden min-h-[44px] min-w-[44px] rounded-xl border border-[#EBE0D3] flex items-center justify-center text-[#7A6455] hover:bg-[#FCF6EE] cursor-pointer"
            >
              <Menu className="w-5 h-5 text-[#3B2418]" />
            </button>
            <SidebarToggle collapsed={sidebarCollapsed} onToggle={toggleSidebar} />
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
            <h1 className="type-title admin-page-title text-[#2B1A11]">{activeLabel}</h1>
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
          {/* TAB 1: DASHBOARD RINGKASAN PLATFORM */}
          {activeTab === 'statistik' && (
            <AdminDashboard
              adminName={me?.nama || 'Admin'}
              users={users}
              invitations={invitations}
              orders={orders}
              templates={templates}
              plans={plans}
              promos={promos}
              openTickets={openTickets}
              onOpenDirectory={(target, status) => openDirectory(target, status)}
              onOpenTab={(tab) => setActiveTab(tab)}
              invitationLabel={orderInvitationLabel}
            />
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

          {/* TAB 3: PAKET & HARGA */}
          {activeTab === 'paket' && (
            <div className="space-y-6">
              {/* Paket harga: satu tabel ringkas */}
              <section className="bg-white rounded-[1.5rem] border border-[#EBE0D3]/80 overflow-hidden">
                <div className="px-5 sm:px-6 pt-5 pb-3 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                  <div>
                    <h2 className="type-section text-[#2B1A11]">Daftar Paket</h2>
                    <p className="text-[12px] text-[#7A6455]">
                      Paket yang ditampilkan muncul di beranda, halaman harga, dan pilihan paket pengguna. Tingkat akses menentukan template dan fitur yang terbuka.
                    </p>
                  </div>
                  <Button type="button" variant="primary" size="sm" className="shrink-0 self-start" leftIcon={<Plus className="w-4 h-4" />} onClick={openCreatePlan}>
                    Tambah Paket
                  </Button>
                </div>
                <table className="hidden md:table w-full text-left text-[13px]">
                  <thead>
                    <tr className="border-y border-[#EBE0D3]/80 text-[11px] sm:text-[10.5px] uppercase tracking-[0.14em] text-[#7A6455]">
                      <th className="py-3 px-6 font-medium">Paket</th>
                      <th className="py-3 px-3 font-medium">Tingkat</th>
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
                        <td className="py-3 px-3 text-[#7A6455]">{tingkatLabel(planTierOf(plan))}</td>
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
                            className="tap-target text-xs font-semibold text-[#3B2418] hover:underline cursor-pointer mr-3"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletePlanTarget(plan)}
                            className="tap-target text-xs text-rose-700 hover:underline cursor-pointer"
                          >
                            Hapus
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
                            {tingkatLabel(planTierOf(plan))} · 
                            {plan.batas.foto} foto · {plan.batas.tamu} tamu · {plan.batas.masaAktif}
                          </p>
                        </div>
                        <span className="text-[13px] text-[#2B1A11] tabular-nums shrink-0">{formatRupiah(plan.harga)}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>

            </div>
          )}

          {/* TAB: KODE PROMO */}
          {activeTab === 'promo' && (
            <section className="bg-white rounded-[1.5rem] border border-[#EBE0D3]/80 overflow-hidden">
              <div className="px-5 sm:px-6 pt-5 pb-3 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                <div>
                  <h2 className="type-section text-[#2B1A11]">Kode Promo</h2>
                  <p className="text-[12px] text-[#7A6455]">
                    {promos.filter((p) => p.aktif).length} aktif dari {promos.length} kode. Kode aktif bisa dipakai pengguna di halaman pembayaran; satu pengguna hanya bisa memakai tiap kode sekali.
                  </p>
                </div>
                <Button type="button" variant="primary" size="sm" className="shrink-0 self-start" leftIcon={<Plus className="w-4 h-4" />} onClick={() => openPromoForm()}>
                  Tambah Kode Promo
                </Button>
              </div>
              {promos.length === 0 ? (
                <p className="px-6 pb-6 text-[13px] text-[#7A6455]">Belum ada kode promo.</p>
              ) : (
                <ul className="divide-y divide-[#EBE0D3]/60 border-t border-[#EBE0D3]/80">
                  {promos.map((p) => {
                    const dipakai = promoUsage(p.kode);
                    return (
                      <li key={p.kode} className="flex flex-wrap sm:flex-nowrap items-center gap-x-4 gap-y-2 px-5 sm:px-6 py-3">
                        <div className={`min-w-0 flex-1 ${p.aktif ? '' : 'opacity-60'}`}>
                          <p className="flex items-baseline gap-3">
                            <span className="font-mono text-[13px] text-[#2B1A11]">{p.kode}</span>
                            <span className="text-[13px] text-[#3B2418] tabular-nums">{p.diskonPersen}%</span>
                          </p>
                          <p className="text-[11.5px] text-[#7A6455] truncate">
                            {p.deskripsi || 'Tanpa keterangan'} · Dipakai {dipakai}
                            {p.batasPakai ? ` / ${p.batasPakai}` : ' (tanpa batas)'}
                          </p>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={p.aktif}
                          aria-label={`${p.aktif ? 'Nonaktifkan' : 'Aktifkan'} kode ${p.kode}`}
                          title={p.aktif ? 'Aktif' : 'Nonaktif'}
                          onClick={() => handleTogglePromo(p)}
                          className={`relative w-9 h-5 rounded-full transition-colors cursor-pointer shrink-0 ${p.aktif ? 'bg-[#3B2418]' : 'bg-[#EBE0D3]'}`}
                        >
                          <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${p.aktif ? 'left-[18px]' : 'left-0.5'}`} />
                        </button>
                        <div className="flex items-center gap-3 shrink-0">
                          <button
                            type="button"
                            onClick={() => openPromoForm(p)}
                            className="tap-target text-xs font-semibold text-[#3B2418] hover:underline cursor-pointer inline-flex items-center gap-1"
                          >
                            <Pencil className="w-3.5 h-3.5" /> Ubah
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletePromoTarget(p)}
                            className="tap-target text-xs text-rose-700 hover:underline cursor-pointer inline-flex items-center gap-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Hapus
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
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
            const ICON_BTN =
              'inline-flex items-center justify-center w-9 h-9 rounded-full border border-[#EBE0D3] bg-white transition-colors cursor-pointer';
            const userActions = (u: User) => (
              <div className="inline-flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openUserForm(u)}
                  aria-label={`Ubah ${u.nama}`}
                  title="Ubah"
                  className={`${ICON_BTN} text-[#3B2418] hover:bg-[#FCF6EE]`}
                >
                  <Pencil className="w-4 h-4" />
                </button>
                {u.id !== me?.id && (
                  <button
                    type="button"
                    onClick={() => openDeleteUser(u)}
                    aria-label={`Hapus ${u.nama}`}
                    title="Hapus"
                    className={`${ICON_BTN} text-rose-700 hover:bg-rose-50 hover:border-rose-200`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            );
            const empty = <p className="p-8 text-center text-[13px] text-[#7A6455]">Tidak ada data yang cocok.</p>;
            const TH = 'py-3 px-3 font-medium';
            const TD = 'py-3 px-3';
            const LINK = 'tap-target text-xs text-[#3B2418] hover:underline cursor-pointer';

            return (
              <div className="space-y-5">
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
                    {dirSubTab === 'pengguna' && (
                      <Button
                        type="button"
                        size="sm"
                        leftIcon={<Plus className="w-3.5 h-3.5" />}
                        onClick={() => openUserForm()}
                        className="ml-auto lg:ml-2 !min-h-0 h-8 !py-0 px-3.5"
                      >
                        Tambah Pengguna
                      </Button>
                    )}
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
                                <td className={`${TD} pr-6 text-right whitespace-nowrap`}>{userActions(u)}</td>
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
                              <div className="shrink-0">{userActions(u)}</div>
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

          {/* TAB 5: BANTUAN — tiket pengguna */}
          {activeTab === 'bantuan' && (
            <AdminSupportPanel ticketId={ticketId} onOpenTicket={openTicket} onCountChange={onTicketCount} />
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
        title={planIsNew ? 'Tambah Paket' : `Edit Paket ${editingPlan?.nama || ''}`}
      >
        <form onSubmit={handleSavePlan} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input label="Nama Paket" value={planNama} maxLength={40} required onChange={(e) => setPlanNama(e.target.value)} />
            <Select
              label="Tingkat Akses"
              value={planTingkat}
              options={TINGKAT_OPTIONS}
              onChange={(e) => setPlanTingkat(e.target.value as PlanTier)}
              helperText="Menentukan template & fitur yang terbuka."
            />
          </div>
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
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-200">
            {!planIsNew && editingPlan && (
              <Button type="button" variant="ghost" className="mr-auto !text-rose-700" onClick={() => setDeletePlanTarget(editingPlan)}>
                <Trash2 className="w-4 h-4" /> Hapus
              </Button>
            )}
            <Button type="button" variant="ghost" onClick={() => setEditingPlan(null)}>
              Batal
            </Button>
            <Button type="submit" variant="primary">
              {planIsNew ? 'Tambah Paket' : 'Simpan Perubahan'}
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

      {/* MODAL TAMBAH / UBAH PENGGUNA */}
      <Modal
        open={Boolean(userForm)}
        onClose={() => !userFormSaving && setUserForm(null)}
        judul={userForm?.original ? 'Ubah Pengguna' : 'Tambah Pengguna'}
        deskripsi={userForm?.original ? userForm.original.email : 'Akun baru langsung aktif dan bisa dipakai masuk.'}
        ukuran="md"
      >
        {userForm && (() => {
          const isSelf = userForm.original?.id === me?.id;
          const set = (patch: Partial<UserForm>) => setUserForm((f) => (f ? { ...f, ...patch } : f));
          const roleOptions = [
            { value: 'pasangan', label: 'Pasangan' },
            { value: 'admin', label: 'Admin' },
            ...(userForm.original?.peran === 'kreator' ? [{ value: 'kreator', label: 'Kreator' }] : []),
          ];
          return (
            <form onSubmit={handleSaveUser} className="space-y-4" noValidate>
              <Input
                label="Nama"
                value={userForm.nama}
                onChange={(e) => set({ nama: e.target.value })}
                maxLength={80}
                required
                autoComplete="off"
              />
              <Input
                label="Email"
                type="email"
                value={userForm.email}
                onChange={(e) => set({ email: e.target.value })}
                maxLength={120}
                required
                autoComplete="off"
                helperText={userForm.original ? 'Mengganti email atau peran membuat pengguna keluar dari sesi lamanya.' : undefined}
              />
              <Input
                label="WhatsApp (opsional)"
                type="tel"
                inputMode="tel"
                placeholder="08xxxxxxxxxx"
                value={userForm.whatsapp}
                onChange={(e) => set({ whatsapp: e.target.value })}
                maxLength={20}
                autoComplete="off"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Select
                  label="Peran"
                  value={userForm.peran}
                  onChange={(e) => set({ peran: e.target.value as UserRole })}
                  options={roleOptions}
                  disabled={isSelf}
                  helperText={isSelf ? 'Peran akun sendiri tidak bisa diubah.' : undefined}
                />
                {userForm.original && (
                  <Select
                    label="Status"
                    value={userForm.status}
                    onChange={(e) => set({ status: e.target.value as UserStatus })}
                    options={[
                      { value: 'aktif', label: 'Aktif' },
                      { value: 'ditangguhkan', label: 'Ditangguhkan' },
                    ]}
                    disabled={isSelf}
                  />
                )}
              </div>
              {!userForm.original && (
                <Input
                  label="Kata sandi awal"
                  type="password"
                  value={userForm.password}
                  onChange={(e) => set({ password: e.target.value })}
                  minLength={8}
                  maxLength={128}
                  required
                  autoComplete="new-password"
                  helperText="Minimal 8 karakter. Sampaikan secara pribadi dan minta pengguna menggantinya setelah masuk."
                />
              )}
              {userForm.original && isSelf && (
                <p className="text-xs text-[#7A6455]">
                  Kata sandi akun sendiri diganti lewat menu profil → Keamanan Akun.
                </p>
              )}
              {userForm.original && !isSelf && (
                <fieldset className="rounded-2xl border border-[#EBE0D3] bg-[#FCF8F3] p-4 space-y-3">
                  <legend className="sr-only">Reset kata sandi</legend>
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white border border-[#EBE0D3] text-[#3B2418]" aria-hidden="true">
                      <KeyRound className="w-4 h-4" />
                    </span>
                    <div>
                      <p className="text-sm font-medium text-[#2B1A11]">Reset kata sandi</p>
                      <p className="text-xs text-[#7A6455] mt-0.5">
                        Kosongkan bila tidak diganti. Bila diisi, pengguna langsung keluar dari semua perangkat dan harus masuk
                        dengan kata sandi baru ini.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-end gap-2">
                    <div className="flex-1 min-w-0">
                      <Input
                        label="Kata sandi baru"
                        type={showUserPw ? 'text' : 'password'}
                        value={userForm.password}
                        onChange={(e) => set({ password: e.target.value })}
                        minLength={8}
                        maxLength={128}
                        autoComplete="new-password"
                        placeholder="Minimal 8 karakter"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowUserPw((v) => !v)}
                      aria-label={showUserPw ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                      aria-pressed={showUserPw}
                      title={showUserPw ? 'Sembunyikan' : 'Tampilkan'}
                      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#EBE0D3] bg-white text-[#3B2418] hover:bg-[#FCF6EE] cursor-pointer"
                    >
                      {showUserPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        set({ password: generatePassword() });
                        setShowUserPw(true);
                      }}
                      className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full border border-[#EBE0D3] bg-white px-4 text-xs font-medium text-[#3B2418] hover:bg-[#FCF6EE] cursor-pointer"
                    >
                      <Shuffle className="w-4 h-4" aria-hidden="true" /> Buat acak
                    </button>
                  </div>
                </fieldset>
              )}
              {userFormError && (
                <p role="alert" className="text-xs text-rose-700">{userFormError}</p>
              )}
              <div className="flex justify-end gap-2 pt-2 border-t border-stone-200">
                <Button type="button" variant="ghost" onClick={() => setUserForm(null)} disabled={userFormSaving}>
                  Batal
                </Button>
                <Button type="submit" variant="primary" disabled={userFormSaving}>
                  {userFormSaving ? 'Menyimpan…' : userForm.original ? 'Simpan Perubahan' : 'Tambah Pengguna'}
                </Button>
              </div>
            </form>
          );
        })()}
      </Modal>

      {/* MODAL KONFIRMASI HAPUS PAKET */}
      <Modal
        open={Boolean(deletePlanTarget)}
        onClose={() => !deletePlanBusy && setDeletePlanTarget(null)}
        judul="Hapus Paket"
        ukuran="md"
      >
        {deletePlanTarget && (
          <div className="space-y-4">
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 flex items-start gap-3 text-xs">
              <AlertTriangle className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">Hapus paket {deletePlanTarget.nama}?</p>
                <p className="mt-0.5">
                  Paket hilang dari beranda, halaman harga, dan pilihan paket pengguna. Paket yang sudah pernah dipesan
                  tidak bisa dihapus agar riwayat transaksi tetap utuh; sembunyikan saja. Tindakan ini tidak bisa dibatalkan.
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-stone-200">
              <Button type="button" variant="ghost" onClick={() => setDeletePlanTarget(null)} disabled={deletePlanBusy}>
                Batal
              </Button>
              <Button type="button" variant="danger" onClick={handleDeletePlan} disabled={deletePlanBusy}>
                <Trash2 className="w-4 h-4" /> {deletePlanBusy ? 'Menghapus…' : 'Hapus Paket'}
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* MODAL TAMBAH / UBAH KODE PROMO */}
      <Modal
        open={Boolean(promoForm)}
        onClose={() => !promoSaving && setPromoForm(null)}
        judul={promoForm?.original ? `Ubah Kode ${promoForm.original.kode}` : 'Tambah Kode Promo'}
        ukuran="md"
      >
        {promoForm && (
          <form onSubmit={handleSavePromo} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-[1fr_140px] gap-3">
              <Input
                label="Kode"
                value={promoForm.kode}
                maxLength={30}
                required
                disabled={Boolean(promoForm.original)}
                helperText={promoForm.original ? 'Kode tidak bisa diganti; buat kode baru bila perlu.' : 'Huruf, angka, - atau _.'}
                onChange={(e) => setPromoForm({ ...promoForm, kode: e.target.value.toUpperCase().replace(/\s+/g, '') })}
                className="font-mono uppercase"
              />
              <Input
                label="Diskon (%)"
                type="number"
                min={1}
                max={100}
                required
                value={promoForm.diskon}
                onChange={(e) => setPromoForm({ ...promoForm, diskon: e.target.value })}
              />
            </div>
            <Input
              label="Keterangan"
              value={promoForm.deskripsi}
              maxLength={200}
              placeholder={`Potongan ${promoForm.diskon || 0}%`}
              onChange={(e) => setPromoForm({ ...promoForm, deskripsi: e.target.value })}
            />
            <Input
              label="Batas Pemakaian"
              type="number"
              min={0}
              value={promoForm.batasPakai}
              placeholder="Tanpa batas"
              helperText="Jumlah transaksi lunas maksimal. Kosongkan bila tanpa batas."
              onChange={(e) => setPromoForm({ ...promoForm, batasPakai: e.target.value })}
            />
            <label className="flex items-center gap-2 text-sm text-stone-800 cursor-pointer">
              <input
                type="checkbox"
                checked={promoForm.aktif}
                onChange={(e) => setPromoForm({ ...promoForm, aktif: e.target.checked })}
                className="h-4 w-4 accent-[#3B2418]"
              />
              Aktif (bisa dipakai pengguna)
            </label>
            {promoFormError && (
              <p role="alert" className="text-xs text-rose-700">{promoFormError}</p>
            )}
            <div className="flex justify-end gap-2 pt-3 border-t border-stone-200">
              <Button type="button" variant="ghost" onClick={() => setPromoForm(null)} disabled={promoSaving}>
                Batal
              </Button>
              <Button type="submit" variant="primary" disabled={promoSaving}>
                {promoSaving ? 'Menyimpan…' : promoForm.original ? 'Simpan Perubahan' : 'Tambah Kode'}
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* MODAL KONFIRMASI HAPUS KODE PROMO */}
      <Modal
        open={Boolean(deletePromoTarget)}
        onClose={() => !deletePromoBusy && setDeletePromoTarget(null)}
        judul="Hapus Kode Promo"
        ukuran="md"
      >
        {deletePromoTarget && (
          <div className="space-y-4">
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 flex items-start gap-3 text-xs">
              <AlertTriangle className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">Hapus kode {deletePromoTarget.kode}?</p>
                <p className="mt-0.5">
                  Kode tidak bisa dipakai lagi. Transaksi yang sudah memakai kode ini tetap tersimpan. Tindakan ini tidak
                  bisa dibatalkan; nonaktifkan saja bila hanya ingin menghentikan sementara.
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-stone-200">
              <Button type="button" variant="ghost" onClick={() => setDeletePromoTarget(null)} disabled={deletePromoBusy}>
                Batal
              </Button>
              <Button type="button" variant="danger" onClick={handleDeletePromo} disabled={deletePromoBusy}>
                <Trash2 className="w-4 h-4" /> {deletePromoBusy ? 'Menghapus…' : 'Hapus Kode'}
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* ALERT DIALOG HAPUS PENGGUNA */}
      <AlertDialog
        open={Boolean(deleteUserTarget)}
        onCancel={() => setDeleteUserTarget(null)}
        onConfirm={handleDeleteUser}
        busy={deleteUserBusy}
        busyLabel="Menghapus…"
        confirmLabel="Hapus"
        error={deleteUserError}
        judul={`Hapus ${deleteUserTarget?.nama ?? 'pengguna'}?`}
        deskripsi={
          deleteUserTarget && (
            <>
              Akun <strong className="text-ink">{deleteUserTarget.email}</strong> beserta{' '}
              {invitations.filter((i) => i.ownerId === deleteUserTarget.id).length} undangan, tiket bantuan, dan pesanannya
              akan dihapus permanen. Tindakan ini tidak bisa dibatalkan.
            </>
          )
        }
      />

    </div>
  );
};
export default AdminPage;
