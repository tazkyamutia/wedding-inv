import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Box,
  Check,
  ChevronDown,
  GripVertical,
  ImagePlus,
  Lock,
  Music,
  Pause,
  Play,
  Plus,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  GaleriItem,
  InvitationSectionState,
  PlanTier,
  SectionId,
} from '../../types';
import {
  COVER_VARIANT_MIN_PLAN,
  canAccessCoverVariant,
  mockPlans,
} from '../../data/plans';
import { ThemeDefinition } from '../../themes/types';
import { listRegisteredCoverVariants } from '../../engine/covers/registry';
import {
  EditorFormValue,
  InvitationSchema,
  SchemaFieldDefinition,
  SchemaGroupId,
  SchemaSubFieldDefinition,
} from '../../engine/schema/invitationSchema';
import {
  isSlugAvailableMock,
  isSlugFormatValid,
  TAKEN_MOCK_SLUGS,
  ValidationIssue,
} from '../../engine/schema/validators';
import {
  compressImageToWebP,
  formatFileSize,
} from '../../lib/imageCompression';
import {
  MOCK_MUSIC_TRACKS,
  MockMusicTrack,
  playMusicPreview,
  stopMusicPreview,
} from '../../lib/audioPreview';
import { Badge, Button, SafeImage, useToast } from '../ui';
import { VoiceGreetingField } from './VoiceGreetingField';

export interface SchemaFormProps {
  schema: InvitationSchema;
  value: EditorFormValue;
  onChange: (next: EditorFormValue) => void;
  errors: ValidationIssue[];
  openGroups: SchemaGroupId[];
  onToggleGroup: (groupId: SchemaGroupId) => void;
  activeTheme: ThemeDefinition;
  userPlan: PlanTier;
  currentOriginalSlug?: string;
}

const SECTION_LABELS: Record<SectionId, { nama: string; deskripsi: string }> = {
  cover: { nama: 'Sampul Pembuka (Cover)', deskripsi: 'Halaman depan dengan nama tamu & tombol buka' },
  couple: { nama: 'Profil Mempelai', deskripsi: 'Foto, nama lengkap, dan orang tua kedua mempelai' },
  countdown: { nama: 'Hitung Mundur Waktu', deskripsi: 'Timer real-time menuju hari pernikahan' },
  events: { nama: 'Jadwal & Lokasi Acara', deskripsi: 'Kartu akad/resepsi, peta, dan simpan kalender' },
  loveStory: { nama: 'Kisah Cinta', deskripsi: 'Linimasa perjalanan cinta pasangan' },
  gallery: { nama: 'Galeri Foto', deskripsi: 'Album foto pre-wedding dengan lightbox' },
  rsvp: { nama: 'Konfirmasi Kehadiran (RSVP)', deskripsi: 'Formulir kehadiran tamu' },
  gift: { nama: 'Amplop Digital & Kado', deskripsi: 'Rekening bank, QRIS, dan alamat kado' },
  wishes: { nama: 'Ucapan & Doa Restu', deskripsi: 'Dinding pesan dan doa dari para tamu' },
  closing: { nama: 'Penutup Undangan', deskripsi: 'Kalimat terima kasih dan salam hangat' },
};

function getByPath(obj: unknown, path: string): unknown {
  return path.split('.').reduce<unknown>((acc, part) => {
    if (acc && typeof acc === 'object' && part in (acc as Record<string, unknown>)) {
      return (acc as Record<string, unknown>)[part];
    }
    return undefined;
  }, obj);
}

function setByPath<T extends object>(obj: T, path: string, val: unknown): T {
  const parts = path.split('.');
  const clone = structuredClone(obj) as Record<string, unknown>;
  let curr: Record<string, unknown> = clone;

  for (let i = 0; i < parts.length - 1; i++) {
    const key = parts[i];
    const nextVal = curr[key];
    if (!nextVal || typeof nextVal !== 'object') {
      curr[key] = {};
    } else {
      curr[key] = Array.isArray(nextVal) ? [...nextVal] : { ...(nextVal as Record<string, unknown>) };
    }
    curr = curr[key] as Record<string, unknown>;
  }

  curr[parts[parts.length - 1]] = val;
  return clone as T;
}

/**
 * Menjaga agar input yang sedang diketik di HP tidak tertutup keyboard virtual.
 */
function handleMobileKeyboardVisibility(e: React.FocusEvent<HTMLElement>) {
  if (typeof window !== 'undefined' && window.innerWidth < 1024) {
    const target = e.currentTarget;
    window.setTimeout(() => {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 220);
  }
}

export const SchemaForm: React.FC<SchemaFormProps> = ({
  schema,
  value,
  onChange,
  errors,
  openGroups,
  onToggleGroup,
  activeTheme,
  userPlan,
  currentOriginalSlug,
}) => {
  const { showToast } = useToast();
  const [playingTrackId, setPlayingTrackId] = useState<string | null>(null);
  const [compressingKey, setCompressingKey] = useState<string | null>(null);
  const [compressionInfo, setCompressionInfo] = useState<Record<string, string>>({});
  const [draggedGalleryIndex, setDraggedGalleryIndex] = useState<number | null>(null);
  const [draggedSectionIndex, setDraggedSectionIndex] = useState<number | null>(null);

  useEffect(() => {
    return () => {
      stopMusicPreview();
    };
  }, []);

  const planDetails = mockPlans.find((p) => p.id === userPlan) || mockPlans[0];
  const maxGalleryPhotos = planDetails.batas.foto;
  const maxFileSizeMB = userPlan === 'eksklusif' ? 10 : userPlan === 'premium' ? 6 : 3;

  const couplePreviewText = `${value.mempelai.wanita.namaPanggilan || 'Laras'} & ${
    value.mempelai.pria.namaPanggilan || 'Bima'
  }`;

  const updateField = (key: string, nextFieldVal: unknown) => {
    onChange(setByPath(value, key, nextFieldVal));
  };

  const getFieldError = (key: string): string | undefined => {
    return errors.find((err) => err.field === key)?.pesan;
  };

  const handleSingleImageUpload = async (fieldKey: string, file: File) => {
    setCompressingKey(fieldKey);
    try {
      const result = await compressImageToWebP(file, {
        maxDimension: 1000,
        quality: 0.82,
        maxFileSizeMB,
      });
      updateField(fieldKey, result.dataUrl);
      setCompressionInfo((prev) => ({
        ...prev,
        [fieldKey]: `Dikompresi ke ${result.format}: ${formatFileSize(
          result.originalBytes
        )} → ${formatFileSize(result.compressedBytes)}`,
      }));
      showToast({
        judul: 'Foto berhasil dikompresi ke WebP',
        deskripsi: `Ukuran hemat dari ${formatFileSize(result.originalBytes)} menjadi ${formatFileSize(
          result.compressedBytes
        )}.`,
        tipe: 'success',
      });
    } catch (err) {
      showToast({
        judul: 'Gagal mengunggah gambar',
        deskripsi: err instanceof Error ? err.message : 'Terjadi kesalahan saat memproses gambar.',
        tipe: 'error',
      });
    } finally {
      setCompressingKey(null);
    }
  };

  const handleGalleryFilesUpload = async (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    if (fileArray.length === 0) return;

    const currentGallery = value.galeri || [];
    const remainingSlots = maxGalleryPhotos - currentGallery.length;

    if (remainingSlots <= 0) {
      showToast({
        judul: `Batas galeri Paket ${planDetails.nama} tercapai`,
        deskripsi: `Paket Anda mendukung maksimal ${maxGalleryPhotos} foto galeri.`,
        tipe: 'error',
      });
      return;
    }

    const filesToProcess = fileArray.slice(0, remainingSlots);
    setCompressingKey('galeri');

    try {
      const addedItems: GaleriItem[] = [];
      let totalOrig = 0;
      let totalComp = 0;

      for (const file of filesToProcess) {
        const res = await compressImageToWebP(file, {
          maxDimension: 1080,
          quality: 0.8,
          maxFileSizeMB,
        });
        totalOrig += res.originalBytes;
        totalComp += res.compressedBytes;
        addedItems.push({
          url: res.dataUrl,
          caption: file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' '),
        });
      }

      updateField('galeri', [...currentGallery, ...addedItems]);
      setCompressionInfo((prev) => ({
        ...prev,
        galeri: `${addedItems.length} foto dikompresi ke WebP (${formatFileSize(
          totalOrig
        )} → ${formatFileSize(totalComp)})`,
      }));
      showToast({
        judul: `${addedItems.length} foto ditambahkan ke galeri`,
        deskripsi: `Otomatis dikompresi ke WebP (${formatFileSize(totalOrig)} → ${formatFileSize(
          totalComp
        )}).`,
        tipe: 'success',
      });
    } catch (err) {
      showToast({
        judul: 'Gagal memproses foto galeri',
        deskripsi: err instanceof Error ? err.message : 'Pastikan format gambar valid.',
        tipe: 'error',
      });
    } finally {
      setCompressingKey(null);
    }
  };

  const renderSubFieldInput = (
    sub: SchemaSubFieldDefinition,
    itemVal: Record<string, unknown>,
    onSubChange: (subKey: string, nextSubVal: unknown) => void,
    subErrorKey: string
  ) => {
    const rawVal = String(itemVal[sub.key] ?? '');
    const errMsg = getFieldError(subErrorKey);

    if (sub.tipe === 'textarea') {
      return (
        <div key={sub.key} data-field-key={subErrorKey} className="space-y-1.5">
          <label className="block text-xs font-medium text-ink">
            {sub.label} {sub.wajib && <span className="text-danger">*</span>}
          </label>
          <textarea
            rows={2}
            value={rawVal}
            placeholder={sub.placeholder}
            onFocus={handleMobileKeyboardVisibility}
            onChange={(e) => onSubChange(sub.key, e.target.value)}
            className={`w-full rounded-xl bg-ivory px-3 py-2 text-xs sm:text-sm text-ink border transition-colors focus:outline-none ${
              errMsg ? 'border-danger' : 'border-border-warm focus:border-rose-clay'
            }`}
          />
          {errMsg && <p className="text-[11px] text-danger font-medium">{errMsg}</p>}
        </div>
      );
    }

    if (sub.tipe === 'select') {
      return (
        <div key={sub.key} data-field-key={subErrorKey} className="space-y-1.5">
          <label className="block text-xs font-medium text-ink">
            {sub.label} {sub.wajib && <span className="text-danger">*</span>}
          </label>
          <select
            value={rawVal}
            onFocus={handleMobileKeyboardVisibility}
            onChange={(e) => onSubChange(sub.key, e.target.value)}
            className="w-full min-h-[40px] rounded-xl bg-ivory px-3 py-2 text-xs sm:text-sm text-ink border border-border-warm focus:outline-none focus:border-rose-clay"
          >
            {(sub.opsi || []).map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      );
    }

    if (sub.tipe === 'image') {
      return (
        <div key={sub.key} data-field-key={subErrorKey} className="space-y-1.5">
          <label className="block text-xs font-medium text-ink">{sub.label}</label>
          <div className="flex items-center gap-3">
            {rawVal && (
              <div className="w-12 h-14 rounded-lg overflow-hidden border border-border-warm shrink-0 bg-ivory">
                <SafeImage src={rawVal} alt={sub.label} className="w-full h-full object-cover" />
              </div>
            )}
            <div className="flex-1 space-y-1.5">
              <input
                type="text"
                value={rawVal}
                placeholder="URL gambar atau unggah berkas..."
                onFocus={handleMobileKeyboardVisibility}
                onChange={(e) => onSubChange(sub.key, e.target.value)}
                className="w-full rounded-xl bg-ivory px-3 py-1.5 text-xs text-ink border border-border-warm focus:outline-none focus:border-rose-clay"
              />
              <div className="flex items-center gap-2">
                <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-surface border border-border-warm text-[11px] font-medium text-ink hover:border-rose-clay cursor-pointer">
                  <Upload className="w-3 h-3 text-rose-clay" />
                  <span>Unggah WebP</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      try {
                        const res = await compressImageToWebP(file, { maxDimension: 900, maxFileSizeMB });
                        onSubChange(sub.key, res.dataUrl);
                      } catch (err) {
                        showToast({
                          judul: 'Gagal mengunggah gambar',
                          deskripsi: err instanceof Error ? err.message : 'Format tidak didukung.',
                          tipe: 'error',
                        });
                      }
                    }}
                  />
                </label>
                <button
                  type="button"
                  onClick={() =>
                    onSubChange(
                      sub.key,
                      `https://picsum.photos/seed/momen-${Math.floor(Math.random() * 900)}/800/1000`
                    )
                  }
                  className="text-[11px] text-rose-clay hover:underline cursor-pointer"
                >
                  Pakai Foto Contoh
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div key={sub.key} data-field-key={subErrorKey} className="space-y-1.5">
        <label className="block text-xs font-medium text-ink">
          {sub.label} {sub.wajib && <span className="text-danger">*</span>}
        </label>
        <input
          type={sub.tipe}
          value={rawVal}
          placeholder={sub.placeholder}
          onFocus={handleMobileKeyboardVisibility}
          onChange={(e) => onSubChange(sub.key, e.target.value)}
          className={`w-full min-h-[40px] rounded-xl bg-ivory px-3 py-2 text-xs sm:text-sm text-ink border transition-colors focus:outline-none ${
            errMsg ? 'border-danger' : 'border-border-warm focus:border-rose-clay'
          }`}
        />
        {errMsg && <p className="text-[11px] text-danger font-medium">{errMsg}</p>}
      </div>
    );
  };

  const renderField = (field: SchemaFieldDefinition) => {
    const rawValue = getByPath(value, field.key);
    const errorMsg = getFieldError(field.key);

    switch (field.tipe) {
      case 'text':
      case 'date':
      case 'time': {
        const strVal = String(rawValue ?? '');
        return (
          <div key={field.key} data-field-key={field.key} className="space-y-1.5">
            <label className="block text-xs sm:text-sm font-medium text-ink">
              {field.label} {field.wajib && <span className="text-danger">*</span>}
            </label>
            <input
              type={field.tipe}
              value={strVal}
              placeholder={field.placeholder}
              onFocus={handleMobileKeyboardVisibility}
              onChange={(e) => updateField(field.key, e.target.value)}
              className={`w-full min-h-[44px] rounded-xl bg-surface px-3.5 py-2.5 text-sm text-ink border transition-colors focus:outline-none ${
                errorMsg ? 'border-danger bg-danger/5' : 'border-border-warm focus:border-rose-clay'
              }`}
            />
            {field.bantuan && !errorMsg && (
              <p className="text-xs text-ink-muted">{field.bantuan}</p>
            )}
            {errorMsg && <p className="text-xs text-danger font-medium">{errorMsg}</p>}
          </div>
        );
      }

      case 'textarea': {
        const strVal = String(rawValue ?? '');
        return (
          <div key={field.key} data-field-key={field.key} className="space-y-1.5">
            <label className="block text-xs sm:text-sm font-medium text-ink">
              {field.label} {field.wajib && <span className="text-danger">*</span>}
            </label>
            <textarea
              rows={3}
              value={strVal}
              placeholder={field.placeholder}
              onFocus={handleMobileKeyboardVisibility}
              onChange={(e) => updateField(field.key, e.target.value)}
              className={`w-full rounded-xl bg-surface px-3.5 py-2.5 text-sm text-ink border transition-colors focus:outline-none ${
                errorMsg ? 'border-danger bg-danger/5' : 'border-border-warm focus:border-rose-clay'
              }`}
            />
            {field.bantuan && !errorMsg && (
              <p className="text-xs text-ink-muted">{field.bantuan}</p>
            )}
            {errorMsg && <p className="text-xs text-danger font-medium">{errorMsg}</p>}
          </div>
        );
      }

      case 'select': {
        const strVal = String(rawValue ?? '');
        return (
          <div key={field.key} data-field-key={field.key} className="space-y-1.5">
            <label className="block text-xs sm:text-sm font-medium text-ink">
              {field.label} {field.wajib && <span className="text-danger">*</span>}
            </label>
            <select
              value={strVal}
              onFocus={handleMobileKeyboardVisibility}
              onChange={(e) => updateField(field.key, e.target.value)}
              className="w-full min-h-[44px] rounded-xl bg-surface px-3.5 py-2.5 text-sm text-ink border border-border-warm focus:outline-none focus:border-rose-clay"
            >
              {(field.opsi || []).map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            {field.bantuan && <p className="text-xs text-ink-muted">{field.bantuan}</p>}
          </div>
        );
      }

      case 'toggle': {
        const boolVal = Boolean(rawValue);
        return (
          <div
            key={field.key}
            data-field-key={field.key}
            className="rounded-2xl bg-surface border border-border-warm p-4 flex items-center justify-between gap-4"
          >
            <div className="space-y-0.5">
              <p className="text-sm font-medium text-ink">{field.label}</p>
              {field.bantuan && <p className="text-xs text-ink-muted">{field.bantuan}</p>}
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={boolVal}
              onClick={() => updateField(field.key, !boolVal)}
              className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                boolVal ? 'bg-rose-clay' : 'bg-border-warm'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-xs transition ${
                  boolVal ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        );
      }

      case 'color': {
        const colorVal = String(rawValue || '#B8665A');
        const swatches = field.warnaSwatches || [];
        return (
          <div key={field.key} data-field-key={field.key} className="space-y-2.5">
            <label className="block text-xs sm:text-sm font-medium text-ink">{field.label}</label>
            <div className="flex flex-wrap items-center gap-2">
              {swatches.map((hex) => {
                const isSelected = colorVal.toLowerCase() === hex.toLowerCase();
                return (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => updateField(field.key, hex)}
                    style={{ backgroundColor: hex }}
                    className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-transform cursor-pointer ${
                      isSelected ? 'scale-110 border-ink ring-2 ring-rose-clay/30' : 'border-white'
                    }`}
                    title={hex}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5 text-white drop-shadow-xs" />}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-2.5 pt-1">
              <input
                type="color"
                value={/^#[0-9A-Fa-f]{6}$/.test(colorVal) ? colorVal : '#B8665A'}
                onChange={(e) => updateField(field.key, e.target.value.toUpperCase())}
                className="w-11 h-11 rounded-xl border border-border-warm cursor-pointer bg-surface p-1"
                aria-label="Pilih warna kustom"
              />
              <input
                type="text"
                value={colorVal}
                maxLength={7}
                onFocus={handleMobileKeyboardVisibility}
                onChange={(e) => updateField(field.key, e.target.value)}
                placeholder="#B8665A"
                className={`w-36 min-h-[44px] rounded-xl bg-surface px-3.5 py-2 text-sm font-mono uppercase text-ink border focus:outline-none ${
                  errorMsg ? 'border-danger' : 'border-border-warm focus:border-rose-clay'
                }`}
              />
              <button
                type="button"
                onClick={() => updateField(field.key, activeTheme.colors.accent)}
                className="text-xs text-rose-clay font-medium hover:underline cursor-pointer"
              >
                Reset ke Bawaan Tema
              </button>
            </div>
            {errorMsg && <p className="text-xs text-danger font-medium">{errorMsg}</p>}
          </div>
        );
      }

      case 'font': {
        const selectedFont = String(rawValue || '');
        const options = field.opsi || [];
        return (
          <div key={field.key} data-field-key={field.key} className="space-y-2">
            <label className="block text-xs sm:text-sm font-medium text-ink">{field.label}</label>
            {field.bantuan && <p className="text-xs text-ink-muted">{field.bantuan}</p>}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {options.map((opt) => {
                const active = selectedFont === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => updateField(field.key, opt.value)}
                    className={`text-left p-3.5 rounded-2xl border transition-all cursor-pointer ${
                      active
                        ? 'bg-rose-clay/8 border-rose-clay ring-1 ring-rose-clay/30'
                        : 'bg-surface border-border-warm hover:border-rose-clay/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                        {opt.label}
                      </span>
                      {active && <Check className="w-3.5 h-3.5 text-rose-clay shrink-0" />}
                    </div>
                    <p
                      style={{ fontFamily: opt.value }}
                      className="text-xl text-ink truncate py-0.5"
                    >
                      {couplePreviewText}
                    </p>
                    {opt.deskripsi && (
                      <p className="text-[11px] text-ink-muted mt-1 line-clamp-1">{opt.deskripsi}</p>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        );
      }

      case 'image': {
        const imgUrl = String(rawValue ?? '');
        const isBusy = compressingKey === field.key;
        const compNote = compressionInfo[field.key];

        return (
          <div key={field.key} data-field-key={field.key} className="space-y-2">
            <label className="block text-xs sm:text-sm font-medium text-ink">{field.label}</label>
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const file = e.dataTransfer.files?.[0];
                if (file) handleSingleImageUpload(field.key, file);
              }}
              className="rounded-2xl bg-surface border border-dashed border-border-warm p-3.5 flex flex-col sm:flex-row items-center gap-4"
            >
              <div className="w-20 h-24 rounded-xl overflow-hidden bg-ivory border border-border-warm shrink-0">
                {imgUrl ? (
                  <SafeImage src={imgUrl} alt={field.label} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-ink-muted text-[11px] text-center p-2">
                    Belum ada foto
                  </div>
                )}
              </div>

              <div className="flex-1 w-full space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-clay text-white text-xs font-medium hover:bg-rose-clay-dark transition-colors cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isBusy ? 'Mengompres WebP...' : 'Pilih / Drop Foto'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleSingleImageUpload(field.key, file);
                      }}
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() =>
                      updateField(
                        field.key,
                        `https://picsum.photos/seed/potret-${Math.floor(Math.random() * 900)}/800/1000`
                      )
                    }
                    className="px-3 py-2 rounded-xl bg-ivory border border-border-warm text-xs font-medium text-ink hover:border-rose-clay cursor-pointer"
                  >
                    Foto Contoh
                  </button>

                  {imgUrl && (
                    <button
                      type="button"
                      onClick={() => updateField(field.key, '')}
                      className="px-2.5 py-2 rounded-xl text-xs font-medium text-danger hover:bg-danger/10 cursor-pointer"
                    >
                      Hapus
                    </button>
                  )}
                </div>

                <input
                  type="text"
                  value={imgUrl.startsWith('data:') ? 'Data gambar WebP terkompresi lokal' : imgUrl}
                  readOnly={imgUrl.startsWith('data:')}
                  onFocus={handleMobileKeyboardVisibility}
                  onChange={(e) => updateField(field.key, e.target.value)}
                  placeholder="Atau tempel URL gambar..."
                  className="w-full rounded-xl bg-ivory px-3 py-1.5 text-xs text-ink-muted border border-border-warm focus:outline-none focus:border-rose-clay"
                />

                {compNote ? (
                  <p className="text-[11px] font-medium text-sage">{compNote}</p>
                ) : (
                  field.bantuan && <p className="text-[11px] text-ink-muted">{field.bantuan}</p>
                )}
              </div>
            </div>
          </div>
        );
      }

      case 'imageList': {
        const items = (Array.isArray(rawValue) ? rawValue : []) as GaleriItem[];
        const isBusy = compressingKey === 'galeri';
        const compNote = compressionInfo.galeri;

        const moveGalleryItem = (fromIdx: number, toIdx: number) => {
          if (toIdx < 0 || toIdx >= items.length) return;
          const next = [...items];
          const [moved] = next.splice(fromIdx, 1);
          next.splice(toIdx, 0, moved);
          updateField('galeri', next);
        };

        return (
          <div key={field.key} data-field-key={field.key} className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs sm:text-sm font-medium text-ink">{field.label}</label>
              <Badge variant={items.length >= maxGalleryPhotos ? 'gold' : 'sage'}>
                Kuota Paket {planDetails.nama}: {items.length} / {maxGalleryPhotos} Foto (Maks {maxFileSizeMB}MB/foto)
              </Badge>
            </div>

            {field.bantuan && <p className="text-xs text-ink-muted">{field.bantuan}</p>}

            {/* Drag and Drop Upload Box */}
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (e.dataTransfer.files?.length) {
                  handleGalleryFilesUpload(e.dataTransfer.files);
                }
              }}
              className="rounded-2xl bg-surface border-2 border-dashed border-border-warm hover:border-rose-clay/60 transition-colors p-5 text-center space-y-2.5"
            >
              <div className="w-10 h-10 rounded-2xl bg-rose-clay/10 text-rose-clay flex items-center justify-center mx-auto">
                <ImagePlus className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <p className="text-xs sm:text-sm font-semibold text-ink">
                  {isBusy
                    ? 'Sedang mengompres gambar ke WebP...'
                    : 'Seret & lepas foto ke sini, atau pilih dari perangkat'}
                </p>
                <p className="text-xs text-ink-muted">
                  Otomatis dikonversi & dikompres ke format WebP ringan melalui Canvas
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-clay text-white text-xs font-medium hover:bg-rose-clay-dark cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Pilih Berkas Foto</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files) handleGalleryFilesUpload(e.target.files);
                    }}
                  />
                </label>

                <button
                  type="button"
                  disabled={items.length >= maxGalleryPhotos}
                  onClick={() => {
                    if (items.length >= maxGalleryPhotos) return;
                    const seed = Math.floor(100 + Math.random() * 899);
                    updateField('galeri', [
                      ...items,
                      {
                        url: `https://picsum.photos/seed/galeri-${seed}/800/1000`,
                        caption: `Momen Bahagia #${items.length + 1}`,
                      },
                    ]);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-ivory border border-border-warm text-xs font-medium text-ink hover:border-rose-clay disabled:opacity-40 cursor-pointer"
                >
                  + Tambah Foto Contoh
                </button>
              </div>
              {compNote && <p className="text-xs font-medium text-sage pt-1">{compNote}</p>}
            </div>

            {/* Gallery Sortable List */}
            {items.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {items.map((item, idx) => (
                  <div
                    key={`${idx}-${item.url.slice(-18)}`}
                    draggable
                    onDragStart={() => setDraggedGalleryIndex(idx)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (draggedGalleryIndex !== null && draggedGalleryIndex !== idx) {
                        moveGalleryItem(draggedGalleryIndex, idx);
                      }
                      setDraggedGalleryIndex(null);
                    }}
                    className="rounded-2xl bg-surface border border-border-warm p-2.5 flex items-center gap-3 group"
                  >
                    <div
                      className="text-ink-muted cursor-grab active:cursor-grabbing p-1"
                      title="Seret untuk mengurutkan"
                    >
                      <GripVertical className="w-4 h-4" />
                    </div>

                    <div className="w-14 h-16 rounded-xl overflow-hidden bg-ivory border border-border-warm shrink-0 relative">
                      <SafeImage
                        src={item.url}
                        alt={item.caption || `Foto ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded-md bg-black/60 text-white text-[10px] font-semibold">
                        #{idx + 1}
                      </span>
                    </div>

                    <div className="flex-1 min-w-0 space-y-1.5">
                      <input
                        type="text"
                        value={item.caption || ''}
                        onFocus={handleMobileKeyboardVisibility}
                        onChange={(e) => {
                          const next = [...items];
                          next[idx] = { ...next[idx], caption: e.target.value };
                          updateField('galeri', next);
                        }}
                        placeholder="Keterangan foto..."
                        className="w-full rounded-lg bg-ivory px-2.5 py-1.5 text-xs text-ink border border-border-warm focus:outline-none focus:border-rose-clay"
                      />

                      <div className="flex items-center justify-between gap-1">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveGalleryItem(idx, idx - 1)}
                            className="p-1 rounded-lg bg-ivory border border-border-warm text-ink hover:border-rose-clay disabled:opacity-35 cursor-pointer"
                            title="Geser naik"
                            aria-label="Geser foto naik"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === items.length - 1}
                            onClick={() => moveGalleryItem(idx, idx + 1)}
                            className="p-1 rounded-lg bg-ivory border border-border-warm text-ink hover:border-rose-clay disabled:opacity-35 cursor-pointer"
                            title="Geser turun"
                            aria-label="Geser foto turun"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            const next = items.filter((_, i) => i !== idx);
                            updateField('galeri', next);
                          }}
                          className="p-1 rounded-lg text-danger hover:bg-danger/10 cursor-pointer"
                          title="Hapus foto"
                          aria-label="Hapus foto"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      }

      case 'repeater': {
        const list = (Array.isArray(rawValue) ? rawValue : []) as Array<Record<string, unknown>>;
        const subFields = field.itemFields || [];

        const handleAddItem = () => {
          const templateItem = { ...(field.defaultItem || {}) };
          if ('id' in templateItem) {
            templateItem.id = `item-${Date.now()}`;
          }
          updateField(field.key, [...list, templateItem]);
        };

        const handleRemoveItem = (idx: number) => {
          updateField(
            field.key,
            list.filter((_, i) => i !== idx)
          );
        };

        const handleMoveItem = (fromIdx: number, toIdx: number) => {
          if (toIdx < 0 || toIdx >= list.length) return;
          const next = [...list];
          const [moved] = next.splice(fromIdx, 1);
          next.splice(toIdx, 0, moved);
          updateField(field.key, next);
        };

        return (
          <div key={field.key} data-field-key={field.key} className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <label className="block text-xs sm:text-sm font-medium text-ink">
                  {field.label} {field.wajib && <span className="text-danger">*</span>}
                </label>
                {field.bantuan && <p className="text-xs text-ink-muted mt-0.5">{field.bantuan}</p>}
              </div>
              <Badge variant="neutral">{list.length} item</Badge>
            </div>

            {errorMsg && <p className="text-xs text-danger font-medium">{errorMsg}</p>}

            <div className="space-y-3">
              {list.map((item, idx) => {
                const titlePreview = String(
                  item.nama || item.judul || item.bank || `${field.itemLabel || 'Item'} #${idx + 1}`
                );
                return (
                  <div
                    key={String(item.id || idx)}
                    className="rounded-2xl bg-surface border border-border-warm p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2 pb-2 border-b border-border-warm">
                      <span className="text-xs font-semibold text-rose-clay uppercase tracking-wider">
                        {field.itemLabel || 'Item'} #{idx + 1} — {titlePreview}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleMoveItem(idx, idx - 1)}
                          className="p-1.5 rounded-lg bg-ivory border border-border-warm text-ink hover:border-rose-clay disabled:opacity-35 cursor-pointer"
                          title="Geser ke atas"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === list.length - 1}
                          onClick={() => handleMoveItem(idx, idx + 1)}
                          className="p-1.5 rounded-lg bg-ivory border border-border-warm text-ink hover:border-rose-clay disabled:opacity-35 cursor-pointer"
                          title="Geser ke bawah"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(idx)}
                          className="p-1.5 rounded-lg text-danger hover:bg-danger/10 cursor-pointer"
                          title="Hapus item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {subFields.map((sub) => {
                        const isFullSpan = sub.tipe === 'textarea' || sub.tipe === 'image';
                        const subErrKey = `${field.key}.${idx}.${sub.key}`;
                        return (
                          <div
                            key={sub.key}
                            className={isFullSpan ? 'sm:col-span-2' : 'col-span-1'}
                          >
                            {renderSubFieldInput(
                              sub,
                              item,
                              (subKey, nextSubVal) => {
                                const nextList = [...list];
                                nextList[idx] = { ...nextList[idx], [subKey]: nextSubVal };
                                updateField(field.key, nextList);
                              },
                              subErrKey
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              leftIcon={<Plus className="w-4 h-4" />}
              onClick={handleAddItem}
            >
              {field.addButtonLabel || 'Tambah Item'}
            </Button>
          </div>
        );
      }

      case 'voiceGreeting':
        return (
          <VoiceGreetingField
            key={field.key}
            label={field.label}
            bantuan={field.bantuan}
            value={value.sambutan}
            onChange={(next) => updateField('sambutan', next)}
            formValue={value}
            theme={activeTheme}
          />
        );

      case 'music': {
        const musicVal = value.musik;

        const handleTogglePreview = (track: MockMusicTrack) => {
          if (playingTrackId === track.id) {
            stopMusicPreview();
            setPlayingTrackId(null);
          } else {
            setPlayingTrackId(track.id);
            playMusicPreview(track, () => setPlayingTrackId(null));
          }
        };

        return (
          <div key={field.key} data-field-key={field.key} className="space-y-4">
            <div>
              <label className="block text-xs sm:text-sm font-medium text-ink">{field.label}</label>
              {field.bantuan && <p className="text-xs text-ink-muted mt-0.5">{field.bantuan}</p>}
            </div>

            {/* Track Catalog */}
            <div className="space-y-2">
              {MOCK_MUSIC_TRACKS.map((track) => {
                const isSelected = musicVal.judul === track.judul;
                const isPlaying = playingTrackId === track.id;

                return (
                  <div
                    key={track.id}
                    className={`rounded-2xl border p-3.5 flex items-center justify-between gap-3 transition-colors ${
                      isSelected
                        ? 'bg-rose-clay/8 border-rose-clay'
                        : 'bg-surface border-border-warm hover:border-rose-clay/40'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => handleTogglePreview(track)}
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                          isPlaying
                            ? 'bg-rose-clay text-white'
                            : 'bg-ivory border border-border-warm text-ink hover:border-rose-clay'
                        }`}
                        title={isPlaying ? 'Hentikan pratinjau' : 'Dengar dulu'}
                      >
                        {isPlaying ? (
                          <Pause className="w-4 h-4" />
                        ) : (
                          <Play className="w-4 h-4 ml-0.5" />
                        )}
                      </button>

                      <div className="min-w-0 flex-1">
                        <p className="text-xs sm:text-sm font-semibold text-ink truncate">
                          {track.judul}
                        </p>
                        <p className="text-[11px] text-ink-muted">
                          {track.kategori} • {track.durasi}{' '}
                          {isPlaying && (
                            <span className="text-rose-clay font-semibold ml-1">
                              • Memutar melodi...
                            </span>
                          )}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        updateField('musik', {
                          ...musicVal,
                          judul: track.judul,
                          url: track.url,
                          mulaiDetik: track.mulaiDetik || 0,
                        })
                      }
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 cursor-pointer ${
                        isSelected
                          ? 'bg-rose-clay text-white'
                          : 'bg-ivory border border-border-warm text-ink hover:border-rose-clay'
                      }`}
                    >
                      {isSelected ? 'Dipilih ✓' : 'Pilih'}
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Custom Song: Upload File or Paste Audio URL + Active Song Player */}
            <div className="rounded-2xl bg-surface border border-border-warm p-4 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Music className="w-4 h-4 text-rose-clay" />
                  <span className="text-xs sm:text-sm font-semibold text-ink">
                    Pakai Lagu Kustom Sendiri (Unggah MP3 / Link Audio)
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {(musicVal.url || musicVal.judul) && (
                    <button
                      type="button"
                      onClick={() => {
                        stopMusicPreview();
                        setPlayingTrackId(null);
                        updateField('musik', {
                          ...musicVal,
                          judul: '',
                          url: '',
                          mulaiOtomatis: false,
                        });
                        showToast({
                          judul: 'Musik latar dinonaktifkan',
                          deskripsi: 'Undangan diatur tanpa musik latar.',
                          tipe: 'info',
                        });
                      }}
                      className="px-2.5 py-1 rounded-lg text-[11px] font-medium text-danger hover:bg-danger/10 cursor-pointer"
                    >
                      Tanpa Musik / Hapus
                    </button>
                  )}
                  <Badge variant="sage">Bebas Kustom</Badge>
                </div>
              </div>

              <div className="space-y-3">
                {/* Judul Lagu */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-medium text-ink-muted">
                    Judul Lagu yang Ditampilkan di Undangan
                  </label>
                  <input
                    type="text"
                    value={musicVal.judul}
                    onFocus={handleMobileKeyboardVisibility}
                    onChange={(e) =>
                      updateField('musik', { ...musicVal, judul: e.target.value })
                    }
                    placeholder="Contoh: Beautiful in White - Instrumental..."
                    className="w-full min-h-[40px] rounded-xl bg-ivory px-3 py-2 text-xs sm:text-sm text-ink border border-border-warm focus:outline-none focus:border-rose-clay"
                  />
                </div>

                {/* Unggah File Audio atau Tempel URL Audio */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <label
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const file = e.dataTransfer.files?.[0];
                      if (!file) return;
                      const cleanTitle = file.name.replace(/\.[^/.]+$/, '');
                      if (file.size <= 3.5 * 1024 * 1024) {
                        const reader = new FileReader();
                        reader.onload = () => {
                          if (typeof reader.result === 'string') {
                            updateField('musik', {
                              ...musicVal,
                              judul: cleanTitle,
                              url: reader.result,
                            });
                            showToast({
                              judul: 'Lagu kustom tersimpan',
                              deskripsi: `"${cleanTitle}" berhasil diunggah dan disimpan ke undangan.`,
                              tipe: 'success',
                            });
                          }
                        };
                        reader.readAsDataURL(file);
                      } else {
                        const objUrl = URL.createObjectURL(file);
                        updateField('musik', {
                          ...musicVal,
                          judul: cleanTitle,
                          url: objUrl,
                        });
                        showToast({
                          judul: 'Lagu kustom siap diputar',
                          deskripsi: `"${cleanTitle}" berhasil dimuat untuk sesi ini.`,
                          tipe: 'success',
                        });
                      }
                    }}
                    className="min-h-[42px] inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-rose-clay text-white text-xs font-medium hover:bg-rose-clay-dark transition-colors cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Unggah File Lagu (.mp3 / .wav / .m4a)</span>
                    <input
                      type="file"
                      accept="audio/*,.mp3,.wav,.ogg,.m4a"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const cleanTitle = file.name.replace(/\.[^/.]+$/, '');
                        if (file.size <= 3.5 * 1024 * 1024) {
                          const reader = new FileReader();
                          reader.onload = () => {
                            if (typeof reader.result === 'string') {
                              updateField('musik', {
                                ...musicVal,
                                judul: cleanTitle,
                                url: reader.result,
                              });
                              showToast({
                                judul: 'Lagu kustom tersimpan',
                                deskripsi: `"${cleanTitle}" berhasil diunggah dan disimpan ke undangan.`,
                                tipe: 'success',
                              });
                            }
                          };
                          reader.readAsDataURL(file);
                        } else {
                          const objUrl = URL.createObjectURL(file);
                          updateField('musik', {
                            ...musicVal,
                            judul: cleanTitle,
                            url: objUrl,
                          });
                          showToast({
                            judul: 'Lagu kustom siap diputar',
                            deskripsi: `"${cleanTitle}" berhasil dimuat pada undangan.`,
                            tipe: 'success',
                          });
                        }
                      }}
                    />
                  </label>

                  <input
                    type="text"
                    value={
                      musicVal.url.startsWith('data:audio')
                        ? 'Berkas audio kustom tersimpan di perangkat'
                        : musicVal.url
                    }
                    readOnly={musicVal.url.startsWith('data:audio')}
                    onFocus={handleMobileKeyboardVisibility}
                    onChange={(e) =>
                      updateField('musik', {
                        ...musicVal,
                        url: e.target.value,
                        judul: musicVal.judul || 'Lagu Kustom Pilihan',
                      })
                    }
                    placeholder="Atau tempel link URL audio (.mp3)..."
                    className="w-full min-h-[42px] rounded-xl bg-ivory px-3 py-2 text-xs text-ink border border-border-warm focus:outline-none focus:border-rose-clay"
                  />
                </div>

                <p className="text-[11px] text-ink-muted">
                  Tips: Anda bebas mengunggah file lagu dari HP/laptop (MP3, WAV, M4A) atau menempel
                  URL berkas `.mp3` langsung.
                </p>

                {/* Pemutar Pratinjau Lagu Aktif */}
                {musicVal.url && (
                  <div className="rounded-xl bg-ivory border border-border-warm p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-ink truncate">
                        Lagu Aktif: {musicVal.judul || 'Lagu Tanpa Judul'}
                      </span>
                      <span className="text-[11px] text-sage font-medium shrink-0">
                        {musicVal.mulaiDetik ? `Mulai di Reff (${musicVal.mulaiDetik}s)` : 'Siap Diputar'}
                      </span>
                    </div>
                    <audio
                      controls
                      preload="none"
                      src={musicVal.url}
                      className="w-full h-9"
                      onLoadedMetadata={(e) => {
                        const target = e.currentTarget;
                        if (musicVal.mulaiDetik && target.currentTime < 1) {
                          target.currentTime = musicVal.mulaiDetik;
                        }
                      }}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Autoplay toggle */}
            <div className="rounded-2xl bg-surface border border-border-warm p-3.5 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs sm:text-sm font-medium text-ink">
                  Putar Otomatis Saat Undangan Dibuka
                </p>
                <p className="text-[11px] text-ink-muted">
                  Musik langsung mengalun begitu tamu menekan tombol "Buka Undangan".
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={musicVal.mulaiOtomatis}
                onClick={() =>
                  updateField('musik', { ...musicVal, mulaiOtomatis: !musicVal.mulaiOtomatis })
                }
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                  musicVal.mulaiOtomatis ? 'bg-rose-clay' : 'bg-border-warm'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition ${
                    musicVal.mulaiOtomatis ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        );
      }

      case 'coverSelector': {
        const currentCover = value.tampilan.jenisSampul || activeTheme.defaultCover;
        const allVariants = listRegisteredCoverVariants();
        // Filter to variants supported by the active theme
        const supportedVariants = allVariants.filter((v) =>
          activeTheme.supportedCovers.includes(
            v.id as 'classic' | 'parallax3d' | 'gate3d' | 'envelope3d'
          )
        );

        return (
          <div key={field.key} data-field-key={field.key} className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs sm:text-sm font-medium text-ink">{field.label}</label>
              <Badge variant="neutral">Tema: {activeTheme.nama}</Badge>
            </div>
            {field.bantuan && <p className="text-xs text-ink-muted">{field.bantuan}</p>}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {supportedVariants.map((variant) => {
                const unlocked = canAccessCoverVariant(userPlan, variant.id);
                const minPlan = COVER_VARIANT_MIN_PLAN[variant.id] || 'basic';
                const isSelected = currentCover === variant.id;

                return (
                  <button
                    key={variant.id}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => {
                      if (!unlocked) return;
                      onChange({
                        ...value,
                        tampilan: {
                          ...value.tampilan,
                          jenisSampul: variant.id,
                          efek3D: variant.is3D ? true : value.tampilan.efek3D,
                        },
                      });
                    }}
                    className={`text-left rounded-2xl border p-3.5 transition-all flex flex-col justify-between gap-3 ${
                      isSelected
                        ? 'bg-rose-clay/10 border-rose-clay ring-1 ring-rose-clay/30 cursor-pointer'
                        : unlocked
                        ? 'bg-surface border-border-warm hover:border-rose-clay/50 cursor-pointer'
                        : 'bg-ivory/60 border-border-warm opacity-60 cursor-not-allowed'
                    }`}
                  >
                    {/* Visual Mini Thumbnail SVG */}
                    <div
                      style={{
                        backgroundColor: activeTheme.colors.background,
                        borderColor: activeTheme.colors.border,
                      }}
                      className="w-full h-24 rounded-xl border relative overflow-hidden flex items-center justify-center p-2"
                    >
                      {variant.id === 'classic' && (
                        <div className="w-14 h-18 rounded-t-full border border-current/40 flex flex-col items-center justify-center gap-1 p-1 text-rose-clay">
                          <div className="w-6 h-0.5 bg-current rounded-full" />
                          <div className="w-8 h-1 bg-current rounded-full" />
                        </div>
                      )}
                      {variant.id === 'parallax3d' && (
                        <div className="relative w-20 h-16 flex items-center justify-center">
                          <div className="absolute inset-0 rounded-lg border border-dashed border-rose-clay/40 transform -rotate-3" />
                          <div className="absolute inset-1 rounded-lg border border-rose-clay/70 transform rotate-2 bg-rose-clay/5" />
                          <Sparkles className="w-5 h-5 text-rose-clay relative z-10" />
                        </div>
                      )}
                      {variant.id === 'gate3d' && (
                        <div className="flex items-center gap-1">
                          <div className="w-8 h-16 rounded-tl-xl border-2 border-rose-clay/70 bg-rose-clay/10" />
                          <div className="w-8 h-16 rounded-tr-xl border-2 border-rose-clay/70 bg-rose-clay/10" />
                        </div>
                      )}
                      {variant.id === 'envelope3d' && (
                        <div className="w-20 h-13 rounded-md border-2 border-rose-clay/70 bg-rose-clay/10 relative flex items-center justify-center">
                          <div className="w-3.5 h-3.5 rounded-full bg-rose-clay" />
                        </div>
                      )}

                      {variant.is3D && (
                        <span className="absolute top-1.5 right-1.5 px-2 py-0.5 rounded-full bg-ink text-ivory text-[10px] font-semibold inline-flex items-center gap-1">
                          <Box className="w-2.5 h-2.5 text-champagne" />
                          3D
                        </span>
                      )}
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-semibold text-ink">{variant.nama}</span>
                        {isSelected ? (
                          <Check className="w-4 h-4 text-rose-clay shrink-0" />
                        ) : !unlocked ? (
                          <Lock className="w-3.5 h-3.5 text-ink-muted shrink-0" />
                        ) : null}
                      </div>
                      <p className="text-[11px] text-ink-muted">
                        {unlocked
                          ? `Tersedia di paket Anda (${minPlan.toUpperCase()}+)`
                          : `Butuh Paket ${minPlan.toUpperCase()}`}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        );
      }

      case 'sectionOrder': {
        const sections = value.sections || [];

        const moveSection = (fromIdx: number, toIdx: number) => {
          if (toIdx < 0 || toIdx >= sections.length) return;
          const next = [...sections];
          const [moved] = next.splice(fromIdx, 1);
          next.splice(toIdx, 0, moved);
          updateField('sections', next);
        };

        const toggleSection = (idx: number) => {
          const next: InvitationSectionState[] = sections.map((sec, i) =>
            i === idx ? { ...sec, aktif: !sec.aktif } : sec
          );
          updateField('sections', next);
        };

        return (
          <div key={field.key} data-field-key={field.key} className="space-y-2.5">
            <label className="block text-xs sm:text-sm font-medium text-ink">{field.label}</label>
            {field.bantuan && <p className="text-xs text-ink-muted">{field.bantuan}</p>}

            <div className="space-y-2">
              {sections.map((sec, idx) => {
                const info = SECTION_LABELS[sec.id] || {
                  nama: sec.id,
                  deskripsi: 'Section undangan',
                };
                return (
                  <div
                    key={sec.id}
                    draggable
                    onDragStart={() => setDraggedSectionIndex(idx)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (draggedSectionIndex !== null && draggedSectionIndex !== idx) {
                        moveSection(draggedSectionIndex, idx);
                      }
                      setDraggedSectionIndex(null);
                    }}
                    className={`rounded-2xl border p-3 flex items-center justify-between gap-3 transition-colors ${
                      sec.aktif
                        ? 'bg-surface border-border-warm'
                        : 'bg-ivory/60 border-border-warm opacity-65'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <span
                        className="text-ink-muted cursor-grab active:cursor-grabbing p-1"
                        title="Seret untuk mengurutkan"
                      >
                        <GripVertical className="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-semibold text-ink truncate">
                          {idx + 1}. {info.nama}
                        </p>
                        <p className="text-[11px] text-ink-muted truncate">{info.deskripsi}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveSection(idx, idx - 1)}
                        className="p-1.5 rounded-lg bg-ivory border border-border-warm text-ink hover:border-rose-clay disabled:opacity-35 cursor-pointer"
                        title="Naikkan urutan"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === sections.length - 1}
                        onClick={() => moveSection(idx, idx + 1)}
                        className="p-1.5 rounded-lg bg-ivory border border-border-warm text-ink hover:border-rose-clay disabled:opacity-35 cursor-pointer"
                        title="Turunkan urutan"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={sec.aktif}
                        onClick={() => toggleSection(idx)}
                        className={`ml-1 relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                          sec.aktif ? 'bg-sage' : 'bg-border-warm'
                        }`}
                        title={sec.aktif ? 'Sembunyikan section' : 'Tampilkan section'}
                      >
                        <span
                          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition ${
                            sec.aktif ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      }

      case 'slug': {
        const slugVal = String(rawValue ?? '');
        const validFmt = isSlugFormatValid(slugVal);
        const available = validFmt && isSlugAvailableMock(slugVal, currentOriginalSlug);

        const generateSlugFromNames = () => {
          const w = (value.mempelai.wanita.namaPanggilan || 'mempelai')
            .toLowerCase()
            .replace(/[^a-z0-9]/g, '');
          const p = (value.mempelai.pria.namaPanggilan || 'pasangan')
            .toLowerCase()
            .replace(/[^a-z0-9]/g, '');
          updateField(field.key, `${w}-${p}`);
        };

        return (
          <div key={field.key} data-field-key={field.key} className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs sm:text-sm font-medium text-ink">
                {field.label} {field.wajib && <span className="text-danger">*</span>}
              </label>
              <button
                type="button"
                onClick={generateSlugFromNames}
                className="text-xs font-medium text-rose-clay hover:underline cursor-pointer"
              >
                Buat Otomatis dari Nama Panggilan
              </button>
            </div>

            <div className="flex items-stretch rounded-xl border border-border-warm bg-surface overflow-hidden focus-within:border-rose-clay">
              <span className="px-3 py-2.5 bg-ivory-dark text-ink-muted text-xs flex items-center border-r border-border-warm select-none">
                undangin.id/#/u/
              </span>
              <input
                type="text"
                value={slugVal}
                placeholder={field.placeholder}
                onFocus={handleMobileKeyboardVisibility}
                onChange={(e) =>
                  updateField(
                    field.key,
                    e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-')
                  )
                }
                className="flex-1 min-h-[44px] px-3 py-2 text-sm font-medium text-ink bg-transparent focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              {available ? (
                <span className="text-sage font-medium inline-flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" />
                  Slug "{slugVal}" tersedia dan siap digunakan.
                </span>
              ) : errorMsg ? (
                <span className="text-danger font-medium">{errorMsg}</span>
              ) : (
                <span className="text-ink-muted">{field.bantuan}</span>
              )}

              <span className="text-[11px] text-ink-muted">
                Contoh slug terpakai (mock): {TAKEN_MOCK_SLUGS.slice(0, 2).join(', ')}
              </span>
            </div>
          </div>
        );
      }

      default:
        return null;
    }
  };

  return (
    <div className="space-y-3">
      {schema.groups.map((group) => {
        const isOpen = openGroups.includes(group.id);
        const groupFields = schema.fields.filter((f) => f.grup === group.id);
        const groupErrors = errors.filter((e) => e.grup === group.id);

        return (
          <div
            key={group.id}
            id={`accordion-group-${group.id}`}
            className={`rounded-2xl border transition-colors overflow-hidden ${
              groupErrors.length > 0
                ? 'bg-surface border-danger/60'
                : 'bg-surface border-border-warm'
            }`}
          >
            <button
              type="button"
              onClick={() => onToggleGroup(group.id)}
              aria-expanded={isOpen}
              className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-ivory/60 transition-colors cursor-pointer"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-display text-base sm:text-lg font-semibold text-ink">
                    {group.judul}
                  </span>
                  {groupErrors.length > 0 && (
                    <Badge variant="rose">{groupErrors.length} perlu dicek</Badge>
                  )}
                </div>
                <p className="text-xs text-ink-muted mt-0.5 line-clamp-1">{group.deskripsi}</p>
              </div>
              <ChevronDown
                className={`w-5 h-5 text-ink-muted shrink-0 transition-transform duration-200 ${
                  isOpen ? 'rotate-180 text-rose-clay' : ''
                }`}
              />
            </button>

            {isOpen && (
              <div className="px-5 pb-5 pt-2 border-t border-border-warm space-y-5 bg-ivory/40">
                {groupFields.map((field) => renderField(field))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
