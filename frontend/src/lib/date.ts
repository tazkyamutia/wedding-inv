const HARI_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const BULAN_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const DAYS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS_EN = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function formatTanggalLengkap(isoDate: string, bahasa: 'id' | 'en' = 'id'): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  const hari = bahasa === 'id' ? HARI_ID[date.getDay()] : DAYS_EN[date.getDay()];
  const tanggal = date.getDate();
  const bulan = bahasa === 'id' ? BULAN_ID[date.getMonth()] : MONTHS_EN[date.getMonth()];
  const tahun = date.getFullYear();
  return `${hari}, ${tanggal} ${bulan} ${tahun}`;
}

export function formatTanggalSingkat(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return `${date.getDate()} ${BULAN_ID[date.getMonth()].slice(0, 3)} ${date.getFullYear()}`;
}

export function formatWaktuRelatif(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  const diffSec = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSec < 60) return 'Baru saja';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} menit lalu`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} jam lalu`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 14) return `${diffDay} hari lalu`;
  return formatTanggalSingkat(isoDate);
}

export function formatRupiah(nominal: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(nominal);
}

export interface CountdownValues {
  hari: number;
  jam: number;
  menit: number;
  detik: number;
  selesai: boolean;
}

const ZONA_OFFSET_MAP: Record<'WIB' | 'WITA' | 'WIT', string> = {
  WIB: '+07:00',
  WITA: '+08:00',
  WIT: '+09:00',
};

export function buatIsoDenganZona(
  tanggalYmd: string,
  jamHm = '08:00',
  zona: 'WIB' | 'WITA' | 'WIT' = 'WIB'
): string {
  if (tanggalYmd.includes('T')) return tanggalYmd;
  const cleanJam = jamHm.includes(':') ? jamHm.slice(0, 5) : '08:00';
  return `${tanggalYmd}T${cleanJam}:00${ZONA_OFFSET_MAP[zona] || '+07:00'}`;
}

export function hitungMundur(
  targetDateIso: string,
  jamMulai = '08:00',
  zona: 'WIB' | 'WITA' | 'WIT' = 'WIB'
): CountdownValues {
  const fullIso = buatIsoDenganZona(targetDateIso, jamMulai, zona);
  const target = new Date(fullIso).getTime();
  const now = Date.now();
  const selisih = target - now;

  if (Number.isNaN(target) || selisih <= 0) {
    return { hari: 0, jam: 0, menit: 0, detik: 0, selesai: true };
  }

  const hari = Math.floor(selisih / (1000 * 60 * 60 * 24));
  const jam = Math.floor((selisih / (1000 * 60 * 60)) % 24);
  const menit = Math.floor((selisih / 1000 / 60) % 60);
  const detik = Math.floor((selisih / 1000) % 60);

  return { hari, jam, menit, detik, selesai: false };
}

export function sanitizeGuestName(raw: string | null | undefined, fallback = 'Tamu Undangan'): string {
  if (!raw) return fallback;
  const cleaned = raw
    .replace(/[<>]/g, '')
    .replace(/\+/g, ' ')
    .trim()
    .slice(0, 80);
  return cleaned || fallback;
}

export function escapeHtmlText(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
    .trim();
}
