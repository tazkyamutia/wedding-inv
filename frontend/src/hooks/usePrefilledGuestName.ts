import { useEffect, useRef, useState } from 'react';

/** Nama sapaan bawaan (bukan nama tamu sungguhan) — tidak diisikan ke form. */
const DEFAULT_GUEST_LABELS = ['tamu undangan', 'honored guest', 'tamu', 'guest'];

/**
 * Nama dari `?to=` yang layak diisikan otomatis ke form RSVP/ucapan.
 * Mengembalikan '' bila kosong atau hanya sapaan bawaan.
 */
export function guestNamePrefill(guest: string | null | undefined, extraDefaults: string[] = []): string {
  const nama = (guest || '').trim();
  if (!nama) return '';
  const lower = nama.toLowerCase();
  if (DEFAULT_GUEST_LABELS.includes(lower)) return '';
  if (extraDefaults.some((d) => d.trim().toLowerCase() === lower)) return '';
  return nama;
}

/**
 * State nama untuk form RSVP/ucapan yang terisi otomatis dari nama tamu.
 *
 * Berbeda dari `useState(guest)` biasa, nilai ikut diperbarui bila nama tamu
 * baru tersedia setelah komponen terpasang (mis. template yang memuat data
 * belakangan), selama tamu belum mengetik nama lain sendiri.
 */
export function usePrefilledGuestName(guest: string | null | undefined, extraDefaults: string[] = []) {
  const prefill = guestNamePrefill(guest, extraDefaults);
  const [nama, setNama] = useState(prefill);
  const lastPrefill = useRef(prefill);

  useEffect(() => {
    if (prefill === lastPrefill.current) return;
    const previous = lastPrefill.current;
    lastPrefill.current = prefill;
    if (!prefill) return;
    setNama((current) => (!current.trim() || current === previous ? prefill : current));
  }, [prefill]);

  return [nama, setNama] as const;
}
