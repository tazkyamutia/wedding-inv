import React, { useCallback, useRef, useState } from 'react';
import { Eye, Mic, Pause, Play, RotateCcw, Square, Trash2, Upload } from 'lucide-react';
import { EditorFormValue } from '../../engine/schema/invitationSchema';
import { SambutanSuara } from '../../types';
import { ThemeDefinition } from '../../themes/types';
import { dataLayer } from '../../lib/dataLayer';
import { resolveMediaUrl } from '../../lib/api';
import { canAutoSubtitle, fmtDetik, useVoiceRecorder, VOICE_MAX_SECONDS } from '../../lib/voiceRecorder';
import { greetingPropsFromConfig, VoiceGreeting } from '../../engine/VoiceGreeting';
import { Button, useToast } from '../ui';
import { SubtitleEditor } from './SubtitleEditor';

export interface VoiceGreetingFieldProps {
  value: SambutanSuara | undefined;
  onChange: (next: SambutanSuara | undefined) => void;
  label: string;
  bantuan?: string;
  /** Seluruh isi editor + tema, untuk pratinjau layar sambutan seperti yang dilihat tamu. */
  formValue: EditorFormValue;
  theme: ThemeDefinition;
}

/**
 * Editor sambutan suara pengantin: rekam (maks. 60 detik, subtitle otomatis bila
 * peramban mendukung) atau unggah file, dengar ulang, simpan, edit subtitle,
 * dan lihat tampilannya seperti yang dilihat tamu.
 */
export const VoiceGreetingField: React.FC<VoiceGreetingFieldProps> = ({
  value,
  onChange,
  label,
  bantuan,
  formValue,
  theme,
}) => {
  const { showToast } = useToast();
  const onError = useCallback((pesan: string) => showToast({ judul: pesan, tipe: 'error' }), [showToast]);
  const rec = useVoiceRecorder(onError);
  const draft = rec.result;
  const [uploading, setUploading] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const savedUrl = resolveMediaUrl(value?.audioUrl);
  const playUrl = draft?.url || savedUrl;
  const durasi = draft?.durasi ?? value?.durasi ?? 0;

  const saveDraft = async () => {
    if (!draft) return;
    setUploading(true);
    try {
      const audioUrl = await dataLayer.uploadAudio(draft.blob);
      onChange({
        aktif: true,
        audioUrl,
        durasi: draft.durasi,
        teks: value?.teks,
        // Rekaman baru membawa subtitle otomatis; file unggahan mempertahankan subtitle lama.
        subtitle: draft.subtitle.length ? draft.subtitle : value?.subtitle,
      });
      rec.clear();
      showToast({
        judul: 'Sambutan suara tersimpan',
        deskripsi: draft.subtitle.length
          ? `${draft.subtitle.length} baris subtitle dibuat otomatis — periksa ejaannya di bawah.`
          : 'Diputar setelah tamu membuka sampul undangan.',
        tipe: 'success',
      });
    } catch (err) {
      showToast({ judul: 'Gagal mengunggah', deskripsi: err instanceof Error ? err.message : undefined, tipe: 'error' });
    } finally {
      setUploading(false);
    }
  };

  const togglePlay = () => {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) void a.play().catch(() => setPlaying(false));
    else a.pause();
  };

  // Pratinjau memakai rekaman draf (bila ada) atau yang tersimpan.
  const previewSambutan: SambutanSuara | null = playUrl
    ? {
        aktif: true,
        audioUrl: draft?.url || value!.audioUrl,
        durasi,
        teks: value?.teks,
        subtitle: draft?.subtitle.length ? draft.subtitle : value?.subtitle,
      }
    : null;

  return (
    <div data-field-key="sambutan" className="space-y-3">
      <div>
        <label className="block text-xs sm:text-sm font-medium text-ink">{label}</label>
        {bantuan && <p className="text-xs text-ink-muted mt-0.5">{bantuan}</p>}
      </div>

      <div className="rounded-2xl border border-border-warm bg-ivory p-4 space-y-3">
        {rec.recording ? (
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-3 w-3">
                <span className="absolute inline-flex h-full w-full rounded-full bg-danger opacity-60 animate-ping" />
                <span className="relative inline-flex h-3 w-3 rounded-full bg-danger" />
              </span>
              <span className="text-sm font-medium text-ink tabular-nums">
                Merekam {fmtDetik(rec.elapsed)} / {fmtDetik(VOICE_MAX_SECONDS)}
              </span>
            </div>
            <Button type="button" size="sm" leftIcon={<Square className="w-3.5 h-3.5" />} onClick={rec.stop}>
              Selesai
            </Button>
          </div>
        ) : playUrl ? (
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={playing ? 'Jeda' : 'Putar'}
              className="w-10 h-10 rounded-full bg-rose-clay text-white flex items-center justify-center shrink-0 cursor-pointer hover:opacity-90"
            >
              {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
            </button>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-ink">{draft ? 'Rekaman baru (belum disimpan)' : 'Sambutan tersimpan'}</p>
              <p className="text-xs text-ink-muted">
                Durasi {fmtDetik(durasi)}
                {draft && draft.subtitle.length > 0 && ` · ${draft.subtitle.length} baris subtitle otomatis`}
              </p>
            </div>
            <audio
              ref={audioRef}
              src={playUrl}
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onEnded={() => setPlaying(false)}
            />
          </div>
        ) : (
          <p className="text-xs text-ink-muted">
            Belum ada sambutan. Rekam ucapan selamat datang singkat untuk tamu (maks. 60 detik).
            {canAutoSubtitle() && ' Subtitle dibuat otomatis saat merekam.'}
          </p>
        )}

        {!rec.recording && (
          <div className="flex flex-wrap items-center gap-2">
            {draft ? (
              <>
                <Button type="button" size="sm" loading={uploading} onClick={saveDraft}>
                  Simpan Sambutan
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
                  onClick={rec.clear}
                >
                  Batal
                </Button>
              </>
            ) : (
              <>
                <Button type="button" size="sm" leftIcon={<Mic className="w-3.5 h-3.5" />} onClick={() => rec.start()}>
                  {value?.audioUrl ? 'Rekam Ulang' : 'Rekam Suara'}
                </Button>
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border-warm bg-surface text-xs font-medium text-ink hover:border-rose-clay cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  Unggah File
                  <input
                    type="file"
                    accept="audio/*"
                    aria-label="Unggah file rekaman sambutan"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      if (file) void rec.loadFile(file);
                    }}
                  />
                </label>
              </>
            )}
            {previewSambutan && (
              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                className="inline-flex items-center gap-1 text-xs font-medium text-rose-clay hover:underline cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                Lihat Sambutan
              </button>
            )}
            {value?.audioUrl && !draft && (
              <button
                type="button"
                onClick={() => onChange(undefined)}
                className="inline-flex items-center gap-1 text-xs text-danger hover:underline cursor-pointer ml-auto"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Hapus
              </button>
            )}
          </div>
        )}
      </div>

      {value?.audioUrl && (
        <>
          <label className="flex items-center justify-between gap-3 text-xs sm:text-sm text-ink">
            <span>Tampilkan sambutan saat undangan dibuka</span>
            <input
              type="checkbox"
              checked={value.aktif}
              onChange={(e) => onChange({ ...value, aktif: e.target.checked })}
              className="h-4 w-4 accent-rose-clay cursor-pointer"
            />
          </label>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-ink">Subtitle</label>
            <p className="text-[11px] text-ink-muted">
              Tampil bergantian mengikuti suara, membantu tamu yang membuka undangan tanpa suara. Waktu dalam format menit:detik.
            </p>
            <SubtitleEditor
              value={value.subtitle || []}
              durasi={value.durasi || 0}
              onChange={(subtitle) => onChange({ ...value, subtitle })}
            />
          </div>
        </>
      )}

      {previewOpen && previewSambutan && (
        <VoiceGreeting
          sambutan={previewSambutan}
          {...greetingPropsFromConfig(formValue)}
          theme={theme}
          accentColor={formValue.tampilan.warnaAksen || theme.colors.accent}
          inkAccent={formValue.tampilan.warnaAksen || theme.colors.accent}
          guestName="Nama Tamu"
          reducedMotion={false}
          onDone={() => setPreviewOpen(false)}
        />
      )}
    </div>
  );
};
