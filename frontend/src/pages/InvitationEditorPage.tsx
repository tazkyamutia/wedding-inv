import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  ExternalLink,
  Eye,
  FileEdit,
  History,
  Layers,
  Loader2,
  Maximize2,
  Monitor,
  Redo2,
  Smartphone,
  Sparkles,
  Undo2,
  X,
} from 'lucide-react';
import {
  Invitation,
  InvitationConfig,
  InvitationVersion,
  Order,
  PlanTier,
  Template,
} from '../types';
import { sampleInvitation } from '../data/sampleInvitation';
import { getSampleCouple } from '../data/sampleCouples';
import { dataLayer } from '../lib/dataLayer';
import { getThemeBySlug } from '../themes';
import {
  EditorFormValue,
  invitationSchemaV1,
  SchemaGroupId,
} from '../engine/schema/invitationSchema';
import { migrateInvitationConfig } from '../engine/schema/migrate';
import {
  CompletionTask,
  computeEditorCompletion,
  mapConfigToNewTemplate,
  validateInvitationConfig,
  ValidationIssue,
} from '../engine/schema/validators';
import { InvitationRenderer } from '../engine/InvitationRenderer';
import { SchemaForm } from '../components/editor/SchemaForm';
import { VersionHistoryModal } from '../components/editor/VersionHistoryModal';
import { TemplateSwitchModal } from '../components/editor/TemplateSwitchModal';
import { PublishModal } from '../components/editor/PublishModal';
import { Badge, Button, Skeleton, useToast } from '../components/ui';

function buildEditorFormValue(inv: Invitation): EditorFormValue {
  const migrated = migrateInvitationConfig(inv.config);
  return {
    ...migrated,
    undanganMeta: {
      slug: inv.slug || 'laras-bima',
      kataSandi: inv.privasi?.kataSandi || '',
      kedaluwarsa: inv.privasi?.kedaluwarsa || '',
    },
  };
}

export const InvitationEditorPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [invitation, setInvitation] = useState<Invitation | null>(null);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);

  // Form value state + Undo/Redo history stack
  const [formValue, setFormValue] = useState<EditorFormValue>(() =>
    buildEditorFormValue(sampleInvitation)
  );
  const [history, setHistory] = useState<EditorFormValue[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const isUndoRedoAction = useRef(false);

  // Accordion & Mobile Tab states
  const [openGroups, setOpenGroups] = useState<SchemaGroupId[]>(['mempelai', 'tampilan']);
  const [mobileTab, setMobileTab] = useState<'form' | 'preview'>('form');
  const [tasksExpanded, setTasksExpanded] = useState<boolean>(false);

  // Save state
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'unsaved'>('saved');
  const [lastSavedLabel, setLastSavedLabel] = useState<string>('baru saja');

  // Modals
  const [versionModalOpen, setVersionModalOpen] = useState(false);
  const [templateModalOpen, setTemplateModalOpen] = useState(false);
  const [publishModalOpen, setPublishModalOpen] = useState(false);
  const [fullScreenPreviewOpen, setFullScreenPreviewOpen] = useState(false);
  const [fullscreenDevice, setFullscreenDevice] = useState<'desktop' | 'mobile'>('desktop');

  // Paket & status bayar undangan ini (diisi dari pesanan di server)
  const [activePlanTier, setActivePlanTier] = useState<PlanTier>('premium');
  const [hasActivePaidPlan, setHasActivePaidPlan] = useState<boolean>(false);
  const [notFound, setNotFound] = useState(false);

  const formScrollRef = useRef<HTMLDivElement | null>(null);

  // Load initial invitation, templates, and orders
  useEffect(() => {
    let mounted = true;
    setLoading(true);

    const targetId = id || '';
    Promise.all([
      dataLayer.getInvitation(targetId),
      dataLayer.getTemplates(),
      dataLayer.listOrders(),
    ]).then(([invData, tplList, ordList]) => {
      if (!mounted) return;

      // Hanya undangan milik pengguna yang bisa diedit (bukan undangan contoh/publik orang lain).
      if (!invData || invData.id === sampleInvitation.id) {
        setNotFound(true);
        setLoading(false);
        return;
      }
      const baseInv: Invitation = invData;

      // Check if URL requested a specific template or cover variant
      const queryTemplateSlug = searchParams.get('template');
      const queryCover = searchParams.get('sampul');

      let resolvedTemplate =
        tplList.find((t) => t.id === baseInv.templateId || t.slug === baseInv.templateId) ||
        tplList[0];

      if (queryTemplateSlug) {
        const foundQueryTpl = tplList.find(
          (t) => t.slug === queryTemplateSlug || t.id === queryTemplateSlug
        );
        if (foundQueryTpl) {
          resolvedTemplate = foundQueryTpl;
          const mapped = mapConfigToNewTemplate(
            baseInv.config,
            foundQueryTpl,
            'eksklusif'
          );
          baseInv.templateId = foundQueryTpl.id;
          baseInv.config = mapped.nextConfig;
        }
      }

      if (queryCover) {
        baseInv.config = {
          ...baseInv.config,
          tampilan: {
            ...baseInv.config.tampilan,
            jenisSampul: queryCover,
            efek3D: queryCover !== 'classic',
          },
        };
      }

      const queryFotoSampul = searchParams.get('fotoSampul');
      if (queryFotoSampul) {
        baseInv.config = {
          ...baseInv.config,
          fotoSampul: queryFotoSampul,
        };
      } else if (queryTemplateSlug && resolvedTemplate) {
        const couple = getSampleCouple(resolvedTemplate.themeSlug || resolvedTemplate.slug);
        if (couple.fotoSampul) {
          baseInv.config.fotoSampul = couple.fotoSampul;
        }
        if (couple.fotoWanita && baseInv.config.mempelai.wanita.foto?.includes('photo-1583939003579')) {
          baseInv.config.mempelai.wanita.foto = couple.fotoWanita;
        }
        if (couple.fotoPria && baseInv.config.mempelai.pria.foto?.includes('seed/warm-suit')) {
          baseInv.config.mempelai.pria.foto = couple.fotoPria;
        }
        if (couple.galeri && couple.galeri.length > 0) {
          baseInv.config.galeri = couple.galeri;
        }
      }

      const paidOrder = ordList.find(
        (o) => o.invitationId === baseInv.id && o.status === 'lunas'
      );

      setTemplates(tplList.filter((t) => t.aktif));
      setOrders(ordList);
      setInvitation(baseInv);

      if (paidOrder) {
        setHasActivePaidPlan(true);
        setActivePlanTier(paidOrder.planId);
      } else {
        setHasActivePaidPlan(baseInv.status === 'terbit');
        setActivePlanTier(resolvedTemplate?.paketMinimal || 'premium');
      }

      const initialFormVal = buildEditorFormValue(baseInv);
      setFormValue(initialFormVal);
      setHistory([structuredClone(initialFormVal)]);
      setHistoryIndex(0);
      setLoading(false);
    }).catch(() => {
      if (!mounted) return;
      setNotFound(true);
      setLoading(false);
    });

    return () => {
      mounted = false;
    };
  }, [id, searchParams]);

  const currentTemplate = useMemo(() => {
    if (!invitation) return templates[0] || null;
    return (
      templates.find(
        (t) => t.id === invitation.templateId || t.slug === invitation.templateId
      ) ||
      templates[0] ||
      null
    );
  }, [invitation, templates]);

  const activeTheme = useMemo(() => {
    const slug = currentTemplate?.themeSlug || currentTemplate?.slug || 'minimal-ivory';
    return getThemeBySlug(slug);
  }, [currentTemplate]);

  // Validation & Completion Progress
  const validationIssues = useMemo(
    () =>
      validateInvitationConfig(
        formValue,
        formValue.undanganMeta,
        invitation?.slug
      ),
    [formValue, invitation?.slug]
  );

  const completionReport = useMemo(
    () => computeEditorCompletion(formValue, invitation?.slug),
    [formValue, invitation?.slug]
  );

  // Handle form changes and record Undo/Redo history
  const handleFormChange = useCallback(
    (nextVal: EditorFormValue) => {
      setFormValue(nextVal);
      setSaveStatus('saving');

      if (!isUndoRedoAction.current) {
        setHistory((prev) => {
          const sliced = prev.slice(0, historyIndex + 1);
          const nextStack = [...sliced, structuredClone(nextVal)];
          return nextStack.slice(-35);
        });
        setHistoryIndex((prevIdx) => Math.min(prevIdx + 1, 34));
      }
    },
    [historyIndex]
  );

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex >= 0 && historyIndex < history.length - 1;

  const handleUndo = useCallback(() => {
    if (!canUndo) return;
    isUndoRedoAction.current = true;
    const targetIdx = historyIndex - 1;
    const snapshot = structuredClone(history[targetIdx]);
    setHistoryIndex(targetIdx);
    setFormValue(snapshot);
    setSaveStatus('saving');
    setTimeout(() => {
      isUndoRedoAction.current = false;
    }, 50);
  }, [canUndo, history, historyIndex]);

  const handleRedo = useCallback(() => {
    if (!canRedo) return;
    isUndoRedoAction.current = true;
    const targetIdx = historyIndex + 1;
    const snapshot = structuredClone(history[targetIdx]);
    setHistoryIndex(targetIdx);
    setFormValue(snapshot);
    setSaveStatus('saving');
    setTimeout(() => {
      isUndoRedoAction.current = false;
    }, 50);
  }, [canRedo, history, historyIndex]);

  // Keyboard shortcuts for Undo / Redo
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const isMod = e.metaKey || e.ctrlKey;
      if (!isMod) return;
      if (e.key.toLowerCase() === 'z' && !e.shiftKey) {
        // Only intercept if not inside native text input or let editor undo work
        if (canUndo) {
          e.preventDefault();
          handleUndo();
        }
      } else if (
        (e.key.toLowerCase() === 'z' && e.shiftKey) ||
        e.key.toLowerCase() === 'y'
      ) {
        if (canRedo) {
          e.preventDefault();
          handleRedo();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [canUndo, canRedo, handleUndo, handleRedo]);

  // Kembali dari pembayaran (?terbitkan=1): langsung buka dialog terbitkan.
  useEffect(() => {
    if (!loading && invitation && searchParams.get('terbitkan') === '1') setPublishModalOpen(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading]);

  // Debounced Auto-Save (800ms) via dataLayer
  useEffect(() => {
    if (loading || !invitation) return;

    const timer = window.setTimeout(async () => {
      const { undanganMeta, ...pureConfig } = formValue;
      const updatedInvitation: Invitation = {
        ...invitation,
        slug: undanganMeta.slug.trim() || invitation.slug,
        tanggalAcara: pureConfig.acara[0]?.tanggal
          ? `${pureConfig.acara[0].tanggal}T${pureConfig.acara[0].jamMulai || '08:00'}:00+07:00`
          : invitation.tanggalAcara,
        privasi: {
          kataSandi: undanganMeta.kataSandi?.trim() || undefined,
          kedaluwarsa: undanganMeta.kedaluwarsa?.trim() || undefined,
        },
        config: pureConfig,
      };

      try {
        await dataLayer.saveInvitation(updatedInvitation);
        setInvitation(updatedInvitation);
        setSaveStatus('saved');
        setLastSavedLabel('baru saja');
      } catch (err) {
        setSaveStatus('unsaved');
        showToast({
          judul: 'Perubahan belum tersimpan',
          deskripsi: err instanceof Error ? err.message : 'Periksa koneksi lalu coba lagi.',
          tipe: 'error',
        });
      }
    }, 800);

    return () => window.clearTimeout(timer);
  }, [formValue, loading]);

  // Toggle Accordion Group
  const handleToggleGroup = (groupId: SchemaGroupId) => {
    setOpenGroups((prev) =>
      prev.includes(groupId) ? prev.filter((g) => g !== groupId) : [...prev, groupId]
    );
  };

  // Scroll to a specific field & open its Accordion group
  const scrollToField = (grup: SchemaGroupId, fieldKey: string) => {
    setMobileTab('form');
    setOpenGroups((prev) => (prev.includes(grup) ? prev : [...prev, grup]));

    window.setTimeout(() => {
      const container = formScrollRef.current;
      const targetEl =
        (container?.querySelector(`[data-field-key="${fieldKey}"]`) as HTMLElement | null) ||
        document.getElementById(`accordion-group-${grup}`);

      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        const inputEl = targetEl.querySelector('input, textarea, select') as HTMLElement | null;
        inputEl?.focus();
      }
    }, 120);
  };

  const handleJumpToValidationIssue = (issue: ValidationIssue) => {
    scrollToField(issue.grup, issue.field);
  };

  const handleJumpToTask = (task: CompletionTask) => {
    scrollToField(task.grup, task.fieldKey);
  };

  // Create Version Snapshot (max 20 versions)
  const handleCreateVersionSnapshot = async () => {
    if (!invitation) return;
    const { undanganMeta: _, ...pureConfig } = formValue;
    const newVersion: InvitationVersion = {
      id: `ver-${Date.now()}`,
      waktu: new Date().toISOString(),
      config: structuredClone(pureConfig),
    };
    const nextVersions = [newVersion, ...(invitation.versi || [])].slice(0, 20);
    const nextInv: Invitation = {
      ...invitation,
      versi: nextVersions,
    };
    await dataLayer.saveInvitation(nextInv);
    setInvitation(nextInv);
    showToast({
      judul: 'Versi baru berhasil disimpan',
      deskripsi: `Tersimpan dalam riwayat versi (${nextVersions.length}/20).`,
      tipe: 'success',
    });
  };

  // Restore Version Snapshot
  const handleRestoreVersion = (ver: InvitationVersion) => {
    const nextVal: EditorFormValue = {
      ...migrateInvitationConfig(ver.config),
      undanganMeta: { ...formValue.undanganMeta },
    };
    handleFormChange(nextVal);
    showToast({
      judul: 'Versi berhasil dipulihkan',
      deskripsi: 'Data undangan telah dikembalikan ke titik simpan yang dipilih.',
      tipe: 'success',
    });
  };

  // Switch Template without losing data
  const handleConfirmTemplateSwitch = async (
    newTemplate: Template,
    migratedConfig: InvitationConfig
  ) => {
    if (!invitation) return;
    // Automatically save current version before switching template
    const { undanganMeta, ...currentPureConfig } = formValue;
    const autoSnapshot: InvitationVersion = {
      id: `ver-pre-tpl-${Date.now()}`,
      waktu: new Date().toISOString(),
      config: structuredClone(currentPureConfig),
    };
    const nextVersions = [autoSnapshot, ...(invitation.versi || [])].slice(0, 20);

    const nextInv: Invitation = {
      ...invitation,
      templateId: newTemplate.id,
      config: migratedConfig,
      versi: nextVersions,
    };

    const nextFormVal: EditorFormValue = {
      ...migratedConfig,
      undanganMeta,
    };

    setInvitation(nextInv);
    handleFormChange(nextFormVal);
    await dataLayer.saveInvitation(nextInv);

    showToast({
      judul: `Template diganti ke "${newTemplate.nama}"`,
      deskripsi: 'Seluruh data mempelai, acara, dan galeri tetap aman.',
      tipe: 'success',
    });
  };

  // Publish Invitation
  const handlePublishConfirm = async () => {
    if (!invitation) return;
    if (validationIssues.length > 0) {
      handleJumpToValidationIssue(validationIssues[0]);
      return;
    }

    const { undanganMeta, ...pureConfig } = formValue;
    const snapshot: InvitationVersion = {
      id: `ver-pub-${Date.now()}`,
      waktu: new Date().toISOString(),
      config: structuredClone(pureConfig),
    };

    const nextInv: Invitation = {
      ...invitation,
      slug: undanganMeta.slug.trim(),
      status: 'terbit',
      config: pureConfig,
      versi: [snapshot, ...(invitation.versi || [])].slice(0, 20),
    };

    try {
      const saved = await dataLayer.saveInvitation(nextInv);
      setInvitation(saved);
      showToast({
        judul: 'Selamat! Undangan berhasil diterbitkan',
        deskripsi: `Tautan publik aktif di ${window.location.origin}/#/u/${saved.slug}`,
        tipe: 'success',
      });
    } catch (err) {
      showToast({
        judul: 'Undangan belum bisa diterbitkan',
        deskripsi: err instanceof Error ? err.message : undefined,
        tipe: 'error',
      });
    }
  };

  /** Buat (atau lanjutkan) pesanan paket untuk undangan ini lalu buka halaman pembayaran. */
  const handleStartPayment = async () => {
    if (!invitation) return;
    try {
      const order = await dataLayer.createOrder({ invitationId: invitation.id, planId: activePlanTier });
      setPublishModalOpen(false);
      navigate(`/app/checkout/${order.id}`);
    } catch (err) {
      showToast({
        judul: 'Gagal membuat pesanan',
        deskripsi: err instanceof Error ? err.message : undefined,
        tipe: 'error',
      });
    }
  };

  if (notFound) {
    return (
      <div className="min-h-screen bg-ivory flex items-center justify-center p-6">
        <div className="max-w-md text-center space-y-4 rounded-3xl bg-surface border border-border-warm p-8">
          <h1 className="font-display text-2xl font-semibold text-ink">Undangan tidak ditemukan</h1>
          <p className="text-sm text-ink-muted">
            Undangan ini tidak ada atau bukan milik akun Anda. Buat undangan baru dari dasbor.
          </p>
          <Button type="button" onClick={() => navigate('/app')}>
            Ke Dasbor
          </Button>
        </div>
      </div>
    );
  }

  if (loading || !invitation) {
    return (
      <div className="min-h-screen bg-ivory p-6 space-y-6">
        <Skeleton className="h-14 w-full" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6">
            <Skeleton className="h-[640px] w-full" />
          </div>
          <div className="lg:col-span-6 space-y-4">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-96 w-full" />
          </div>
        </div>
      </div>
    );
  }

  const coupleTitle = `${formValue.mempelai.wanita.namaPanggilan || 'Mempelai'} & ${
    formValue.mempelai.pria.namaPanggilan || 'Pasangan'
  }`;

  return (
    <div className="min-h-screen flex flex-col bg-ivory text-ink">
      {/* ==================================================================== */}
      {/* STICKY EDITOR TOP HEADER                                             */}
      {/* ==================================================================== */}
      <header className="sticky top-0 z-30 h-16 bg-surface/95 backdrop-blur-md border-b border-border-warm px-3 sm:px-6 flex items-center justify-between gap-2">
        {/* Left: Back + Invitation Name + Save Status */}
        <div className="flex items-center gap-2.5 min-w-0">
          <Link
            to={`/app/undangan/${invitation.id}`}
            className="w-9 h-9 rounded-xl bg-ivory border border-border-warm flex items-center justify-center text-ink hover:border-rose-clay shrink-0"
            title="Kembali ke Workspace Undangan"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="font-display text-sm sm:text-base font-semibold text-ink truncate">
                Undangan {coupleTitle}
              </h1>
              <Badge variant={invitation.status === 'terbit' ? 'sage' : 'gold'}>
                {invitation.status === 'terbit' ? 'Terbit' : 'Draf'}
              </Badge>
            </div>

            <div className="flex items-center gap-2 text-[11px] text-ink-muted">
              {saveStatus === 'saving' ? (
                <span className="inline-flex items-center gap-1 text-rose-clay font-medium">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  Menyimpan...
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-sage font-medium">
                  <Check className="w-3 h-3" />
                  Tersimpan • {lastSavedLabel}
                </span>
              )}
              <span className="hidden sm:inline">•</span>
              <button
                type="button"
                onClick={() => setTemplateModalOpen(true)}
                className="hidden sm:inline-flex items-center gap-1 text-rose-clay font-medium hover:underline cursor-pointer"
              >
                <Layers className="w-3 h-3" />
                <span>Tema: {currentTemplate?.nama || activeTheme.nama} (Ganti)</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right: Undo/Redo, Version History, Fullscreen Preview, Publish */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Undo / Redo */}
          <div className="inline-flex items-center rounded-xl bg-ivory border border-border-warm p-0.5">
            <button
              type="button"
              disabled={!canUndo}
              onClick={handleUndo}
              className="p-2 rounded-lg text-ink hover:bg-surface disabled:opacity-35 cursor-pointer"
              title="Urungkan (Ctrl+Z)"
              aria-label="Urungkan perubahan"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={!canRedo}
              onClick={handleRedo}
              className="p-2 rounded-lg text-ink hover:bg-surface disabled:opacity-35 cursor-pointer"
              title="Ulangi (Ctrl+Y)"
              aria-label="Ulangi perubahan"
            >
              <Redo2 className="w-4 h-4" />
            </button>
          </div>

          {/* Ganti Template (Mobile button) */}
          <button
            type="button"
            onClick={() => setTemplateModalOpen(true)}
            className="sm:hidden p-2 rounded-xl bg-ivory border border-border-warm text-ink hover:border-rose-clay cursor-pointer"
            title="Ganti Template"
          >
            <Layers className="w-4 h-4" />
          </button>

          {/* Riwayat Versi */}
          <button
            type="button"
            onClick={() => setVersionModalOpen(true)}
            className="min-h-[38px] px-2.5 sm:px-3 py-1.5 rounded-xl bg-ivory border border-border-warm text-xs font-medium text-ink hover:border-rose-clay inline-flex items-center gap-1.5 cursor-pointer"
            title="Riwayat Versi"
          >
            <History className="w-4 h-4 text-rose-clay" />
            <span className="hidden md:inline">Riwayat Versi</span>
          </button>

          {/* Pratinjau Layar Penuh */}
          <button
            type="button"
            onClick={() => setFullScreenPreviewOpen(true)}
            className="min-h-[38px] px-2.5 sm:px-3 py-1.5 rounded-xl bg-ivory border border-border-warm text-xs font-medium text-ink hover:border-rose-clay inline-flex items-center gap-1.5 cursor-pointer"
            title="Pratinjau Layar Penuh"
          >
            <Maximize2 className="w-4 h-4 text-ink-muted" />
            <span className="hidden xl:inline">Layar Penuh</span>
          </button>

          {/* Tombol Terbitkan */}
          <Button
            type="button"
            size="sm"
            leftIcon={<Sparkles className="w-4 h-4" />}
            onClick={() => {
              if (validationIssues.length > 0) {
                showToast({
                  judul: `${validationIssues.length} data wajib perlu dilengkapi`,
                  deskripsi: validationIssues[0].pesan,
                  tipe: 'error',
                });
                handleJumpToValidationIssue(validationIssues[0]);
              }
              setPublishModalOpen(true);
            }}
          >
            Terbitkan
          </Button>
        </div>
      </header>

      {/* ==================================================================== */}
      {/* MOBILE TOP TABS ("Isi Data" vs "Pratinjau")                          */}
      {/* ==================================================================== */}
      <div className="lg:hidden sticky top-16 z-20 bg-surface border-b border-border-warm px-4 py-2 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setMobileTab('form')}
          className={`flex-1 py-2 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
            mobileTab === 'form'
              ? 'bg-ink text-ivory'
              : 'bg-ivory text-ink-muted hover:text-ink'
          }`}
        >
          <FileEdit className="w-3.5 h-3.5" />
          <span>Isi Data ({completionReport.persentase}%)</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('preview')}
          className={`flex-1 py-2 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
            mobileTab === 'preview'
              ? 'bg-ink text-ivory'
              : 'bg-ivory text-ink-muted hover:text-ink'
          }`}
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Pratinjau Langsung</span>
        </button>
      </div>

      {/* ==================================================================== */}
      {/* ==================================================================== */}
      {/* MAIN TWO-COLUMN WORKSPACE: LEFT PREVIEW (LARGE), RIGHT EDITOR (COMPACT) */}
      {/* ==================================================================== */}
      <div className="flex-1 lg:grid lg:grid-cols-12 w-full min-h-0">
        {/* LEFT / CENTER: Full Live Preview Workspace (Edge-to-edge, full height & width) */}
        <div
          className={`${
            mobileTab === 'preview' ? 'block' : 'hidden lg:block'
          } lg:col-span-8 xl:col-span-8 2xl:col-span-9 h-[calc(100dvh-64px)] overflow-hidden relative border-r border-border-warm bg-surface`}
        >
          <InvitationRenderer
            config={formValue}
            theme={activeTheme}
            mode="preview"
            embedded={true}
            disableWebGL={true}
            invitationId={invitation.id}
            guestName="Bapak/Ibu Tamu Kehormatan"
          />
        </div>

        {/* RIGHT COLUMN: Compact Independently Scrollable SchemaForm Panel */}
        <div
          ref={formScrollRef}
          className={`${
            mobileTab === 'form' ? 'block' : 'hidden lg:block'
          } lg:col-span-4 xl:col-span-4 2xl:col-span-3 h-[calc(100dvh-64px)] overflow-y-auto px-4 sm:px-5 py-4 space-y-4 bg-surface`}
        >
          {/* 1. Completion Progress Bar & Remaining Tasks */}
          <div className="rounded-2xl bg-surface border border-border-warm p-4 space-y-3 shadow-[var(--shadow-soft)]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xs sm:text-sm font-semibold text-ink">
                  Undanganmu {completionReport.persentase}% siap
                </span>
                {completionReport.persentase === 100 && (
                  <Badge variant="sage">Siap Terbit ✓</Badge>
                )}
              </div>

              <button
                type="button"
                onClick={() => setTasksExpanded((prev) => !prev)}
                className="text-xs font-medium text-rose-clay hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <span>
                  {
                    completionReport.tasks.filter((t) => !t.selesai).length
                  }{' '}
                  tugas tersisa
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
                    tasksExpanded ? 'rotate-180' : ''
                  }`}
                />
              </button>
            </div>

            {/* Progress Track */}
            <div className="w-full h-2.5 rounded-full bg-ivory-dark overflow-hidden">
              <div
                style={{ width: `${completionReport.persentase}%` }}
                className="h-full rounded-full bg-rose-clay transition-all duration-300"
              />
            </div>

            {/* Expandable Task Checklist */}
            {tasksExpanded && (
              <div className="pt-2 border-t border-border-warm grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {completionReport.tasks.map((task) => (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => handleJumpToTask(task)}
                    className={`text-left px-2.5 py-1.5 rounded-xl text-xs flex items-center gap-2 transition-colors cursor-pointer ${
                      task.selesai
                        ? 'text-ink-muted hover:bg-ivory'
                        : 'text-ink font-medium bg-rose-clay/6 hover:bg-rose-clay/12'
                    }`}
                  >
                    <CheckCircle2
                      className={`w-3.5 h-3.5 shrink-0 ${
                        task.selesai ? 'text-sage' : 'text-rose-clay'
                      }`}
                    />
                    <span className={task.selesai ? 'line-through' : ''}>{task.label}</span>
                  </button>
                ))}
              </div>
            )}

            {/* Status paket undangan ini (dari pesanan sungguhan) */}
            <div className="pt-2 border-t border-border-warm flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-muted">
              <span>
                Paket: <strong className="uppercase text-ink">{activePlanTier}</strong>
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-md font-semibold ${
                  hasActivePaidPlan ? 'bg-sage/15 text-sage' : 'bg-warning/15 text-warning'
                }`}
              >
                {hasActivePaidPlan ? 'Lunas — siap diterbitkan' : 'Draf — belum dibayar'}
              </span>
            </div>
          </div>

          {/* 2. Validation Alert Banner (if any required fields are missing) */}
          {validationIssues.length > 0 && (
            <div className="rounded-2xl bg-danger/8 border border-danger/30 p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <AlertCircle className="w-4 h-4 text-danger shrink-0" />
                <p className="text-xs text-danger font-medium truncate">
                  {validationIssues[0].pesan}
                  {validationIssues.length > 1
                    ? ` (+${validationIssues.length - 1} kolom lainnya)`
                    : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleJumpToValidationIssue(validationIssues[0])}
                className="px-3 py-1.5 rounded-xl bg-danger text-white text-xs font-semibold shrink-0 cursor-pointer"
              >
                Perbaiki
              </button>
            </div>
          )}

          {/* 3. Schema-Driven Form (8 Accordion Groups) */}
          <SchemaForm
            schema={invitationSchemaV1}
            value={formValue}
            onChange={handleFormChange}
            errors={validationIssues}
            openGroups={openGroups}
            onToggleGroup={handleToggleGroup}
            activeTheme={activeTheme}
            userPlan={activePlanTier}
            currentOriginalSlug={invitation.slug}
          />

          <div className="h-20 lg:h-6" />
        </div>
      </div>

      {/* ==================================================================== */}
      {/* FLOATING MOBILE SWITCHER BUTTON ("Isi Data" <-> "Pratinjau")         */}
      {/* ==================================================================== */}
      <div className="lg:hidden fixed bottom-5 right-5 z-40">
        <button
          type="button"
          onClick={() => setMobileTab((prev) => (prev === 'form' ? 'preview' : 'form'))}
          className="min-h-[48px] px-5 py-3 rounded-full bg-ink text-ivory text-xs font-semibold shadow-[var(--shadow-float)] inline-flex items-center gap-2 cursor-pointer"
        >
          {mobileTab === 'form' ? (
            <>
              <Eye className="w-4 h-4 text-champagne" />
              <span>Lihat Pratinjau</span>
            </>
          ) : (
            <>
              <FileEdit className="w-4 h-4 text-champagne" />
              <span>Kembali Isi Data</span>
            </>
          )}
        </button>
      </div>

      {/* ==================================================================== */}
      {/* MODALS: Version History, Template Switcher, Publish, Fullscreen      */}
      {/* ==================================================================== */}
      <VersionHistoryModal
        open={versionModalOpen}
        onClose={() => setVersionModalOpen(false)}
        versions={invitation.versi || []}
        currentConfig={formValue}
        activeTheme={activeTheme}
        onCreateSnapshot={handleCreateVersionSnapshot}
        onRestoreVersion={handleRestoreVersion}
      />

      <TemplateSwitchModal
        open={templateModalOpen}
        onClose={() => setTemplateModalOpen(false)}
        templates={templates}
        currentTemplateId={invitation.templateId}
        currentConfig={formValue}
        userPlan={activePlanTier}
        onConfirmSwitch={handleConfirmTemplateSwitch}
      />

      <PublishModal
        open={publishModalOpen}
        onClose={() => setPublishModalOpen(false)}
        invitationId={invitation.id}
        slug={formValue.undanganMeta.slug}
        status={invitation.status}
        config={formValue}
        validationIssues={validationIssues}
        hasActivePaidPlan={hasActivePaidPlan}
        activePlanTier={activePlanTier}
        onJumpToIssue={handleJumpToValidationIssue}
        onPublishConfirm={handlePublishConfirm}
        onActivateDemoPlan={handleStartPayment}
      />

      {/* Fullscreen Live Preview Modal */}
      {fullScreenPreviewOpen && (
        <div
          className="fixed inset-0 z-50 bg-stone-950/95 flex flex-col"
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau layar penuh"
        >
          {/* Top Bar Controls */}
          <div className="h-14 px-4 sm:px-6 bg-stone-900 text-ivory flex items-center justify-between border-b border-white/10 shrink-0 z-10 shadow-md">
            <div className="flex items-center gap-2.5">
              <span className="font-display text-sm sm:text-base font-semibold truncate max-w-[220px] sm:max-w-md">
                Pratinjau Layar Penuh — {coupleTitle}
              </span>
              <Badge variant="gold">{activeTheme.nama}</Badge>
            </div>

            {/* Device Switcher (Desktop Widescreen vs HP Ponsel) */}
            <div className="hidden sm:inline-flex items-center rounded-xl bg-stone-800/80 p-0.5 border border-white/10">
              <button
                type="button"
                onClick={() => setFullscreenDevice('desktop')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  fullscreenDevice === 'desktop'
                    ? 'bg-champagne text-stone-950 font-semibold shadow-sm'
                    : 'text-stone-300 hover:text-white'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                <span>Desktop Widescreen</span>
              </button>
              <button
                type="button"
                onClick={() => setFullscreenDevice('mobile')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  fullscreenDevice === 'mobile'
                    ? 'bg-champagne text-stone-950 font-semibold shadow-sm'
                    : 'text-stone-300 hover:text-white'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Layar Ponsel (HP)</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <a
                href={`/#/u/${formValue.undanganMeta.slug}`}
                target="_blank"
                rel="noreferrer"
                className="hidden md:inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-medium text-ivory transition-colors"
                title="Buka halaman publik di tab baru"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Buka Tab Baru</span>
              </a>
              <button
                type="button"
                onClick={() => setFullScreenPreviewOpen(false)}
                className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer text-white"
              >
                <X className="w-4 h-4" />
                <span>Tutup</span>
              </button>
            </div>
          </div>

          {/* Fullscreen Content Area */}
          <div className="flex-1 overflow-hidden relative flex items-center justify-center bg-stone-950">
            {fullscreenDevice === 'desktop' ? (
              <div className="w-full h-full overflow-y-auto bg-ivory">
                <InvitationRenderer
                  config={formValue}
                  theme={activeTheme}
                  mode="preview"
                  embedded={false}
                  disableWebGL={true}
                  invitationId={invitation.id}
                  guestName="Bapak/Ibu Tamu Kehormatan"
                />
              </div>
            ) : (
              <div className="w-full max-w-[420px] h-[calc(100%-2rem)] max-h-[840px] rounded-[36px] overflow-hidden shadow-2xl border-4 border-stone-800 bg-surface relative flex flex-col my-4">
                <InvitationRenderer
                  config={formValue}
                  theme={activeTheme}
                  mode="preview"
                  embedded={true}
                  disableWebGL={true}
                  invitationId={invitation.id}
                  guestName="Bapak/Ibu Tamu Kehormatan"
                />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
