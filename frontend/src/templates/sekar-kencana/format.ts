const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', "Jum'at", 'Sabtu'];

/** Ambil Y-M-D dari ISO tanpa terpengaruh zona waktu perangkat tamu. */
function parts(iso: string) {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return { y, m, d, dow };
}

export function formatTanggalPanjang(iso: string): string {
  const { y, m, d, dow } = parts(iso);
  return `${HARI[dow]}, ${d} ${BULAN[m - 1]} ${y}`;
}

export function formatTanggalTitik(iso: string): string {
  const { y, m, d } = parts(iso);
  return `${String(d).padStart(2, '0')} . ${String(m).padStart(2, '0')} . ${y}`;
}

export function tanggalBagian(iso: string) {
  const { y, m, d, dow } = parts(iso);
  return { hari: HARI[dow], tanggal: d, bulan: BULAN[m - 1], tahun: y };
}

export function waktuRelatif(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const menit = Math.round(diff / 60000);
  if (menit < 1) return 'baru saja';
  if (menit < 60) return `${menit} menit lalu`;
  const jam = Math.round(menit / 60);
  if (jam < 24) return `${jam} jam lalu`;
  const hari = Math.round(jam / 24);
  if (hari < 30) return `${hari} hari lalu`;
  const { d, m, y } = parts(iso);
  return `${d} ${BULAN[m - 1]} ${y}`;
}

/** Tautan Google Calendar untuk tombol "Simpan ke Kalender". */
export function googleCalendarUrl(title: string, startIso: string, hours: number, location: string, details: string) {
  const start = new Date(startIso);
  const end = new Date(start.getTime() + hours * 3600000);
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const p = new URLSearchParams({ action: 'TEMPLATE', text: title, dates: `${fmt(start)}/${fmt(end)}`, location, details });
  return `https://calendar.google.com/calendar/render?${p.toString()}`;
}
