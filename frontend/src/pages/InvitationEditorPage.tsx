import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Apple,
  ArrowLeft,
  Battery,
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
  RotateCw,
  Signal,
  Smartphone,
  Sparkles,
  Tablet,
  Undo2,
  Wifi,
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

const AndroidIcon: React.FC<{ className?: string }> = ({ className = 'w-3.5 h-3.5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M17.523 15.3414c-.5511 0-.9993-.4486-.9993-.9997s.4482-.9993.9993-.9993c.551 0 .9996.4482.9996.9993 0 .5511-.4486.9997-.9996.9997m-11.046 0c-.5511 0-.9993-.4486-.9993-.9997s.4482-.9993.9993-.9993c.5511 0 .9996.4482.9996.9993 0 .5511-.4485.9997-.9996.9997m11.4045-6.02l1.9973-3.4592a.416.416 0 00-.1523-.5676.416.416 0 00-.5676.1523l-2.0223 3.503C15.5833 7.8288 13.8553 7.288 12 7.288s-3.5833.5408-5.1366 1.1619L4.841 4.9469a.416.416 0 00-.5676-.1523.416.416 0 00-.1523.5676l1.9973 3.4592C2.6889 10.7412.3333 14.2818.3333 18.3611h23.3334c0-4.0793-2.3556-7.6199-5.7867-9.0397" />
  </svg>
);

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
  const [previewDevice, setPreviewDevice] = useState<'iphone' | 'android' | 'tablet'>('iphone');
  const [phoneSize, setPhoneSize] = useState<'standard' | 'wide'>('standard');
  const [previewRefreshKey, setPreviewRefreshKey] = useState<number>(0);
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

  // Plan & Paid status simulation
  const [activePlanTier, setActivePlanTier] = useState<PlanTier>('eksklusif');
  const [hasActivePaidPlan, setHasActivePaidPlan] = useState<boolean>(true);

  const formScrollRef = useRef<HTMLDivElement | null>(null);

  // Load initial invitation, templates, and orders
  useEffect(() => {
    let mounted = true;
    setLoading(true);

    const targetId = id || 'inv-laras-bima';
    Promise.all([
      dataLayer.getInvitation(targetId),
      dataLayer.getTemplates(),
      dataLayer.listOrders(),
    ]).then(([invData, tplList, ordList]) => {
      if (!mounted) return;

      const baseInv: Invitation = invData || {
        ...structuredClone(sampleInvitation),
        id: targetId,
        slug: targetId.replace(/^inv-/, '') || 'pasangan-bahagia',
        status: 'draf',
      };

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

      await dataLayer.saveInvitation(updatedInvitation);
      setInvitation(updatedInvitation);
      setSaveStatus('saved');
      setLastSavedLabel('baru saja');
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

    await dataLayer.saveInvitation(nextInv);
    setInvitation(nextInv);
    showToast({
      judul: 'Selamat! Undangan berhasil diterbitkan',
      deskripsi: `Tautan publik aktif di undangin.id/#/u/${nextInv.slug}`,
      tipe: 'success',
    });
  };

  const handleActivateDemoPlan = async () => {
    if (!invitation) return;
    const newOrder = await dataLayer.createOrder({
      userId: invitation.ownerId,
      invitationId: invitation.id,
      planId: activePlanTier,
      jumlah: activePlanTier === 'eksklusif' ? 299000 : 179000,
      metode: 'QRIS (Simulasi Demo)',
    });
    await dataLayer.markOrderPaid(newOrder.id);
    setOrders((prev) => [{ ...newOrder, status: 'lunas' }, ...prev]);
    setHasActivePaidPlan(true);
    showToast({
      judul: `Paket ${activePlanTier.toUpperCase()} diaktifkan`,
      deskripsi: 'Sekarang Anda dapat langsung menerbitkan undangan ini.',
      tipe: 'success',
    });
  };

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

            {/* Quick Plan & Status Bar for Testing */}
            <div className="pt-2 border-t border-border-warm flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-muted">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span>Simulasi Paket:</span>
                {(['basic', 'premium', 'eksklusif'] as PlanTier[]).map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setActivePlanTier(tier)}
                    className={`px-2 py-0.5 rounded-md font-semibold uppercase transition-colors cursor-pointer ${
                      activePlanTier === tier
                        ? 'bg-ink text-ivory'
                        : 'bg-ivory border border-border-warm text-ink-muted hover:text-ink'
                    }`}
                  >
                    {tier}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setHasActivePaidPlan((prev) => !prev)}
                className={`px-2.5 py-0.5 rounded-md font-semibold cursor-pointer ${
                  hasActivePaidPlan
                    ? 'bg-sage/15 text-sage'
                    : 'bg-warning/15 text-warning'
                }`}
              >
                {hasActivePaidPlan ? 'Status: Paket Aktif (Lunas)' : 'Status: Draf Belum Bayar'}
              </button>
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

        {/* RIGHT COLUMN: Sticky Live Preview Frame (No WebGL to save resources) */}
        <div
          className={`${
            mobileTab === 'preview' ? 'flex' : 'hidden lg:flex'
          } lg:col-span-6 xl:col-span-6 lg:sticky lg:top-16 lg:h-[calc(100dvh-64px)] bg-ivory-dark/60 flex-col items-center justify-between p-2.5 sm:p-3 overflow-hidden`}
        >
          {/* Top Preview Toolbar: Authentic iPhone, Android, and Tablet Switcher */}
          <div className="w-full flex flex-wrap items-center justify-between gap-2 bg-surface border border-border-warm rounded-2xl px-3.5 py-2 shadow-2xs shrink-0">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-sage animate-pulse" />
              <span className="text-xs font-semibold text-ink">
                Pratinjau Layar{' '}
                {previewDevice === 'iphone'
                  ? 'iPhone'
                  : previewDevice === 'android'
                  ? 'Android'
                  : 'Tab'}{' '}
                • {activeTheme.nama}
              </span>
              <span className="hidden sm:inline text-[11px] text-ink-muted">
                (Responsif &amp; Hemat Daya)
              </span>
            </div>

            {/* Device Switcher (iPhone vs Android vs Tab) + Sub-sizes + Quick Actions */}
            <div className="flex items-center gap-2">
              {/* Primary Device Toggle: iPhone vs Android vs Tab */}
              <div className="inline-flex items-center rounded-xl bg-ivory p-0.5 border border-border-warm shadow-2xs">
                <button
                  type="button"
                  onClick={() => setPreviewDevice('iphone')}
                  title="Tampilan layar Apple iPhone (iOS)"
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                    previewDevice === 'iphone'
                      ? 'bg-ink text-ivory shadow-xs font-semibold'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  <Apple className="w-3.5 h-3.5" />
                  <span>iPhone</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDevice('android')}
                  title="Tampilan layar smartphone Android"
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                    previewDevice === 'android'
                      ? 'bg-ink text-ivory shadow-xs font-semibold'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  <AndroidIcon className="w-3.5 h-3.5" />
                  <span>Android</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDevice('tablet')}
                  title="Tampilan layar tablet / iPad (Tab)"
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                    previewDevice === 'tablet'
                      ? 'bg-ink text-ivory shadow-xs font-semibold'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  <Tablet className="w-3.5 h-3.5" />
                  <span>Tab</span>
                </button>
              </div>

              {/* Sub-selector for iPhone / Android / Tab */}
              {previewDevice === 'iphone' ? (
                <div className="inline-flex items-center rounded-xl bg-ivory p-0.5 border border-border-warm shadow-2xs">
                  <button
                    type="button"
                    onClick={() => setPhoneSize('standard')}
                    title="iPhone standar (375px)"
                    className={`px-2 py-0.5 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                      phoneSize === 'standard'
                        ? 'bg-rose-clay text-ivory font-semibold'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    375px
                  </button>
                  <button
                    type="button"
                    onClick={() => setPhoneSize('wide')}
                    title="iPhone Pro Max (402px)"
                    className={`px-2 py-0.5 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                      phoneSize === 'wide'
                        ? 'bg-rose-clay text-ivory font-semibold'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    402px
                  </button>
                </div>
              ) : previewDevice === 'android' ? (
                <div className="inline-flex items-center rounded-xl bg-ivory p-0.5 border border-border-warm shadow-2xs">
                  <button
                    type="button"
                    onClick={() => setPhoneSize('standard')}
                    title="Android standar (360px)"
                    className={`px-2 py-0.5 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                      phoneSize === 'standard'
                        ? 'bg-rose-clay text-ivory font-semibold'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    360px
                  </button>
                  <button
                    type="button"
                    onClick={() => setPhoneSize('wide')}
                    title="Android layar lebar (412px)"
                    className={`px-2 py-0.5 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                      phoneSize === 'wide'
                        ? 'bg-rose-clay text-ivory font-semibold'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    412px
                  </button>
                </div>
              ) : (
                <span className="text-[11px] font-medium text-ink-muted px-2 py-1 rounded-xl bg-ivory border border-border-warm tabular-nums hidden sm:inline">
                  560px
                </span>
              )}

              {/* Refresh Preview */}
              <button
                type="button"
                onClick={() => setPreviewRefreshKey((k) => k + 1)}
                title="Muat ulang pratinjau animasi & musik"
                className="p-1.5 rounded-xl bg-surface border border-border-warm text-ink-muted hover:text-ink hover:border-rose-clay/50 transition-colors cursor-pointer"
              >
                <RotateCw className="w-3.5 h-3.5" />
              </button>

              {/* Open in New Window/Tab */}
              <a
                href={`/#/u/${formValue.undanganMeta.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                title="Buka undangan di tab browser baru"
                className="p-1.5 rounded-xl bg-surface border border-border-warm text-ink-muted hover:text-ink hover:border-rose-clay/50 transition-colors inline-flex items-center gap-1 text-xs"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Live Preview Frame Container */}
          <div className="flex-1 w-full flex items-center justify-center overflow-hidden my-auto py-2">
            {/* Native Mobile Screen (when editor is opened on an actual mobile device) */}
            <div className="lg:hidden w-full h-[calc(100dvh-175px)] rounded-2xl overflow-hidden bg-ivory border border-border-warm shadow-md relative">
              <InvitationRenderer
                key={previewRefreshKey}
                config={formValue}
                theme={activeTheme}
                mode="preview"
                embedded={true}
                disableWebGL={true}
                invitationId={invitation.id}
                guestName="Bapak/Ibu Tamu Kehormatan"
              />
            </div>

            {/* Desktop Screen: Dynamic Chassis (iPhone vs Android vs Tablet) */}
            {previewDevice === 'iphone' ? (
              /* ========================================================== */
              /* APPLE IPHONE CHASSIS (iOS Titanium, Dynamic Island)        */
              /* ========================================================== */
              <div
                style={{
                  width: phoneSize === 'wide' ? '402px' : '375px',
                  maxWidth: '100%',
                  height: '100%',
                  maxHeight: 'min(calc(100dvh - 150px), 730px)',
                  minHeight: '480px',
                }}
                className="hidden lg:flex flex-col relative mx-auto rounded-[50px] bg-[#18181B] p-2.5 border-[3px] border-[#3F3F46] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.55),0_0_0_1px_rgba(255,255,255,0.08)] shrink-0 transition-all duration-300"
              >
                {/* Physical Titanium Action & Volume Buttons */}
                <div
                  aria-hidden="true"
                  className="absolute -left-1 top-20 w-0.5 h-4 rounded-l-sm bg-[#3F3F46]"
                />
                <div
                  aria-hidden="true"
                  className="absolute -left-1 top-27 w-0.5 h-9 rounded-l-sm bg-[#3F3F46]"
                />
                <div
                  aria-hidden="true"
                  className="absolute -left-1 top-39 w-0.5 h-9 rounded-l-sm bg-[#3F3F46]"
                />
                {/* Physical Titanium Power/Side Button */}
                <div
                  aria-hidden="true"
                  className="absolute -right-1 top-28 w-0.5 h-14 rounded-r-sm bg-[#3F3F46]"
                />
                {/* Top Speaker Ear Micro-Slit */}
                <div
                  aria-hidden="true"
                  className="absolute -top-0.5 left-1/2 -translate-x-1/2 w-12 h-0.5 rounded-full bg-[#101114]"
                />

                {/* iPhone Inner Screen Frame */}
                <div
                  style={{ backgroundColor: activeTheme.colors.background }}
                  className="w-full h-full rounded-[40px] overflow-hidden flex flex-col relative select-auto shadow-inner"
                >
                  {/* iOS Native Status Bar with Dynamic Island */}
                  <div
                    style={{
                      backgroundColor: activeTheme.colors.background,
                      color: activeTheme.colors.text,
                    }}
                    className="shrink-0 h-7 w-full flex items-center justify-between px-5 select-none z-20 opacity-80"
                  >
                    {/* Time */}
                    <span className="text-[11px] font-semibold tracking-tight w-12">9:41</span>

                    {/* Dynamic Island Pill */}
                    <div
                      aria-hidden="true"
                      className="w-22 h-4.5 rounded-full bg-black shadow-xs flex items-center justify-between px-2 text-white/40 border border-white/5"
                    >
                      <span className="w-2 h-2 rounded-full bg-[#111622] ring-1 ring-[#1E2538]" />
                      <span className="w-1.5 h-1.5 rounded-full bg-[#0E0F14]" />
                    </div>

                    {/* iOS Status Icons */}
                    <div className="flex items-center gap-1.5 w-12 justify-end">
                      <Signal className="w-3 h-3" />
                      <span className="text-[9px] font-bold">5G</span>
                      <Battery className="w-3.5 h-3.5" />
                    </div>
                  </div>

                  {/* Invitation Scrollable Web Content */}
                  <div className="flex-1 min-h-0 w-full relative">
                    <InvitationRenderer
                      key={previewRefreshKey}
                      config={formValue}
                      theme={activeTheme}
                      mode="preview"
                      embedded={true}
                      disableWebGL={true}
                      invitationId={invitation.id}
                      guestName="Bapak/Ibu Tamu Kehormatan"
                    />
                  </div>

                  {/* iOS Home Indicator Bar */}
                  <div
                    style={{ backgroundColor: activeTheme.colors.background }}
                    className="shrink-0 h-4 w-full flex items-center justify-center select-none"
                  >
                    <div
                      style={{ backgroundColor: activeTheme.colors.text }}
                      className="w-28 h-1 rounded-full opacity-20"
                    />
                  </div>
                </div>
              </div>
            ) : previewDevice === 'android' ? (
              /* ========================================================== */
              /* ANDROID CHASSIS (Galaxy/Pixel, Punch-Hole Camera)          */
              /* ========================================================== */
              <div
                style={{
                  width: phoneSize === 'wide' ? '412px' : '360px',
                  maxWidth: '100%',
                  height: '100%',
                  maxHeight: 'min(calc(100dvh - 150px), 730px)',
                  minHeight: '480px',
                }}
                className="hidden lg:flex flex-col relative mx-auto rounded-[38px] bg-[#121316] p-2 border-[2.5px] border-[#33353D] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.55),0_0_0_1px_rgba(255,255,255,0.08)] shrink-0 transition-all duration-300"
              >
                {/* Android Side Buttons (Right Edge) */}
                <div
                  aria-hidden="true"
                  className="absolute -right-1 top-24 w-0.5 h-7 rounded-r-sm bg-[#33353D]"
                />
                <div
                  aria-hidden="true"
                  className="absolute -right-1 top-34 w-0.5 h-14 rounded-r-sm bg-[#33353D]"
                />
                {/* Top Speaker Micro-Slit */}
                <div
                  aria-hidden="true"
                  className="absolute -top-0.5 left-1/2 -translate-x-1/2 w-10 h-0.5 rounded-full bg-[#0D0E11]"
                />

                {/* Android Inner Screen Frame */}
                <div
                  style={{ backgroundColor: activeTheme.colors.background }}
                  className="w-full h-full rounded-[30px] overflow-hidden flex flex-col relative select-auto shadow-inner"
                >
                  {/* Android Native Status Bar with Punch-Hole Camera */}
                  <div
                    style={{
                      backgroundColor: activeTheme.colors.background,
                      color: activeTheme.colors.text,
                    }}
                    className="shrink-0 h-6.5 w-full flex items-center justify-between px-4 select-none z-20 opacity-80"
                  >
                    {/* Android Clock */}
                    <span className="text-[11px] font-medium tracking-normal w-12">09:41</span>

                    {/* Discrete Center Punch-Hole Selfie Camera */}
                    <div
                      aria-hidden="true"
                      className="w-3 h-3 rounded-full bg-[#08090C] ring-1 ring-black/40 ring-offset-1 ring-offset-ivory flex items-center justify-center shadow-xs"
                    >
                      <span className="w-1 h-1 rounded-full bg-[#18233C]" />
                    </div>

                    {/* Android Status Icons */}
                    <div className="flex items-center gap-1.5 w-12 justify-end">
                      <Wifi className="w-3 h-3" />
                      <Signal className="w-3 h-3" />
                      <Battery className="w-3.5 h-3.5" />
                    </div>
                  </div>

                  {/* Invitation Scrollable Web Content */}
                  <div className="flex-1 min-h-0 w-full relative">
                    <InvitationRenderer
                      key={previewRefreshKey}
                      config={formValue}
                      theme={activeTheme}
                      mode="preview"
                      embedded={true}
                      disableWebGL={true}
                      invitationId={invitation.id}
                      guestName="Bapak/Ibu Tamu Kehormatan"
                    />
                  </div>

                  {/* Android Navigation Gesture Line */}
                  <div
                    style={{ backgroundColor: activeTheme.colors.background }}
                    className="shrink-0 h-3 w-full flex items-center justify-center select-none"
                  >
                    <div
                      style={{ backgroundColor: activeTheme.colors.text }}
                      className="w-20 h-0.5 rounded-full opacity-25"
                    />
                  </div>
                </div>
              </div>
            ) : (
              /* ========================================================== */
              /* TABLET CHASSIS (Tab: iPad / Galaxy Tab 560px)              */
              /* ========================================================== */
              <div
                style={{
                  width: '560px',
                  maxWidth: '100%',
                  height: '100%',
                  maxHeight: 'min(calc(100dvh - 150px), 720px)',
                  minHeight: '480px',
                }}
                className="hidden lg:flex flex-col relative mx-auto rounded-[32px] bg-[#16171A] p-3 border-[3px] border-[#383A42] shadow-[0_28px_65px_-18px_rgba(0,0,0,0.55),0_0_0_1px_rgba(255,255,255,0.08)] shrink-0 transition-all duration-300"
              >
                {/* Front-Facing Tablet Camera Pinhole in Top Bezel */}
                <div
                  aria-hidden="true"
                  className="absolute top-1.5 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-[#0D0F14] ring-1 ring-white/10 flex items-center justify-center pointer-events-none"
                >
                  <span className="w-1 h-1 rounded-full bg-[#18233C]" />
                </div>

                {/* Tablet Physical Top & Right Buttons */}
                <div
                  aria-hidden="true"
                  className="absolute -top-1 right-14 w-8 h-0.5 rounded-t-sm bg-[#383A42]"
                />
                <div
                  aria-hidden="true"
                  className="absolute -right-1 top-12 w-0.5 h-10 rounded-r-sm bg-[#383A42]"
                />

                {/* Inner Tablet Screen */}
                <div
                  style={{ backgroundColor: activeTheme.colors.background }}
                  className="w-full h-full rounded-[20px] overflow-hidden flex flex-col relative select-auto shadow-inner"
                >
                  {/* Tablet Status Bar */}
                  <div
                    style={{
                      backgroundColor: activeTheme.colors.background,
                      color: activeTheme.colors.text,
                    }}
                    className="shrink-0 h-6 w-full flex items-center justify-between px-5 select-none z-20 text-[11px] font-medium opacity-80"
                  >
                    <span>09:41 Sen, 5 Nov</span>
                    <div className="flex items-center gap-2">
                      <Wifi className="w-3 h-3" />
                      <span className="text-[10px]">100%</span>
                      <Battery className="w-3.5 h-3.5" />
                    </div>
                  </div>

                  {/* Invitation Scrollable Web Content */}
                  <div className="flex-1 min-h-0 w-full relative">
                    <InvitationRenderer
                      key={previewRefreshKey}
                      config={formValue}
                      theme={activeTheme}
                      mode="preview"
                      embedded={true}
                      disableWebGL={true}
                      invitationId={invitation.id}
                      guestName="Bapak/Ibu Tamu Kehormatan"
                    />
                  </div>

                  {/* Tablet Home Bar */}
                  <div
                    style={{ backgroundColor: activeTheme.colors.background }}
                    className="shrink-0 h-3.5 w-full flex items-center justify-center select-none"
                  >
                    <div
                      style={{ backgroundColor: activeTheme.colors.text }}
                      className="w-36 h-1 rounded-full opacity-20"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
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
        onActivateDemoPlan={handleActivateDemoPlan}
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
