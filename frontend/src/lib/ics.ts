import { AcaraItem, InvitationConfig } from '../types';

export type ZonaWaktu = InvitationConfig['zonaWaktu'];

/** Selisih zona waktu Indonesia terhadap UTC (jam). */
const OFFSET_JAM: Record<ZonaWaktu, number> = { WIB: 7, WITA: 8, WIT: 9 };

/** Durasi bawaan bila jam selesai kosong / "Selesai" / tidak terbaca. */
const DURASI_BAWAAN_JAM = 2;

/** "08:30", "8.30", "08:30 WIB" → { jam: 8, menit: 30 }; selain itu null. */
function parseJam(raw: string | undefined): { jam: number; menit: number } | null {
  const m = (raw || '').match(/(\d{1,2})[:.](\d{2})/);
  if (!m) return null;
  const jam = Number(m[1]);
  const menit = Number(m[2]);
  if (jam > 23 || menit > 59) return null;
  return { jam, menit };
}

/** Date (UTC) → "YYYYMMDDTHHMMSSZ". */
function formatUtc(d: Date): string {
  return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

/** Escape teks sesuai RFC 5545 (\\, ;, , dan baris baru). */
function escapeIcs(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
}

/**
 * Berkas .ics untuk satu acara. Waktu acara ditulis dalam zona waktu lokal
 * acara (WIB/WITA/WIT) lalu dikonversi ke UTC (`...Z`), sehingga tidak
 * bergeser saat dibuka tamu di zona waktu lain.
 */
export function buatFileIcs(
  judulUndangan: string,
  acara: AcaraItem,
  deskripsiTambahan = '',
  zonaWaktu: ZonaWaktu = 'WIB'
): string {
  const [y, mo, d] = (acara.tanggal || '').split('-').map(Number);
  const offset = OFFSET_JAM[zonaWaktu] ?? 7;
  const mulai = parseJam(acara.jamMulai) || { jam: 8, menit: 0 };

  const start = new Date(Date.UTC(y, (mo || 1) - 1, d || 1, mulai.jam - offset, mulai.menit));
  const selesai = parseJam(acara.jamSelesai);
  let end: Date;
  if (selesai) {
    end = new Date(Date.UTC(y, (mo || 1) - 1, d || 1, selesai.jam - offset, selesai.menit));
    // Acara melewati tengah malam (mis. 19:00 - 01:00).
    if (end.getTime() <= start.getTime()) end = new Date(end.getTime() + 24 * 3_600_000);
  } else {
    end = new Date(start.getTime() + DURASI_BAWAAN_JAM * 3_600_000);
  }

  const lokasi = [acara.lokasi, acara.alamat].filter(Boolean).join(', ');
  const deskripsi = `${deskripsiTambahan || `Undangan pernikahan: ${judulUndangan}`}${acara.linkPeta ? ` (${acara.linkPeta})` : ''}`;
  const uid = `${formatUtc(start)}-${(acara.id || acara.nama || 'acara').toString().replace(/[^a-zA-Z0-9-]/g, '')}@sakralin`;

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Sakralin//Undangan Pernikahan Digital//ID',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${formatUtc(new Date())}`,
    `SUMMARY:${escapeIcs(`${judulUndangan} - ${acara.nama}`)}`,
    `DTSTART:${formatUtc(start)}`,
    `DTEND:${formatUtc(end)}`,
    `LOCATION:${escapeIcs(lokasi)}`,
    `DESCRIPTION:${escapeIcs(deskripsi)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  return lines.join('\r\n');
}

export function unduhIcs(namaFile: string, kontenIcs: string): void {
  const blob = new Blob([kontenIcs], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', namaFile.endsWith('.ics') ? namaFile : `${namaFile}.ics`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
