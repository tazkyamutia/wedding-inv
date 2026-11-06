import { PlanTier } from '../types';

export interface MockMusicTrack {
  id: string;
  judul: string;
  kategori: string;
  durasi: string;
  url: string;
  paketMinimal: PlanTier;
  notes: number[]; // Frekuensi nada (Hz) untuk pratinjau instan Web Audio API
  mulaiDetik?: number;
}

export const MOCK_MUSIC_TRACKS: MockMusicTrack[] = [
  {
    id: 'trk-nadin',
    judul: 'Nadin Amizah - Di Akhir Perang (Reff: Kan Kubisikkan)',
    kategori: 'Pop Romantis & Akustik',
    durasi: '04:12',
    url: '/assets/audio/di-akhir-perang.mp3',
    paketMinimal: 'basic',
    mulaiDetik: 54,
    notes: [392.0, 493.88, 523.25, 587.33, 659.25, 587.33, 523.25, 493.88],
  },
  {
    id: 'trk-01',
    judul: 'Alunan Harpa & Piano Senja (Instrumental)',
    kategori: 'Klasik Romantis',
    durasi: '03:18',
    url: 'https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3',
    paketMinimal: 'basic',
    notes: [261.63, 329.63, 392.0, 523.25, 392.0, 329.63],
  },
  {
    id: 'trk-02',
    judul: 'Gending Sriwijaya & Siter Halus (Akustik)',
    kategori: 'Adat Nusantara',
    durasi: '04:05',
    url: 'https://cdn.pixabay.com/download/audio/2022/03/15/audio_c8c8a73467.mp3',
    paketMinimal: 'basic',
    notes: [293.66, 329.63, 392.0, 440.0, 587.33, 440.0],
  },
  {
    id: 'trk-03',
    judul: 'Waltz Orkestra Malam Berbintang',
    kategori: 'Luxury & Ballroom',
    durasi: '02:54',
    url: 'https://cdn.pixabay.com/download/audio/2022/10/25/audio_946b0939c8.mp3',
    paketMinimal: 'premium',
    notes: [349.23, 440.0, 523.25, 698.46, 523.25, 440.0],
  },
  {
    id: 'trk-04',
    judul: 'Petikan Gitar Taman Sore (Folk)',
    kategori: 'Minimalis & Intim',
    durasi: '03:42',
    url: 'https://cdn.pixabay.com/download/audio/2022/01/18/audio_d0a13f69d2.mp3',
    paketMinimal: 'basic',
    notes: [329.63, 392.0, 493.88, 659.25, 493.88, 392.0],
  },
  {
    id: 'trk-05',
    judul: 'Simfoni Biola & Cello Abadi',
    kategori: 'Floral & Elegan',
    durasi: '03:55',
    url: 'https://cdn.pixabay.com/download/audio/2022/08/02/audio_884fe92c21.mp3',
    paketMinimal: 'eksklusif',
    notes: [220.0, 277.18, 329.63, 440.0, 554.37, 440.0],
  },
];

let activeAudioCtx: AudioContext | null = null;
let activeTimerIds: number[] = [];

export function stopMusicPreview(): void {
  activeTimerIds.forEach((id) => window.clearTimeout(id));
  activeTimerIds = [];
  if (activeAudioCtx) {
    activeAudioCtx.close().catch(() => {});
    activeAudioCtx = null;
  }
}

/**
 * Memainkan cuplikan melodi instrumental lembut menggunakan Web Audio API
 * agar tombol "Dengar Dulu" di Editor selalu mengeluarkan suara jernih tanpa bergantung jaringan luar.
 */
export function playMusicPreview(track: MockMusicTrack, onEnded?: () => void): void {
  stopMusicPreview();

  const AudioContextClass =
    window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextClass) {
    onEnded?.();
    return;
  }

  const ctx = new AudioContextClass();
  activeAudioCtx = ctx;

  const stepMs = 420;
  track.notes.forEach((freq, idx) => {
    const timer = window.setTimeout(() => {
      if (!activeAudioCtx || activeAudioCtx.state === 'closed') return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);

      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.14, ctx.currentTime + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.75);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.78);
    }, idx * stepMs);

    activeTimerIds.push(timer);
  });

  const endTimer = window.setTimeout(() => {
    stopMusicPreview();
    onEnded?.();
  }, track.notes.length * stepMs + 450);

  activeTimerIds.push(endTimer);
}
