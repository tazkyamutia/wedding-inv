import { AcaraItem } from '../types';

export function buatFileIcs(
  judulUndangan: string,
  acara: AcaraItem,
  deskripsiTambahan = ''
): string {
  const cleanDate = acara.tanggal.replace(/-/g, '');
  const startHour = (acara.jamMulai || '08:00').replace(':', '') + '00';
  const endHour =
    acara.jamSelesai && acara.jamSelesai.includes(':')
      ? acara.jamSelesai.replace(':', '') + '00'
      : '130000';

  const dtStart = `${cleanDate}T${startHour}`;
  const dtEnd = `${cleanDate}T${endHour}`;

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Sakralin//Undangan Pernikahan Digital//ID',
    'BEGIN:VEVENT',
    `SUMMARY:${judulUndangan} - ${acara.nama}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `LOCATION:${acara.lokasi}, ${acara.alamat}`,
    `DESCRIPTION:${deskripsiTambahan || `Undangan pernikahan: ${judulUndangan}`} (${acara.linkPeta})`,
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
