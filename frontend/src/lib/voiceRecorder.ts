import { useCallback, useEffect, useRef, useState } from 'react';
import type { SubtitleSegmen } from '../types';

export const VOICE_MAX_SECONDS = 60;
export const VOICE_MAX_BYTES = 3 * 1024 * 1024;

export const fmtDetik = (sec: number) =>
  `${Math.floor(sec / 60)}:${String(Math.floor(Math.max(0, sec) % 60)).padStart(2, '0')}`;

/** Format rekaman yang didukung peramban (Chrome: webm/opus, Safari iPhone: mp4/aac). */
function pickMimeType(): string | undefined {
  if (typeof MediaRecorder === 'undefined') return undefined;
  return ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'].find((t) => MediaRecorder.isTypeSupported(t));
}

/** Durasi file audio (detik) dibaca dari metadata. */
export function readAudioDuration(src: string): Promise<number> {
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

// --- Web Speech API (Chrome/Edge/Safari; tidak tersedia di Firefox) -------
interface SpeechAlt {
  transcript: string;
}
interface SpeechResult {
  isFinal: boolean;
  0: SpeechAlt;
}
interface SpeechEvent {
  resultIndex: number;
  results: ArrayLike<SpeechResult>;
}
interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: SpeechEvent) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function createRecognition(): SpeechRecognitionLike | null {
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
  return Ctor ? new Ctor() : null;
}

export const canRecordVoice = () =>
  typeof navigator !== 'undefined' && Boolean(navigator.mediaDevices?.getUserMedia) && Boolean(pickMimeType());
export const canAutoSubtitle = () => typeof window !== 'undefined' && createRecognition() !== null;

/** Pecah kalimat panjang supaya tiap baris subtitle pendek dan enak dibaca (±8 kata). */
function splitSegment(seg: SubtitleSegmen, nextStart: number): SubtitleSegmen[] {
  const words = seg.teks.split(/\s+/).filter(Boolean);
  if (words.length <= 10) return [seg];
  const parts = Math.ceil(words.length / 8);
  const span = Math.max(0.5, nextStart - seg.mulai);
  return Array.from({ length: parts }, (_, i) => ({
    mulai: Math.round((seg.mulai + (span * i) / parts) * 10) / 10,
    teks: words.slice(Math.round((i * words.length) / parts), Math.round(((i + 1) * words.length) / parts)).join(' '),
  }));
}

export interface VoiceRecording {
  blob: Blob;
  url: string;
  durasi: number;
  subtitle: SubtitleSegmen[];
}

/**
 * Perekam sambutan suara: MediaRecorder + (bila tersedia) pengenalan suara
 * bahasa Indonesia untuk menyusun subtitle otomatis lengkap dengan waktunya.
 */
export function useVoiceRecorder(onError: (pesan: string) => void) {
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [result, setResult] = useState<VoiceRecording | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recogRef = useRef<SpeechRecognitionLike | null>(null);
  const timerRef = useRef<number | null>(null);
  const startedAtRef = useRef(0);
  const activeRef = useRef(false);
  const segmentsRef = useRef<SubtitleSegmen[]>([]);
  const resultUrlRef = useRef<string | null>(null);

  const setNewResult = useCallback((next: VoiceRecording | null) => {
    if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current);
    resultUrlRef.current = next?.url ?? null;
    setResult(next);
  }, []);

  const stop = useCallback(() => {
    activeRef.current = false;
    if (timerRef.current) window.clearInterval(timerRef.current);
    try {
      recogRef.current?.stop();
    } catch {
      /* abaikan */
    }
    if (recorderRef.current?.state === 'recording') recorderRef.current.stop();
    setRecording(false);
  }, []);

  const start = useCallback(
    async (autoSubtitle = true) => {
      const mimeType = pickMimeType();
      if (!navigator.mediaDevices?.getUserMedia || !mimeType) {
        onError('Peramban ini belum mendukung rekam suara. Gunakan Unggah File.');
        return;
      }
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      } catch {
        onError('Mikrofon tidak bisa diakses. Izinkan akses mikrofon di peramban, atau unggah file rekaman.');
        return;
      }
      streamRef.current = stream;
      segmentsRef.current = [];
      const chunks: Blob[] = [];
      const recorder = new MediaRecorder(stream, { mimeType, audioBitsPerSecond: 64000 });
      recorder.ondataavailable = (e) => e.data.size > 0 && chunks.push(e.data);
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks, { type: (recorder.mimeType || mimeType).split(';')[0] });
        const url = URL.createObjectURL(blob);
        const durasi = Math.min(VOICE_MAX_SECONDS, Math.round((await readAudioDuration(url)) || 0));
        const raw = segmentsRef.current.filter((s) => s.teks.trim());
        const subtitle = raw.flatMap((s, i) => splitSegment(s, raw[i + 1]?.mulai ?? durasi));
        setNewResult({ blob, url, durasi, subtitle });
      };
      recorderRef.current = recorder;

      // Subtitle otomatis: catat detik saat tiap frasa mulai terdengar.
      const recog = autoSubtitle ? createRecognition() : null;
      if (recog) {
        const firstSeen = new Map<number, number>();
        let base = 0; // indeks hasil bergeser setiap kali pengenalan dimulai ulang
        recog.lang = 'id-ID';
        recog.continuous = true;
        recog.interimResults = true;
        recog.onresult = (e) => {
          const now = (Date.now() - startedAtRef.current) / 1000;
          for (let i = e.resultIndex; i < e.results.length; i++) {
            const key = base + i;
            if (!firstSeen.has(key)) firstSeen.set(key, Math.max(0, now - 0.6));
            if (e.results[i].isFinal) {
              const teks = e.results[i][0].transcript.trim();
              if (teks) {
                segmentsRef.current.push({ mulai: Math.round((firstSeen.get(key) ?? now) * 10) / 10, teks });
                segmentsRef.current.sort((a, b) => a.mulai - b.mulai);
              }
            }
          }
        };
        // Chrome menghentikan pengenalan setelah jeda hening; nyalakan lagi selama masih merekam.
        recog.onend = () => {
          if (!activeRef.current) return;
          base += 1000;
          try {
            recog.start();
          } catch {
            /* abaikan */
          }
        };
        recog.onerror = () => undefined;
        recogRef.current = recog;
      } else recogRef.current = null;

      activeRef.current = true;
      startedAtRef.current = Date.now();
      recorder.start();
      try {
        recog?.start();
      } catch {
        /* subtitle otomatis gagal; rekaman tetap jalan */
      }
      setElapsed(0);
      setRecording(true);
      timerRef.current = window.setInterval(() => {
        const sec = (Date.now() - startedAtRef.current) / 1000;
        setElapsed(sec);
        if (sec >= VOICE_MAX_SECONDS) stop();
      }, 200);
    },
    [onError, setNewResult, stop]
  );

  /** Pakai file audio yang diunggah (subtitle diisi manual). */
  const loadFile = useCallback(
    async (file: File) => {
      if (!file.type.startsWith('audio/')) return onError('Pilih file audio (MP3, M4A, WAV, WEBM).');
      if (file.size > VOICE_MAX_BYTES) return onError('Ukuran file maksimal 3 MB.');
      const url = URL.createObjectURL(file);
      const durasi = Math.round(await readAudioDuration(url));
      if (durasi > VOICE_MAX_SECONDS + 1) {
        URL.revokeObjectURL(url);
        return onError(`Durasi maksimal ${VOICE_MAX_SECONDS} detik (file ini ${fmtDetik(durasi)}).`);
      }
      setNewResult({ blob: file, url, durasi, subtitle: [] });
    },
    [onError, setNewResult]
  );

  useEffect(
    () => () => {
      activeRef.current = false;
      if (timerRef.current) window.clearInterval(timerRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
      try {
        recogRef.current?.stop();
      } catch {
        /* abaikan */
      }
      if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current);
    },
    []
  );

  return { recording, elapsed, result, start, stop, loadFile, clear: () => setNewResult(null) };
}
