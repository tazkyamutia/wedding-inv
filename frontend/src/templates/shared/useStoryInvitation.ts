/**
 * Logika bersama untuk template khusus yang dirender langsung (Pixel Quest,
 * Meadow Diorama): musik latar, ucapan & RSVP, section tersembunyi,
 * hitung mundur, dan pemuatan font Google khusus template.
 *
 * Data memakai bentuk SKData (lihat ../sekar-kencana/data) supaya adapter
 * configToSKData bisa dipakai ulang: isi editor langsung tampil di template.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { SKData, SKSectionKey, SKWish } from '../sekar-kencana/data';
import { dataLayer } from '../../lib/dataLayer';

export type Kehadiran = 'hadir' | 'tidak' | 'ragu';

function loadLocal(key: string, seed: SKWish[]): SKWish[] {
  try {
    const raw = localStorage.getItem(key);
    const saved: SKWish[] = raw ? JSON.parse(raw) : [];
    return [...saved, ...seed];
  } catch {
    return seed;
  }
}

export function useStoryInvitation(data: SKData, storageKey: string) {
  const invitationId = data.invitationId;
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [wishes, setWishes] = useState<SKWish[]>(() => (invitationId ? [] : loadLocal(storageKey, data.ucapanAwal)));

  const hidden = new Set<SKSectionKey>(data.sembunyikan ?? []);
  const show = (k: SKSectionKey) => !hidden.has(k);

  useEffect(() => {
    if (!invitationId) return;
    let alive = true;
    dataLayer.listWishes(invitationId, false).then((list) => {
      if (alive) setWishes(list.map((w) => ({ id: w.id, nama: w.nama, pesan: w.isi, waktu: w.waktu })));
    });
    return () => {
      alive = false;
    };
  }, [invitationId]);

  const play = useCallback(() => {
    const a = audioRef.current;
    if (!a) return;
    if (a.currentTime < 1 && data.musik.mulaiDetik) a.currentTime = data.musik.mulaiDetik;
    a.volume = 0;
    a.play()
      .then(() => {
        setPlaying(true);
        let v = 0;
        const id = window.setInterval(() => {
          v = Math.min(0.7, v + 0.05);
          a.volume = v;
          if (v >= 0.7) window.clearInterval(id);
        }, 120);
      })
      .catch(() => setPlaying(false));
  }, [data.musik.mulaiDetik]);

  const toggleMusic = useCallback(() => {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) play();
    else {
      a.pause();
      setPlaying(false);
    }
  }, [play]);

  /** Simpan RSVP + ucapan. Tanpa invitationId (demo) disimpan di localStorage. */
  const submit = useCallback(
    async (input: { nama: string; hadir: Kehadiran; jumlah: number; pesan: string }) => {
      const w: SKWish = {
        id: `w-${Date.now()}`,
        nama: input.nama,
        hadir: input.hadir,
        pesan: input.pesan,
        waktu: new Date().toISOString(),
      };
      if (invitationId) {
        await dataLayer.submitRsvp({
          invitationId,
          nama: input.nama,
          hadir: input.hadir,
          jumlah: input.jumlah,
          catatan: input.pesan,
        });
        if (input.pesan.trim()) await dataLayer.submitWish({ invitationId, nama: input.nama, isi: input.pesan });
      } else {
        try {
          const raw = localStorage.getItem(storageKey);
          const saved: SKWish[] = raw ? JSON.parse(raw) : [];
          localStorage.setItem(storageKey, JSON.stringify([w, ...saved].slice(0, 50)));
        } catch {
          /* penyimpanan lokal tidak tersedia: ucapan tetap tampil di sesi ini */
        }
      }
      if (input.pesan.trim()) setWishes((list) => [w, ...list]);
    },
    [invitationId, storageKey],
  );

  return { audioRef, playing, play, toggleMusic, wishes, submit, show };
}

/** Sisa waktu menuju `iso`, diperbarui tiap detik. */
export function useCountdown(iso: string) {
  const target = new Date(iso).getTime();
  const calc = () => {
    const diff = Math.max(0, target - Date.now());
    return {
      selesai: diff === 0,
      hari: Math.floor(diff / 86_400_000),
      jam: Math.floor((diff / 3_600_000) % 24),
      menit: Math.floor((diff / 60_000) % 60),
      detik: Math.floor((diff / 1000) % 60),
    };
  };
  const [left, setLeft] = useState(calc);
  useEffect(() => {
    const id = window.setInterval(() => setLeft(calc()), 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);
  return left;
}

/** Muat stylesheet Google Fonts sekali saja (dipakai hanya oleh template ini). */
export function useGoogleFont(id: string, href: string) {
  useEffect(() => {
    if (document.getElementById(id)) return;
    const link = document.createElement('link');
    link.id = id;
    link.rel = 'stylesheet';
    link.href = href;
    document.head.appendChild(link);
  }, [id, href]);
}

const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

/** "2027-02-14" → "Minggu, 14 Februari 2027" */
export function tanggalPanjang(ymd: string): string {
  const [y, m, d] = (ymd || '').split('-').map(Number);
  if (!y || !m || !d) return ymd;
  const dt = new Date(y, m - 1, d);
  return `${HARI[dt.getDay()]}, ${d} ${BULAN[m - 1]} ${y}`;
}

/** "2027-02-14" → "14.02.2027" */
export function tanggalRingkas(ymd: string): string {
  const [y, m, d] = (ymd || '').split('-');
  return d && m && y ? `${d}.${m}.${y}` : ymd;
}

export function petaUrl(ev: { linkPeta?: string; petaQuery: string }): string {
  return ev.linkPeta || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ev.petaQuery)}`;
}

export async function salin(teks: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(teks);
    return true;
  } catch {
    return false;
  }
}
