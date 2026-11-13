import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileEdit,
  FileSpreadsheet,
  Layers,
  MessageCircle,
  MessageSquareHeart,
  Plus,
  Search,
  Settings,
  ShieldAlert,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  Guest,
  GuestStatusKirim,
  Invitation,
  InvitationConfig,
  Rsvp,
  Template,
  Wish,
} from '../types';
import { dataLayer } from '../lib/dataLayer';
import { salinTeks } from '../lib/clipboard';
import { formatTanggalLengkap, formatWaktuRelatif } from '../lib/date';
import { exportRowsToSpreadsheet } from '../lib/spreadsheet';
import { buatLinkWaMe } from '../lib/whatsapp';
import { getThemeBySlug } from '../themes';
import { InvitationRenderer } from '../engine/InvitationRenderer';
import { GuestImportModal } from '../components/workspace/GuestImportModal';
import { TemplateSwitchModal } from '../components/editor/TemplateSwitchModal';
import {
  Badge,
  Button,
  Input,
  Modal,
  Skeleton,
  useToast,
} from '../components/ui';

type WorkspaceTab = 'ringkasan' | 'tamu' | 'rsvp' | 'ucapan' | 'pengaturan';

const DEFAULT_WA_TEMPLATE = `Kepada Yth. *{nama}*

Tanpa mengurangi rasa hormat, perkenankan kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara pernikahan kami:

*{pasangan}*
Waktu: {tanggal}

Informasi lengkap acara & konfirmasi kehadiran (RSVP) dapat diakses melalui tautan khusus berikut:
{link}

Merupakan suatu kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu. Terima kasih.`;

export const InvitationWorkspacePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const initialTab = (searchParams.get('tab') as WorkspaceTab) || 'ringkasan';
  const [activeTab, setActiveTab] = useState<WorkspaceTab>(initialTab);

  const [loading, setLoading] = useState(true);
  const [invitation, setInvitation] = useState<Invitation | null>(null);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [guests, setGuests] = useState<Guest[]>([]);
  const [rsvps, setRsvps] = useState<Rsvp[]>([]);
  const [wishes, setWishes] = useState<Wish[]>([]);

  // Tamu Tab states
  const [guestSearch, setGuestSearch] = useState('');
  const [guestGroupFilter, setGuestGroupFilter] = useState('Semua');
  const [guestStatusFilter, setGuestStatusFilter] = useState<'Semua' | GuestStatusKirim>('Semua');
  const [waTemplate, setWaTemplate] = useState(DEFAULT_WA_TEMPLATE);
  const [editingWaTemplate, setEditingWaTemplate] = useState(false);

  // Add Guest Modal state
  const [addGuestModalOpen, setAddGuestModalOpen] = useState(false);
  const [newGuestNama, setNewGuestNama] = useState('');
  const [newGuestKelompok, setNewGuestKelompok] = useState('Keluarga Wanita');
  const [newGuestKontak, setNewGuestKontak] = useState('');
  const [addingGuest, setAddingGuest] = useState(false);

  // Import & Privacy Clear Modals
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [clearGuestsModalOpen, setClearGuestsModalOpen] = useState(false);

  // RSVP Tab states
  const [rsvpFilter, setRsvpFilter] = useState<'semua' | 'hadir' | 'tidak' | 'ragu'>('semua');
  const [rsvpSearch, setRsvpSearch] = useState('');

  // Pengaturan Tab states
  const [slugInput, setSlugInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [expiryInput, setExpiryInput] = useState('');
  const [savingSettings, setSavingSettings] = useState(false);
  const [templateModalOpen, setTemplateModalOpen] = useState(false);
  const [deleteInvModalOpen, setDeleteInvModalOpen] = useState(false);
  const [deleteAccountModalOpen, setDeleteAccountModalOpen] = useState(false);
  const [deleteAccountKeyword, setDeleteAccountKeyword] = useState('');

  const targetId = id || '';

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    const load = async () => {
      const found = await dataLayer.getInvitation(targetId);
      // Undangan contoh / milik orang lain tidak bisa dikelola di sini.
      const inv = found && found.id !== 'inv-laras-bima' ? found : null;
      const [tplList, gstList, rsvpList, wshList] = await Promise.all([
        dataLayer.getTemplates(),
        inv ? dataLayer.listGuests(inv.id) : Promise.resolve([] as Guest[]),
        inv ? dataLayer.listRsvps(inv.id) : Promise.resolve([] as Rsvp[]),
        inv ? dataLayer.listWishes(inv.id, true) : Promise.resolve([] as Wish[]),
      ]);
      return [inv, tplList, gstList, rsvpList, wshList] as [Invitation | null, Template[], Guest[], Rsvp[], Wish[]];
    };
    load().catch(() => [null, [], [], [], []] as [null, Template[], Guest[], Rsvp[], Wish[]]).then(([inv, tplList, gstList, rsvpList, wshList]) => {
      if (!mounted) return;
      setInvitation(inv);
      setTemplates(tplList.filter((t) => t.aktif));
      setGuests(gstList);
      setRsvps(rsvpList);
      setWishes(wshList);
      if (inv) {
        setSlugInput(inv.slug);
        setPasswordInput(inv.privasi?.kataSandi || '');
        setExpiryInput(inv.privasi?.kedaluwarsa || '');
      }
      setLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, [targetId]);

  const handleSelectTab = (tab: WorkspaceTab) => {
    setActiveTab(tab);
    setSearchParams({ tab }, { replace: true });
  };

  const currentTemplate = useMemo(() => {
    if (!invitation) return templates[0] || null;
    return (
      templates.find((t) => t.id === invitation.templateId || t.slug === invitation.templateId) ||
      templates[0] ||
      null
    );
  }, [invitation, templates]);

  const activeTheme = useMemo(() => {
    return getThemeBySlug(currentTemplate?.themeSlug || currentTemplate?.slug || 'minimal-ivory');
  }, [currentTemplate]);

  // ==========================================================================
  // SUMMARY METRICS & DAILY RSVP BAR CHART DATA
  // ==========================================================================
  const stats = useMemo(() => {
    const totalTamu = guests.length;
    const rsvpHadirList = rsvps.filter((r) => r.hadir === 'hadir');
    const rsvpTidakList = rsvps.filter((r) => r.hadir === 'tidak');
    const rsvpRaguList = rsvps.filter((r) => r.hadir === 'ragu');

    const totalKursiHadir = rsvpHadirList.reduce((acc, r) => acc + (r.jumlah || 1), 0);
    const totalTidakHadir = rsvpTidakList.length;
    const belumMenjawab = Math.max(0, totalTamu - rsvpHadirList.length - rsvpTidakList.length);
    const totalUcapan = wishes.length;
    const jumlahPembukaan =
      guests.filter((g) => g.statusKirim === 'dibuka').length * 3 + rsvps.length;

    return {
      totalTamu,
      hadirCount: rsvpHadirList.length,
      totalKursiHadir,
      totalTidakHadir,
      raguCount: rsvpRaguList.length,
      belumMenjawab,
      totalUcapan,
      jumlahPembukaan,
    };
  }, [guests, rsvps, wishes]);

  const dailyRsvpBars = useMemo(() => {
    const mapByDate: Record<string, { tanggal: string; hadir: number; tidak: number }> = {};
    rsvps.forEach((r) => {
      const dateKey = r.waktu.slice(0, 10);
      if (!mapByDate[dateKey]) {
        mapByDate[dateKey] = { tanggal: dateKey, hadir: 0, tidak: 0 };
      }
      if (r.hadir === 'hadir') {
        mapByDate[dateKey].hadir += r.jumlah || 1;
      } else if (r.hadir === 'tidak') {
        mapByDate[dateKey].tidak += 1;
      }
    });

    const sorted = Object.values(mapByDate).sort((a, b) => a.tanggal.localeCompare(b.tanggal));
    return sorted.slice(-7);
  }, [rsvps]);

  const recentGuestFeed = useMemo(() => {
    const items: Array<{
      id: string;
      tipe: 'rsvp' | 'wish';
      nama: string;
      teks: string;
      waktu: string;
      status?: string;
    }> = [
      ...rsvps.slice(0, 6).map((r) => ({
        id: `feed-rsvp-${r.id}`,
        tipe: 'rsvp' as const,
        nama: r.nama,
        teks:
          r.hadir === 'hadir'
            ? `Mengonfirmasi hadir (${r.jumlah} orang)${r.catatan ? ` — "${r.catatan}"` : ''}`
            : r.hadir === 'tidak'
            ? `Berhalangan hadir${r.catatan ? ` — "${r.catatan}"` : ''}`
            : `Masih ragu${r.catatan ? ` — "${r.catatan}"` : ''}`,
        waktu: r.waktu,
        status: r.hadir,
      })),
      ...wishes.slice(0, 6).map((w) => ({
        id: `feed-wish-${w.id}`,
        tipe: 'wish' as const,
        nama: w.nama,
        teks: `"${w.isi}"`,
        waktu: w.waktu,
      })),
    ];

    return items.sort((a, b) => b.waktu.localeCompare(a.waktu)).slice(0, 8);
  }, [rsvps, wishes]);

  // ==========================================================================
  // GUEST FILTERING & ACTIONS
  // ==========================================================================
  const guestGroups = useMemo(() => {
    const set = new Set<string>([
      'Keluarga Wanita',
      'Keluarga Pria',
      'Sahabat Kuliah',
      'Rekan Kerja Arsitek',
      'VIP & Kolega',
    ]);
    guests.forEach((g) => {
      if (g.kelompok) set.add(g.kelompok);
    });
    return Array.from(set);
  }, [guests]);

  const filteredGuests = useMemo(() => {
    return guests.filter((g) => {
      const matchQuery =
        !guestSearch.trim() ||
        g.nama.toLowerCase().includes(guestSearch.toLowerCase()) ||
        (g.kontak || '').toLowerCase().includes(guestSearch.toLowerCase());
      const matchGroup = guestGroupFilter === 'Semua' || g.kelompok === guestGroupFilter;
      const matchStatus = guestStatusFilter === 'Semua' || g.statusKirim === guestStatusFilter;
      return matchQuery && matchGroup && matchStatus;
    });
  }, [guests, guestSearch, guestGroupFilter, guestStatusFilter]);

  const buildGuestPersonalUrl = (guest: Guest) => {
    const slug = invitation?.slug || 'laras-bima';
    const base = window.location.origin + window.location.pathname;
    return `${base}#/u/${encodeURIComponent(slug)}?to=${encodeURIComponent(guest.nama)}`;
  };

  const buildCustomWaMessage = (guest: Guest) => {
    if (!invitation) return '';
    const coupleNames = `${invitation.config.mempelai.wanita.namaPanggilan} & ${invitation.config.mempelai.pria.namaPanggilan}`;
    const eventDate = invitation.config.acara[0]
      ? formatTanggalLengkap(invitation.config.acara[0].tanggal, 'id')
      : 'Segera';
    const personalLink = buildGuestPersonalUrl(guest);

    return waTemplate
      .replace(/\{nama\}/g, guest.nama)
      .replace(/\{pasangan\}/g, coupleNames)
      .replace(/\{tanggal\}/g, eventDate)
      .replace(/\{link\}/g, personalLink);
  };

  const handleAddGuestManual = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGuestNama.trim() || !invitation) return;
    setAddingGuest(true);
    let created: Guest;
    try {
      created = await dataLayer.addGuest({
        invitationId: invitation.id,
        nama: newGuestNama.trim(),
        kelompok: newGuestKelompok.trim() || 'Umum',
        kontak: newGuestKontak.trim() || undefined,
      });
    } catch (err) {
      setAddingGuest(false);
      showToast({ judul: err instanceof Error ? err.message : 'Gagal menambah tamu', tipe: 'error' });
      return;
    }
    setGuests((prev) => [created, ...prev]);
    setAddingGuest(false);
    setNewGuestNama('');
    setNewGuestKontak('');
    setAddGuestModalOpen(false);
    showToast({
      judul: 'Tamu berhasil ditambahkan',
      deskripsi: `${created.nama} telah masuk ke daftar tamu.`,
      tipe: 'success',
    });
  };

  const handleImportGuestsConfirm = async (
    rows: Array<{ nama: string; kelompok: string; kontak?: string }>
  ) => {
    if (!invitation) return;
    const created = await dataLayer.importGuests(invitation.id, rows);
    setGuests((prev) => [...created, ...prev]);
    showToast({
      judul: `${created.length} tamu berhasil diimpor`,
      deskripsi: 'Tautan personal untuk setiap tamu sudah siap dibagikan.',
      tipe: 'success',
    });
  };

  const handleSendWhatsAppGuest = async (guest: Guest) => {
    const message = buildCustomWaMessage(guest);
    const waUrl = buatLinkWaMe(guest.kontak, message);
    window.open(waUrl, '_blank', 'noopener,noreferrer');

    if (guest.statusKirim === 'belum_dikirim') {
      const updated = await dataLayer.updateGuestStatus(guest.id, 'terkirim');
      if (updated) {
        setGuests((prev) => prev.map((g) => (g.id === guest.id ? updated : g)));
      }
    }
  };

  const handleUpdateGuestStatus = async (guestId: string, nextStatus: GuestStatusKirim) => {
    const updated = await dataLayer.updateGuestStatus(guestId, nextStatus);
    if (updated) {
      setGuests((prev) => prev.map((g) => (g.id === guestId ? updated : g)));
      showToast({
        judul: 'Status pengiriman diperbarui',
        deskripsi: `${updated.nama} ditandai sebagai "${nextStatus.replace('_', ' ')}".`,
        tipe: 'info',
      });
    }
  };

  const handleDeleteSingleGuest = async (guest: Guest) => {
    await dataLayer.deleteGuest(guest.id);
    setGuests((prev) => prev.filter((g) => g.id !== guest.id));
    showToast({
      judul: 'Tamu dihapus',
      deskripsi: `${guest.nama} telah dihapus dari daftar tamu.`,
      tipe: 'info',
    });
  };

  const handleClearAllGuests = async () => {
    if (!invitation) return;
    await dataLayer.clearAllGuests(invitation.id);
    setGuests([]);
    setClearGuestsModalOpen(false);
    showToast({
      judul: 'Seluruh data tamu telah dihapus',
      deskripsi: 'Data pribadi tamu pada undangan ini telah dibersihkan.',
      tipe: 'info',
    });
  };

  // ==========================================================================
  // RSVP & WISHES FILTERING & EXPORT
  // ==========================================================================
  const filteredRsvps = useMemo(() => {
    return rsvps.filter((r) => {
      const matchStatus = rsvpFilter === 'semua' || r.hadir === rsvpFilter;
      const matchQuery =
        !rsvpSearch.trim() ||
        r.nama.toLowerCase().includes(rsvpSearch.toLowerCase()) ||
        r.catatan.toLowerCase().includes(rsvpSearch.toLowerCase());
      return matchStatus && matchQuery;
    });
  }, [rsvps, rsvpFilter, rsvpSearch]);

  const handleExportRsvp = (format: 'xlsx' | 'csv') => {
    const rows = rsvps.map((r, idx) => ({
      No: idx + 1,
      'Nama Tamu': r.nama,
      Status: r.hadir === 'hadir' ? 'Hadir' : r.hadir === 'tidak' ? 'Tidak Hadir' : 'Masih Ragu',
      'Jumlah Orang': r.jumlah,
      Catatan: r.catatan || '-',
      'Waktu Konfirmasi': r.waktu,
    }));
    exportRowsToSpreadsheet(rows, `data-rsvp-${invitation?.slug || 'undangan'}`, format);
    showToast({
      judul: `Data RSVP diekspor (.${format})`,
      deskripsi: `${rows.length} baris konfirmasi kehadiran berhasil diunduh.`,
      tipe: 'success',
    });
  };

  const handleExportWishes = (format: 'xlsx' | 'csv') => {
    const rows = wishes.map((w, idx) => ({
      No: idx + 1,
      'Nama Pengirim': w.nama,
      'Ucapan & Doa': w.isi,
      Visibilitas: w.tampil ? 'Ditampilkan' : 'Disembunyikan',
      Waktu: w.waktu,
    }));
    exportRowsToSpreadsheet(rows, `ucapan-doa-${invitation?.slug || 'undangan'}`, format);
    showToast({
      judul: `Daftar ucapan diekspor (.${format})`,
      deskripsi: `${rows.length} ucapan berhasil diunduh.`,
      tipe: 'success',
    });
  };

  const handleToggleWishVisibility = async (wish: Wish) => {
    const updated = await dataLayer.hideWish(wish.id, !wish.tampil);
    if (updated) {
      setWishes((prev) => prev.map((w) => (w.id === wish.id ? updated : w)));
      showToast({
        judul: updated.tampil ? 'Ucapan ditampilkan kembali' : 'Ucapan disembunyikan',
        deskripsi: `Pesan dari ${wish.nama} berhasil diperbarui.`,
        tipe: 'info',
      });
    }
  };

  const handleDeleteWish = async (wish: Wish) => {
    await dataLayer.deleteWish(wish.id);
    setWishes((prev) => prev.filter((w) => w.id !== wish.id));
    showToast({
      judul: 'Ucapan dihapus',
      deskripsi: `Pesan dari ${wish.nama} telah dihapus.`,
      tipe: 'info',
    });
  };

  // ==========================================================================
  // SETTINGS ACTIONS
  // ==========================================================================
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invitation) return;
    setSavingSettings(true);
    const updated: Invitation = {
      ...invitation,
      slug: slugInput.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-') || invitation.slug,
      privasi: {
        kataSandi: passwordInput.trim() || undefined,
        kedaluwarsa: expiryInput.trim() || undefined,
      },
    };
    try {
      await dataLayer.saveInvitation(updated);
    } catch (err) {
      setSavingSettings(false);
      showToast({ judul: err instanceof Error ? err.message : 'Gagal menyimpan pengaturan', tipe: 'error' });
      return;
    }
    setInvitation(updated);
    setSavingSettings(false);
    showToast({
      judul: 'Pengaturan undangan disimpan',
      deskripsi: `Tautan aktif: /u/${updated.slug}`,
      tipe: 'success',
    });
  };

  const handleTemplateSwitchConfirm = async (
    newTpl: Template,
    migratedConfig: InvitationConfig
  ) => {
    if (!invitation) return;
    const nextInv: Invitation = {
      ...invitation,
      templateId: newTpl.id,
      config: migratedConfig,
    };
    await dataLayer.saveInvitation(nextInv);
    setInvitation(nextInv);
    showToast({
      judul: `Template diganti ke "${newTpl.nama}"`,
      deskripsi: 'Seluruh data mempelai & acara tetap tersimpan.',
      tipe: 'success',
    });
  };

  const handleDeleteInvitationConfirm = async () => {
    if (!invitation) return;
    await dataLayer.deleteInvitation(invitation.id);
    setDeleteInvModalOpen(false);
    showToast({
      judul: 'Undangan telah dihapus',
      deskripsi: 'Kembali ke Dasbor Pasangan.',
      tipe: 'info',
    });
    navigate('/app');
  };

  const handleDeleteAccountConfirm = async () => {
    if (deleteAccountKeyword.trim().toUpperCase() !== 'HAPUS AKUN') return;
    const user = await dataLayer.getCurrentUser();
    await dataLayer.deleteAccountAndAllData(user.id);
    setDeleteAccountModalOpen(false);
    showToast({
      judul: 'Akun dan seluruh data berhasil dihapus',
      deskripsi: 'Seluruh undangan dan data tamu Anda telah dibersihkan.',
      tipe: 'info',
    });
    navigate('/');
  };

  if (!loading && !invitation) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-semibold text-ink">Undangan tidak ditemukan</h1>
        <p className="text-sm text-ink-muted">Undangan ini tidak ada atau bukan milik akun Anda.</p>
        <Button type="button" onClick={() => navigate('/app')}>
          Ke Dasbor
        </Button>
      </div>
    );
  }

  if (loading || !invitation) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-[480px] w-full" />
      </div>
    );
  }

  const coupleNames = `${invitation.config.mempelai.wanita.namaPanggilan} & ${invitation.config.mempelai.pria.namaPanggilan}`;
  const maxBarValue = Math.max(
    4,
    ...dailyRsvpBars.map((d) => Math.max(d.hadir, d.tidak))
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 md:pb-14 space-y-8">
      {/* ==================================================================== */}
      {/* TOP WORKSPACE HEADER                                                 */}
      {/* ==================================================================== */}
      <div className="rounded-3xl bg-surface border border-border-warm p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-[var(--shadow-soft)]">
        <div className="flex items-start sm:items-center gap-3.5">
          <Link
            to="/app"
            className="w-10 h-10 rounded-2xl bg-ivory border border-border-warm flex items-center justify-center text-ink hover:border-rose-clay shrink-0"
            title="Kembali ke Dasbor"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-display text-2xl sm:text-3xl font-semibold text-ink">
                Pernikahan {coupleNames}
              </h1>
              <Badge tone={invitation.status === 'terbit' ? 'sage' : 'gold'}>
                {invitation.status === 'terbit' ? 'Terbit Aktif' : 'Draf'}
              </Badge>
            </div>
            <p className="text-xs sm:text-sm text-ink-muted">
              Tema: <strong>{currentTemplate?.nama || activeTheme.nama}</strong> • Tautan:{' '}
              <span className="font-mono">undangin.id/#/u/{invitation.slug}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            to={`/u/${invitation.slug}?to=Tamu+Kehormatan`}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[40px] px-4 py-2 rounded-full bg-ivory border border-border-warm text-xs sm:text-sm font-semibold text-ink hover:border-rose-clay inline-flex items-center gap-1.5"
          >
            <ExternalLink className="w-4 h-4 text-rose-clay" />
            <span>Lihat Undangan</span>
          </Link>
          <Button
            type="button"
            size="md"
            leftIcon={<FileEdit className="w-4 h-4" />}
            onClick={() =>
              window.open(
                `/#/app/undangan/${invitation.id}/editor`,
                '_blank',
                'noopener,noreferrer'
              )
            }
          >
            Buka Editor Desain
          </Button>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* DESKTOP TAB BAR                                                      */}
      {/* ==================================================================== */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-border-warm">
        {(
          [
            { id: 'ringkasan', label: 'Ringkasan', icon: BarChart3 },
            { id: 'tamu', label: `Tamu (${guests.length})`, icon: Users },
            { id: 'rsvp', label: `RSVP (${rsvps.length})`, icon: UserCheck },
            { id: 'ucapan', label: `Ucapan (${wishes.length})`, icon: MessageSquareHeart },
            { id: 'pengaturan', label: 'Pengaturan', icon: Settings },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleSelectTab(tab.id)}
              className={`min-h-[42px] px-4 py-2 rounded-2xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
                isActive
                  ? 'bg-ink text-ivory'
                  : 'bg-surface border border-border-warm text-ink-muted hover:text-ink'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ==================================================================== */}
      {/* TAB 1: RINGKASAN                                                     */}
      {/* ==================================================================== */}
      {activeTab === 'ringkasan' && (
        <div className="space-y-8">
          {/* 6 Kartu Statistik (Tabular Numerals) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="rounded-2xl bg-surface border border-border-warm p-4 space-y-1">
              <span className="text-xs text-ink-muted">Total Tamu</span>
              <p className="font-display text-2xl sm:text-3xl font-bold text-ink tabular-nums">
                {stats.totalTamu}
              </p>
              <span className="text-[11px] text-ink-muted">Undangan terdaftar</span>
            </div>

            <div className="rounded-2xl bg-surface border border-border-warm p-4 space-y-1">
              <span className="text-xs text-ink-muted">Konfirmasi Hadir</span>
              <p className="font-display text-2xl sm:text-3xl font-bold text-sage tabular-nums">
                {stats.totalKursiHadir}
              </p>
              <span className="text-[11px] text-sage font-medium">
                dari {stats.hadirCount} keluarga/tamu
              </span>
            </div>

            <div className="rounded-2xl bg-surface border border-border-warm p-4 space-y-1">
              <span className="text-xs text-ink-muted">Tidak Hadir</span>
              <p className="font-display text-2xl sm:text-3xl font-bold text-danger tabular-nums">
                {stats.totalTidakHadir}
              </p>
              <span className="text-[11px] text-ink-muted">Berhalangan hadir</span>
            </div>

            <div className="rounded-2xl bg-surface border border-border-warm p-4 space-y-1">
              <span className="text-xs text-ink-muted">Belum Menjawab</span>
              <p className="font-display text-2xl sm:text-3xl font-bold text-ink tabular-nums">
                {stats.belumMenjawab}
              </p>
              <span className="text-[11px] text-ink-muted">
                +{stats.raguCount} masih ragu
              </span>
            </div>

            <div className="rounded-2xl bg-surface border border-border-warm p-4 space-y-1">
              <span className="text-xs text-ink-muted">Ucapan &amp; Doa</span>
              <p className="font-display text-2xl sm:text-3xl font-bold text-rose-clay tabular-nums">
                {stats.totalUcapan}
              </p>
              <span className="text-[11px] text-ink-muted">Pesan masuk</span>
            </div>

            <div className="rounded-2xl bg-surface border border-border-warm p-4 space-y-1">
              <span className="text-xs text-ink-muted">Pembukaan Link</span>
              <p className="font-display text-2xl sm:text-3xl font-bold text-ink tabular-nums">
                {stats.jumlahPembukaan}
              </p>
              <span className="text-[11px] text-ink-muted">Total kunjungan tamu</span>
            </div>
          </div>

          {/* Main Grid: Left (Daily RSVP SVG Chart + Activity Feed), Right (Mini Live Preview) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-6">
              {/* Custom SVG Bar Chart: RSVP per Hari */}
              <div className="rounded-3xl bg-surface border border-border-warm p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display text-xl font-semibold text-ink">
                      Tren Konfirmasi Kehadiran (RSVP per Hari)
                    </h2>
                    <p className="text-xs text-ink-muted">
                      Perbandingan jumlah tamu yang mengonfirmasi hadir vs berhalangan per tanggal.
                    </p>
                  </div>
                  <div className="flex items-center gap-4 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-medium text-ink">
                      <span className="w-3 h-3 rounded-xs bg-sage inline-block" />
                      Hadir (Pax)
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-medium text-ink">
                      <span className="w-3 h-3 rounded-xs bg-rose-clay inline-block" />
                      Tidak Hadir
                    </span>
                  </div>
                </div>

                <div className="pt-2">
                  <svg
                    viewBox="0 0 560 210"
                    className="w-full h-52 overflow-visible"
                    role="img"
                    aria-label="Grafik batang RSVP per hari"
                  >
                    {/* Horizontal grid lines */}
                    {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
                      const y = 165 - ratio * 135;
                      const val = Math.round(ratio * maxBarValue);
                      return (
                        <g key={idx}>
                          <line
                            x1="36"
                            y1={y}
                            x2="545"
                            y2={y}
                            stroke="#E8DFD5"
                            strokeDasharray={ratio === 0 ? undefined : '3 3'}
                            strokeWidth="1"
                          />
                          <text
                            x="28"
                            y={y + 4}
                            textAnchor="end"
                            className="text-[10px] fill-[#6E625D] font-mono"
                          >
                            {val}
                          </text>
                        </g>
                      );
                    })}

                    {/* Bars per day */}
                    {dailyRsvpBars.map((day, i) => {
                      const slotWidth = 500 / Math.max(1, dailyRsvpBars.length);
                      const centerX = 45 + i * slotWidth + slotWidth / 2;
                      const hadirHeight = Math.max(4, (day.hadir / maxBarValue) * 135);
                      const tidakHeight =
                        day.tidak > 0 ? Math.max(4, (day.tidak / maxBarValue) * 135) : 0;

                      const shortDate = day.tanggal.slice(5); // MM-DD
                      return (
                        <g key={day.tanggal}>
                          {/* Hadir Bar */}
                          <rect
                            x={centerX - 16}
                            y={165 - hadirHeight}
                            width="14"
                            height={hadirHeight}
                            rx="4"
                            fill="#5A6B5C"
                          />
                          <text
                            x={centerX - 9}
                            y={160 - hadirHeight}
                            textAnchor="middle"
                            className="text-[10px] fill-[#2B2320] font-mono font-semibold"
                          >
                            {day.hadir}
                          </text>

                          {/* Tidak Hadir Bar */}
                          {tidakHeight > 0 && (
                            <>
                              <rect
                                x={centerX + 2}
                                y={165 - tidakHeight}
                                width="14"
                                height={tidakHeight}
                                rx="4"
                                fill="#B8665A"
                              />
                              <text
                                x={centerX + 9}
                                y={160 - tidakHeight}
                                textAnchor="middle"
                                className="text-[10px] fill-[#B8665A] font-mono font-semibold"
                              >
                                {day.tidak}
                              </text>
                            </>
                          )}

                          {/* X-Axis Date Label */}
                          <text
                            x={centerX}
                            y="186"
                            textAnchor="middle"
                            className="text-[10px] fill-[#6E625D] font-mono"
                          >
                            {shortDate}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
              </div>

              {/* Kabar Terbaru dari Tamu */}
              <div className="rounded-3xl bg-surface border border-border-warm p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-xl font-semibold text-ink">
                    Kabar Terbaru dari Tamu
                  </h2>
                  <button
                    type="button"
                    onClick={() => handleSelectTab('rsvp')}
                    className="text-xs font-semibold text-rose-clay hover:underline cursor-pointer"
                  >
                    Lihat Semua RSVP &rarr;
                  </button>
                </div>

                <div className="divide-y divide-border-warm">
                  {recentGuestFeed.map((item) => (
                    <div
                      key={item.id}
                      className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3"
                    >
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs sm:text-sm font-semibold text-ink">
                            {item.nama}
                          </span>
                          <Badge tone={item.tipe === 'rsvp' ? 'sage' : 'rose'}>
                            {item.tipe === 'rsvp' ? 'RSVP' : 'Ucapan'}
                          </Badge>
                        </div>
                        <p className="text-xs text-ink-muted line-clamp-2">{item.teks}</p>
                      </div>
                      <span className="text-[11px] text-ink-muted whitespace-nowrap shrink-0 font-mono">
                        {formatWaktuRelatif(item.waktu)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Mini Live Preview Card */}
            <div className="lg:col-span-5 rounded-3xl bg-surface border border-border-warm p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-semibold text-ink">
                    Pratinjau Undangan
                  </h2>
                  <p className="text-xs text-ink-muted">
                    Tampilan interaktif langsung sesuai tema aktif.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    window.open(
                      `/#/app/undangan/${invitation.id}/editor`,
                      '_blank',
                      'noopener,noreferrer'
                    )
                  }
                >
                  Edit
                </Button>
              </div>

              <div className="w-full max-w-[340px] h-[540px] mx-auto rounded-[36px] bg-ink p-2.5 shadow-[var(--shadow-soft)] overflow-hidden">
                <div className="w-full h-full rounded-[28px] overflow-hidden bg-ivory">
                  <InvitationRenderer
                    config={invitation.config}
                    theme={activeTheme}
                    mode="preview"
                    embedded={true}
                    disableWebGL={true}
                    invitationId={invitation.id}
                    guestName="Bapak Budi Santoso"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 2: TAMU (TABEL/KARTU, IMPOR EXCEL/CSV, LINK PERSONAL, WHATSAPP)  */}
      {/* ==================================================================== */}
      {activeTab === 'tamu' && (
        <div className="space-y-6">
          {/* Privacy Notice & Clear All Guests Button */}
          <div className="rounded-2xl bg-ivory border border-border-warm p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <ShieldAlert className="w-4 h-4 text-rose-clay shrink-0 mt-0.5" />
              <p className="text-xs text-ink-muted leading-relaxed">
                <strong className="text-ink">Privasi Data Pribadi Tamu:</strong> Nama dan nomor
                WhatsApp tamu hanya digunakan untuk membuat tautan undangan personal (
                <code>?to=Nama</code>) dan tidak pernah dibagikan ke pihak ketiga. Anda dapat
                menghapus seluruh data tamu kapan saja setelah acara selesai.
              </p>
            </div>
            {guests.length > 0 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                leftIcon={<Trash2 className="w-3.5 h-3.5 text-danger" />}
                onClick={() => setClearGuestsModalOpen(true)}
              >
                Hapus Semua Data Tamu
              </Button>
            )}
          </div>

          {/* Top Action Bar: Add Guest, Import Excel/CSV, Edit WA Template */}
          <div className="rounded-3xl bg-surface border border-border-warm p-5 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex-1 relative">
                <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={guestSearch}
                  onChange={(e) => setGuestSearch(e.target.value)}
                  placeholder="Cari nama tamu atau nomor WhatsApp..."
                  className="w-full min-h-[42px] pl-10 pr-4 py-2 rounded-xl bg-ivory border border-border-warm text-xs sm:text-sm text-ink focus:outline-none focus:border-rose-clay"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setEditingWaTemplate((prev) => !prev)}
                >
                  {editingWaTemplate ? 'Tutup Template WA' : 'Edit Template Pesan WA'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  leftIcon={<FileSpreadsheet className="w-4 h-4 text-sage" />}
                  onClick={() => setImportModalOpen(true)}
                >
                  Impor Excel / CSV
                </Button>
                <Button
                  type="button"
                  size="sm"
                  leftIcon={<Plus className="w-4 h-4" />}
                  onClick={() => setAddGuestModalOpen(true)}
                >
                  Tambah Tamu
                </Button>
              </div>
            </div>

            {/* Editable WhatsApp Message Template */}
            {editingWaTemplate && (
              <div className="rounded-2xl bg-ivory border border-border-warm p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-ink">
                    Template Pesan Pengiriman WhatsApp
                  </label>
                  <button
                    type="button"
                    onClick={() => setWaTemplate(DEFAULT_WA_TEMPLATE)}
                    className="text-xs text-rose-clay hover:underline cursor-pointer"
                  >
                    Reset ke Default
                  </button>
                </div>
                <p className="text-[11px] text-ink-muted">
                  Gunakan variabel <code>{'{nama}'}</code>, <code>{'{pasangan}'}</code>,{' '}
                  <code>{'{tanggal}'}</code>, dan <code>{'{link}'}</code> agar otomatis terisi per tamu.
                </p>
                <textarea
                  rows={5}
                  value={waTemplate}
                  onChange={(e) => setWaTemplate(e.target.value)}
                  className="w-full rounded-xl bg-surface border border-border-warm p-3 text-xs text-ink focus:outline-none focus:border-rose-clay"
                />
              </div>
            )}

            {/* Filter Kelompok & Status Kirim */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-border-warm">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {['Semua', ...guestGroups].map((grp) => (
                  <button
                    key={grp}
                    type="button"
                    onClick={() => setGuestGroupFilter(grp)}
                    className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap cursor-pointer ${
                      guestGroupFilter === grp
                        ? 'bg-ink text-ivory'
                        : 'bg-ivory border border-border-warm text-ink-muted hover:text-ink'
                    }`}
                  >
                    {grp}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {(
                  [
                    { id: 'Semua', label: 'Semua Status' },
                    { id: 'belum_dikirim', label: 'Belum Dikirim' },
                    { id: 'terkirim', label: 'Terkirim' },
                    { id: 'dibuka', label: 'Dibuka' },
                  ] as const
                ).map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setGuestStatusFilter(st.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                      guestStatusFilter === st.id
                        ? 'bg-rose-clay text-white'
                        : 'bg-ivory text-ink-muted hover:text-ink'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Guest List: Desktop Table & Mobile Cards */}
          {filteredGuests.length === 0 ? (
            <div className="rounded-3xl bg-surface border border-border-warm p-10 text-center space-y-3">
              <Users className="w-8 h-8 text-ink-muted mx-auto" />
              <p className="text-sm font-semibold text-ink">Tidak ada tamu yang cocok</p>
              <p className="text-xs text-ink-muted">
                Tambahkan tamu baru secara manual atau impor daftar tamu dari Excel/CSV.
              </p>
            </div>
          ) : (
            <>
              {/* Desktop High-Density Table */}
              <div className="hidden md:block rounded-3xl bg-surface border border-border-warm overflow-hidden shadow-[var(--shadow-soft)]">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead className="bg-ivory border-b border-border-warm text-ink-muted">
                    <tr>
                      <th className="py-3.5 px-4 font-semibold">Nama Tamu</th>
                      <th className="py-3.5 px-4 font-semibold">Kelompok</th>
                      <th className="py-3.5 px-4 font-semibold">WhatsApp</th>
                      <th className="py-3.5 px-4 font-semibold">Status Kirim</th>
                      <th className="py-3.5 px-4 font-semibold text-right">Tautan &amp; Kirim WA</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-warm">
                    {filteredGuests.map((guest) => {
                      const personalUrl = buildGuestPersonalUrl(guest);
                      return (
                        <tr key={guest.id} className="hover:bg-ivory/60 transition-colors">
                          <td className="py-3 px-4">
                            <p className="font-semibold text-ink">{guest.nama}</p>
                            <p className="text-[11px] text-ink-muted font-mono truncate max-w-xs">
                              ?to={guest.kodeLink}
                            </p>
                          </td>
                          <td className="py-3 px-4">
                            <Badge tone="neutral">{guest.kelompok}</Badge>
                          </td>
                          <td className="py-3 px-4 font-mono tabular-nums text-xs text-ink-muted">
                            {guest.kontak || '-'}
                          </td>
                          <td className="py-3 px-4">
                            <select
                              value={guest.statusKirim}
                              onChange={(e) =>
                                handleUpdateGuestStatus(
                                  guest.id,
                                  e.target.value as GuestStatusKirim
                                )
                              }
                              className={`rounded-lg px-2.5 py-1 text-xs font-semibold border cursor-pointer ${
                                guest.statusKirim === 'dibuka'
                                  ? 'bg-sage/15 text-sage border-sage/30'
                                  : guest.statusKirim === 'terkirim'
                                  ? 'bg-champagne/20 text-[#8A6628] border-champagne/40'
                                  : 'bg-ivory text-ink-muted border-border-warm'
                              }`}
                            >
                              <option value="belum_dikirim">Belum Dikirim</option>
                              <option value="terkirim">Sudah Terkirim</option>
                              <option value="dibuka">Sudah Dibuka ✓</option>
                            </select>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <div className="inline-flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={async () => {
                                  await salinTeks(personalUrl);
                                  showToast({
                                    judul: `Tautan ${guest.nama} disalin`,
                                    deskripsi: personalUrl,
                                    tipe: 'success',
                                  });
                                }}
                                className="px-2.5 py-1.5 rounded-xl bg-ivory border border-border-warm text-xs font-medium text-ink hover:border-rose-clay inline-flex items-center gap-1 cursor-pointer"
                                title="Salin tautan personal"
                              >
                                <Copy className="w-3.5 h-3.5" />
                                <span>Salin Link</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => handleSendWhatsAppGuest(guest)}
                                className="px-3 py-1.5 rounded-xl bg-[#25D366] text-white text-xs font-semibold hover:opacity-95 inline-flex items-center gap-1.5 cursor-pointer"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                <span>Kirim WA</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => handleDeleteSingleGuest(guest)}
                                className="p-1.5 rounded-xl text-danger hover:bg-danger/10 cursor-pointer"
                                title="Hapus tamu"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="md:hidden space-y-3">
                {filteredGuests.map((guest) => {
                  const personalUrl = buildGuestPersonalUrl(guest);
                  return (
                    <div
                      key={guest.id}
                      className="rounded-2xl bg-surface border border-border-warm p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-ink">{guest.nama}</p>
                          <p className="text-xs text-ink-muted">
                            {guest.kelompok} {guest.kontak ? `• ${guest.kontak}` : ''}
                          </p>
                        </div>
                        <select
                          value={guest.statusKirim}
                          onChange={(e) =>
                            handleUpdateGuestStatus(
                              guest.id,
                              e.target.value as GuestStatusKirim
                            )
                          }
                          className="rounded-lg bg-ivory border border-border-warm px-2 py-1 text-[11px] font-semibold text-ink"
                        >
                          <option value="belum_dikirim">Belum Dikirim</option>
                          <option value="terkirim">Terkirim</option>
                          <option value="dibuka">Dibuka ✓</option>
                        </select>
                      </div>

                      <div className="flex items-center gap-2 pt-2 border-t border-border-warm">
                        <button
                          type="button"
                          onClick={async () => {
                            await salinTeks(personalUrl);
                            showToast({
                              judul: `Tautan ${guest.nama} disalin`,
                              deskripsi: personalUrl,
                              tipe: 'success',
                            });
                          }}
                          className="flex-1 py-2 rounded-xl bg-ivory border border-border-warm text-xs font-semibold text-ink inline-flex items-center justify-center gap-1.5"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>Salin Link</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleSendWhatsAppGuest(guest)}
                          className="flex-1 py-2 rounded-xl bg-[#25D366] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>Kirim WA</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 3: RSVP (DAFTAR & EKSPOR EXCEL/CSV)                              */}
      {/* ==================================================================== */}
      {activeTab === 'rsvp' && (
        <div className="space-y-6">
          <div className="rounded-3xl bg-surface border border-border-warm p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'semua', label: `Semua (${rsvps.length})` },
                  { id: 'hadir', label: `Hadir (${stats.hadirCount})` },
                  { id: 'tidak', label: `Tidak Hadir (${stats.totalTidakHadir})` },
                  { id: 'ragu', label: `Masih Ragu (${stats.raguCount})` },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setRsvpFilter(item.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                    rsvpFilter === item.id
                      ? 'bg-ink text-ivory'
                      : 'bg-ivory border border-border-warm text-ink-muted hover:text-ink'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={rsvpSearch}
                onChange={(e) => setRsvpSearch(e.target.value)}
                placeholder="Cari nama tamu RSVP..."
                className="rounded-xl bg-ivory border border-border-warm px-3 py-1.5 text-xs text-ink focus:outline-none focus:border-rose-clay"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                leftIcon={<Download className="w-3.5 h-3.5" />}
                onClick={() => handleExportRsvp('xlsx')}
              >
                Ekspor Excel (.xlsx)
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                leftIcon={<Download className="w-3.5 h-3.5" />}
                onClick={() => handleExportRsvp('csv')}
              >
                Ekspor CSV
              </Button>
            </div>
          </div>

          <div className="rounded-3xl bg-surface border border-border-warm overflow-hidden shadow-[var(--shadow-soft)]">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead className="bg-ivory border-b border-border-warm text-ink-muted">
                  <tr>
                    <th className="py-3.5 px-4 font-semibold">Nama Tamu</th>
                    <th className="py-3.5 px-4 font-semibold">Status Kehadiran</th>
                    <th className="py-3.5 px-4 font-semibold text-right">Jumlah (Pax)</th>
                    <th className="py-3.5 px-4 font-semibold">Catatan</th>
                    <th className="py-3.5 px-4 font-semibold text-right">Waktu</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-warm">
                  {filteredRsvps.map((r) => (
                    <tr key={r.id} className="hover:bg-ivory/60 transition-colors">
                      <td className="py-3 px-4 font-semibold text-ink">{r.nama}</td>
                      <td className="py-3 px-4">
                        {r.hadir === 'hadir' ? (
                          <Badge tone="sage">Hadir ✓</Badge>
                        ) : r.hadir === 'tidak' ? (
                          <Badge tone="danger">Tidak Hadir</Badge>
                        ) : (
                          <Badge tone="gold">Masih Ragu</Badge>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-ink">
                        {r.hadir === 'hadir' ? `${r.jumlah} orang` : '-'}
                      </td>
                      <td className="py-3 px-4 text-ink-muted max-w-md">{r.catatan || '-'}</td>
                      <td className="py-3 px-4 text-right font-mono text-xs text-ink-muted">
                        {formatWaktuRelatif(r.waktu)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 4: UCAPAN (MODERASI TAMPIL/SEMBUNYIKAN/HAPUS + EKSPOR)           */}
      {/* ==================================================================== */}
      {activeTab === 'ucapan' && (
        <div className="space-y-6">
          <div className="rounded-3xl bg-surface border border-border-warm p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-semibold text-ink">
                Moderasi Ucapan &amp; Doa Restu ({wishes.length})
              </h2>
              <p className="text-xs text-ink-muted">
                Anda dapat menyembunyikan atau menghapus ucapan sebelum tampil di halaman undangan publik.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                leftIcon={<Download className="w-3.5 h-3.5" />}
                onClick={() => handleExportWishes('xlsx')}
              >
                Ekspor Excel (.xlsx)
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                leftIcon={<Download className="w-3.5 h-3.5" />}
                onClick={() => handleExportWishes('csv')}
              >
                Ekspor CSV
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {wishes.map((w) => (
              <div
                key={w.id}
                className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 transition-all ${
                  w.tampil
                    ? 'bg-surface border-border-warm'
                    : 'bg-ivory/60 border-border-warm opacity-65'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-ink">{w.nama}</span>
                    <div className="flex items-center gap-2">
                      <Badge tone={w.tampil ? 'sage' : 'gold'}>
                        {w.tampil ? 'Ditampilkan' : 'Disembunyikan'}
                      </Badge>
                      <span className="text-[11px] font-mono text-ink-muted">
                        {formatWaktuRelatif(w.waktu)}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
                    &ldquo;{w.isi}&rdquo;
                  </p>
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-border-warm">
                  <button
                    type="button"
                    onClick={() => handleToggleWishVisibility(w)}
                    className="px-3 py-1.5 rounded-xl bg-ivory border border-border-warm text-xs font-medium text-ink hover:border-rose-clay inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {w.tampil ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>Sembunyikan</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5 text-sage" />
                        <span>Tampilkan</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteWish(w)}
                    className="px-3 py-1.5 rounded-xl text-xs font-medium text-danger hover:bg-danger/10 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Hapus</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 5: PENGATURAN (SLUG, PRIVASI, GANTI TEMPLATE, ZONA BAHAYA)       */}
      {/* ==================================================================== */}
      {activeTab === 'pengaturan' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Tautan, Kata Sandi, Kedaluwarsa, Ganti Template */}
          <form
            onSubmit={handleSaveSettings}
            className="lg:col-span-7 rounded-3xl bg-surface border border-border-warm p-6 space-y-5 shadow-[var(--shadow-soft)]"
          >
            <div>
              <h2 className="font-display text-xl font-semibold text-ink">
                Pengaturan Tautan &amp; Privasi Undangan
              </h2>
              <p className="text-xs text-ink-muted mt-0.5">
                Atur alamat unik undangan, kata sandi akses tamu, dan tanggal kedaluwarsa.
              </p>
            </div>

            <Input
              label="Slug Tautan Publik (undangin.id/#/u/...)"
              required
              value={slugInput}
              onChange={(e) => setSlugInput(e.target.value)}
            />

            <Input
              label="Kata Sandi Undangan (Opsional)"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              placeholder="Kosongkan bila undangan dapat dibuka tanpa kata sandi"
            />

            <Input
              label="Tanggal Kedaluwarsa Undangan (Opsional)"
              type="date"
              value={expiryInput}
              onChange={(e) => setExpiryInput(e.target.value)}
            />

            <div className="pt-2 border-t border-border-warm flex flex-wrap items-center justify-between gap-3">
              <Button
                type="button"
                variant="outline"
                leftIcon={<Layers className="w-4 h-4" />}
                onClick={() => setTemplateModalOpen(true)}
              >
                Ganti Template ({currentTemplate?.nama})
              </Button>

              <Button type="submit" loading={savingSettings}>
                Simpan Pengaturan
              </Button>
            </div>
          </form>

          {/* Right: Danger Zone (Hapus Undangan & Hapus Akun) */}
          <div className="lg:col-span-5 rounded-3xl bg-surface border border-danger/30 p-6 space-y-5">
            <div className="flex items-center gap-2 text-danger">
              <AlertTriangle className="w-5 h-5" />
              <h2 className="font-display text-xl font-semibold">Zona Bahaya &amp; Privasi</h2>
            </div>

            <div className="p-4 rounded-2xl bg-ivory border border-border-warm space-y-2.5">
              <p className="text-xs sm:text-sm font-semibold text-ink">Hapus Undangan Ini</p>
              <p className="text-xs text-ink-muted">
                Menghapus undangan <strong>{coupleNames}</strong> secara permanen dari akun Anda.
              </p>
              <Button
                type="button"
                variant="danger"
                size="sm"
                onClick={() => setDeleteInvModalOpen(true)}
              >
                Hapus Undangan Ini
              </Button>
            </div>

            <div className="p-4 rounded-2xl bg-danger/5 border border-danger/25 space-y-2.5">
              <p className="text-xs sm:text-sm font-semibold text-danger">
                Hapus Akun Beserta Seluruh Data
              </p>
              <p className="text-xs text-ink-muted">
                Menghapus akun pasangan Anda beserta seluruh undangan, daftar tamu, RSVP, ucapan, dan riwayat transaksi dari penyimpanan.
              </p>
              <Button
                type="button"
                variant="danger"
                size="sm"
                onClick={() => setDeleteAccountModalOpen(true)}
              >
                Hapus Akun &amp; Data Pribadi
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MOBILE BOTTOM NAVIGATION BAR                                         */}
      {/* ==================================================================== */}
      <nav
        aria-label="Navigasi Bawah Undangan"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-surface/95 backdrop-blur-md border-t border-border-warm px-2 py-2 flex items-center justify-around"
      >
        {(
          [
            { id: 'ringkasan', label: 'Ringkasan', icon: BarChart3 },
            { id: 'tamu', label: 'Tamu', icon: Users },
            { id: 'rsvp', label: 'RSVP', icon: UserCheck },
            { id: 'ucapan', label: 'Ucapan', icon: MessageSquareHeart },
            { id: 'pengaturan', label: 'Pengaturan', icon: Settings },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleSelectTab(tab.id)}
              className={`flex flex-col items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-semibold cursor-pointer ${
                active ? 'text-rose-clay' : 'text-ink-muted'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* ==================================================================== */}
      {/* MODALS                                                               */}
      {/* ==================================================================== */}
      {/* 1. Tambah Tamu Manual */}
      <Modal
        open={addGuestModalOpen}
        onClose={() => setAddGuestModalOpen(false)}
        judul="Tambah Tamu Undangan"
        deskripsi="Tautan personal (?to=Nama+Tamu) akan dibuat otomatis setelah disimpan."
        ukuran="sm"
      >
        <form onSubmit={handleAddGuestManual} className="space-y-4">
          <Input
            label="Nama Lengkap / Sapaan Tamu"
            required
            value={newGuestNama}
            onChange={(e) => setNewGuestNama(e.target.value)}
            placeholder="Contoh: Bapak Budi Santoso & Keluarga"
          />

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-ink">Kelompok Tamu</label>
            <input
              type="text"
              list="guest-group-suggestions"
              value={newGuestKelompok}
              onChange={(e) => setNewGuestKelompok(e.target.value)}
              placeholder="Pilih atau ketik kelompok baru..."
              className="w-full min-h-[42px] rounded-xl bg-ivory border border-border-warm px-3.5 py-2 text-sm text-ink"
            />
            <datalist id="guest-group-suggestions">
              {guestGroups.map((grp) => (
                <option key={grp} value={grp} />
              ))}
            </datalist>
          </div>

          <Input
            label="Nomor WhatsApp (Opsional)"
            value={newGuestKontak}
            onChange={(e) => setNewGuestKontak(e.target.value)}
            placeholder="Contoh: 081234567890"
          />

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setAddGuestModalOpen(false)}>
              Batal
            </Button>
            <Button type="submit" loading={addingGuest}>
              Simpan Tamu
            </Button>
          </div>
        </form>
      </Modal>

      {/* 2. Impor Excel / CSV */}
      <GuestImportModal
        open={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        existingGuestNames={guests.map((g) => g.nama)}
        onConfirmImport={handleImportGuestsConfirm}
      />

      {/* 3. Hapus Semua Data Tamu */}
      <Modal
        open={clearGuestsModalOpen}
        onClose={() => setClearGuestsModalOpen(false)}
        judul="Hapus Seluruh Data Tamu?"
        deskripsi="Seluruh nama, kelompok, dan nomor WhatsApp tamu pada undangan ini akan dihapus secara permanen."
        ukuran="sm"
      >
        <div className="flex items-center justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={() => setClearGuestsModalOpen(false)}>
            Batal
          </Button>
          <Button type="button" variant="danger" onClick={handleClearAllGuests}>
            Ya, Hapus {guests.length} Data Tamu
          </Button>
        </div>
      </Modal>

      {/* 4. Ganti Template */}
      <TemplateSwitchModal
        open={templateModalOpen}
        onClose={() => setTemplateModalOpen(false)}
        templates={templates}
        currentTemplateId={invitation.templateId}
        currentConfig={invitation.config}
        userPlan="eksklusif"
        onConfirmSwitch={handleTemplateSwitchConfirm}
      />

      {/* 5. Hapus Undangan */}
      <Modal
        open={deleteInvModalOpen}
        onClose={() => setDeleteInvModalOpen(false)}
        judul="Konfirmasi Hapus Undangan"
        deskripsi={`Apakah Anda yakin ingin menghapus undangan ${coupleNames}?`}
        ukuran="sm"
      >
        <div className="flex items-center justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={() => setDeleteInvModalOpen(false)}>
            Batal
          </Button>
          <Button type="button" variant="danger" onClick={handleDeleteInvitationConfirm}>
            Hapus Permanen
          </Button>
        </div>
      </Modal>

      {/* 6. Hapus Akun Beserta Data (Konfirmasi Ketik Kata Kunci) */}
      <Modal
        open={deleteAccountModalOpen}
        onClose={() => {
          setDeleteAccountModalOpen(false);
          setDeleteAccountKeyword('');
        }}
        judul="Hapus Akun & Seluruh Data Pribadi"
        deskripsi="Tindakan ini akan menghapus akun Anda beserta seluruh undangan, daftar tamu, RSVP, dan ucapan. Ketik kata kunci HAPUS AKUN di bawah ini untuk mengonfirmasi."
        ukuran="sm"
      >
        <div className="space-y-4">
          <Input
            label='Ketik "HAPUS AKUN" untuk konfirmasi'
            value={deleteAccountKeyword}
            onChange={(e) => setDeleteAccountKeyword(e.target.value)}
            placeholder="HAPUS AKUN"
          />
          <div className="flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setDeleteAccountModalOpen(false)}
            >
              Batal
            </Button>
            <Button
              type="button"
              variant="danger"
              disabled={deleteAccountKeyword.trim().toUpperCase() !== 'HAPUS AKUN'}
              onClick={handleDeleteAccountConfirm}
            >
              Konfirmasi Hapus Akun
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
