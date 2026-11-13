import React, { useEffect, useRef, useState } from 'react';
import { Mic, Pause, Play, RotateCcw, Square, Trash2, Upload } from 'lucide-react';
import { SambutanSuara } from '../../types';
import { dataLayer } from '../../lib/dataLayer';
import { resolveMediaUrl } from '../../lib/api';
import { Button, useToast } from '../ui';

const MAX_SECONDS = 60;
const MAX_BYTES = 3 * 1024 * 1024;
const MAX_TEKS = 200;

const fmt = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;

/** Format rekaman yang didukung peramban (Chrome: webm/opus, Safari iPhone: mp4/aac). */
function pickMimeType(): string | undefined {
  if (typeof MediaRecorder === 'undefined') return undefined;
  return ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'].find((t) => MediaRecorder.isTypeSupported(t));
}

/** Durasi file audio (detik) dibaca dari metadata. */
function readDuration(src: string): Promise<number> {
  return new Promise((resolve) => {
    const a = new Audio();
    a.preload = 'metadata';
    a.onloadedmetadata = () => {
      // Rekaman webm kadang melaporkan Infinity sampai digulir ke akhir.
      if (a.duration === Infinity) {
        a.currentTime = 1e6;
        a.ontimeupdate = () => {
          a.ontimeupdate = null;
          resolve(a.duration);
        };
      } else resolve(a.duration || 0);
    };
    a.onerror = () => resolve(0);
    a.src = src;
  });
}

export interface VoiceGreetingFieldProps {
  value: SambutanSuara | undefined;
  onChange: (next: SambutanSuara | undefined) => void;
  label: string;
  bantuan?: string;
}

/**
 * Editor sambutan suara pengantin: rekam langsung (maks. 60 detik) atau unggah file,
 * dengar ulang, lalu simpan. Teks pendamping opsional untuk tamu yang tidak menyalakan suara.
 */
export const VoiceGreetingField: React.FC<VoiceGreetingFieldProps> = ({ value, onChange, label, bantuan }) => {
  const { showToast } = useToast();
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [draft, setDraft] = useState<{ blob: Blob; url: string; durasi: number } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [playing, setPlaying] = useState(false);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const savedUrl = resolveMediaUrl(value?.audioUrl);
  const playUrl = draft?.url || savedUrl;

  useEffect(
    () => () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
      if (draft) URL.revokeObjectURL(draft.url);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const stopRecording = () => {
    recorderRef.current?.state === 'recording' && recorderRef.current.stop();
    if (timerRef.current) window.clearInterval(timerRef.current);
    setRecording(false);
  };

  const startRecording = async () => {
    if (!navigator.mediaDevices?.getUserMedia || !pickMimeType()) {
      showToast({ judul: 'Peramban ini belum mendukung rekam suara', deskripsi: 'Gunakan tombol Unggah File.', tipe: 'error' });
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      streamRef.current = stream;
      const mimeType = pickMimeType();
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType, audioBitsPerSecond: 64000 } : undefined);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => e.data.size > 0 && chunksRef.current.push(e.data);
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: (recorder.mimeType || 'audio/webm').split(';')[0] });
        const url = URL.createObjectURL(blob);
        const durasi = Math.min(MAX_SECONDS, Math.round((await readDuration(url)) || 0));
        setDraft((prev) => {
          if (prev) URL.revokeObjectURL(prev.url);
          return { blob, url, durasi };
        });
      };
      recorderRef.current = recorder;
      recorder.start();
      setElapsed(0);
      setRecording(true);
      const startedAt = Date.now();
      timerRef.current = window.setInterval(() => {
        const sec = (Date.now() - startedAt) / 1000;
        setElapsed(sec);
        if (sec >= MAX_SECONDS) stopRecording();
      }, 200);
    } catch {
      showToast({
        judul: 'Mikrofon tidak bisa diakses',
        deskripsi: 'Izinkan akses mikrofon di peramban, atau unggah file rekaman.',
        tipe: 'error',
      });
    }
  };

  const handleFile = async (file: File) => {
    if (!file.type.startsWith('audio/')) {
      showToast({ judul: 'Pilih file audio (MP3, M4A, WAV, WEBM)', tipe: 'error' });
      return;
    }
    if (file.size > MAX_BYTES) {
      showToast({ judul: 'Ukuran file maksimal 3 MB', tipe: 'error' });
      return;
    }
    const url = URL.createObjectURL(file);
    const durasi = Math.round(await readDuration(url));
    if (durasi > MAX_SECONDS + 1) {
      URL.revokeObjectURL(url);
      showToast({ judul: `Durasi maksimal ${MAX_SECONDS} detik`, deskripsi: `File ini ${fmt(durasi)}.`, tipe: 'error' });
      return;
    }
    setDraft((prev) => {
      if (prev) URL.revokeObjectURL(prev.url);
      return { blob: file, url, durasi };
    });
  };

  const saveDraft = async () => {
    if (!draft) return;
    setUploading(true);
    try {
      const audioUrl = await dataLayer.uploadAudio(draft.blob);
      onChange({ aktif: true, audioUrl, durasi: draft.durasi, teks: value?.teks });
      URL.revokeObjectURL(draft.url);
      setDraft(null);
      showToast({ judul: 'Sambutan suara tersimpan', deskripsi: 'Diputar setelah tamu membuka sampul undangan.', tipe: 'success' });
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

  return (
    <div data-field-key="sambutan" className="space-y-3">
      <div>
        <label className="block text-xs sm:text-sm font-medium text-ink">{label}</label>
        {bantuan && <p className="text-xs text-ink-muted mt-0.5">{bantuan}</p>}
      </div>

      <div className="rounded-2xl border border-border-warm bg-ivory p-4 space-y-3">
        {recording ? (
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-3 w-3">
                <span className="absolute inline-flex h-full w-full rounded-full bg-danger opacity-60 animate-ping" />
                <span className="relative inline-flex h-3 w-3 rounded-full bg-danger" />
              </span>
              <span className="text-sm font-medium text-ink tabular-nums">
                Merekam {fmt(elapsed)} / {fmt(MAX_SECONDS)}
              </span>
            </div>
            <Button type="button" size="sm" leftIcon={<Square className="w-3.5 h-3.5" />} onClick={stopRecording}>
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
              <p className="text-xs text-ink-muted">Durasi {fmt(draft?.durasi ?? value?.durasi ?? 0)}</p>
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
          </p>
        )}

        {!recording && (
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
                  onClick={() => {
                    URL.revokeObjectURL(draft.url);
                    setDraft(null);
                  }}
                >
                  Batal
                </Button>
              </>
            ) : (
              <>
                <Button type="button" size="sm" leftIcon={<Mic className="w-3.5 h-3.5" />} onClick={startRecording}>
                  {value?.audioUrl ? 'Rekam Ulang' : 'Rekam Suara'}
                </Button>
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border-warm bg-surface text-xs font-medium text-ink hover:border-rose-clay cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  Unggah File
                  <input
                    type="file"
                    accept="audio/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      if (file) void handleFile(file);
                    }}
                  />
                </label>
                {value?.audioUrl && (
                  <button
                    type="button"
                    onClick={() => onChange(undefined)}
                    className="inline-flex items-center gap-1 text-xs text-danger hover:underline cursor-pointer ml-auto"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Hapus
                  </button>
                )}
              </>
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
            <label className="block text-xs font-medium text-ink">Teks pendamping (opsional)</label>
            <textarea
              value={value.teks || ''}
              maxLength={MAX_TEKS}
              rows={3}
              onChange={(e) => onChange({ ...value, teks: e.target.value })}
              placeholder="Tulis ringkasan sambutan Anda, untuk tamu yang membuka undangan tanpa suara."
              className="w-full rounded-xl bg-ivory px-3 py-2 text-xs sm:text-sm text-ink border border-border-warm focus:border-rose-clay focus:outline-none"
            />
            <p className="text-[11px] text-ink-muted text-right">
              {(value.teks || '').length}/{MAX_TEKS}
            </p>
          </div>
        </>
      )}
    </div>
  );
};
