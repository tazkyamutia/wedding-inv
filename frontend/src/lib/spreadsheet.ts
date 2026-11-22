import * as XLSX from 'xlsx';

export interface ParsedGuestCandidate {
  rowNumber: number;
  nama: string;
  kelompok: string;
  /** Nomor yang sudah dinormalisasi; kosong bila tidak ada atau tidak valid. */
  kontak: string;
  /** Nilai asli dari berkas bila nomornya tidak valid dan dibuang. */
  kontakAsli?: string;
  /** Peringatan per baris (mis. nomor WhatsApp tidak valid sehingga tidak diimpor). */
  peringatanKontak?: string;
  isDuplicateInFile: boolean;
  isDuplicateExisting: boolean;
}

/**
 * Normalisasi nomor telepon/WhatsApp dari spreadsheet.
 * - "812…" (angka Excel yang kehilangan 0 di depan) → "0812…"
 * - "62812…" / "+62 812-…" → "0812…"
 * - nomor internasional lain ("+65…") dipertahankan dengan "+".
 * Nilai yang bukan nomor (berisi huruf, terlalu pendek/panjang) ditolak dengan alasan.
 */
export function normalizeGuestPhone(input: string): { kontak: string; peringatan?: string } {
  const raw = input.trim();
  if (!raw) return { kontak: '' };

  const hasPlus = raw.startsWith('+');
  // Pemisah umum yang boleh dibuang: spasi, tanda hubung, titik, garis miring, kurung.
  const compact = raw.replace(/[\s\-./()]/g, '').replace(/^\+/, '');
  if (!/^\d+$/.test(compact)) {
    return { kontak: '', peringatan: `"${raw}" bukan nomor telepon yang valid (hanya boleh angka).` };
  }

  let digits = compact;
  if (digits.startsWith('62')) {
    digits = `0${digits.slice(2)}`;
  } else if (hasPlus) {
    // Nomor luar negeri: cukup periksa panjang standar E.164 (8–15 digit).
    if (digits.length < 8 || digits.length > 15) {
      return { kontak: '', peringatan: `Nomor "${raw}" ${digits.length < 8 ? 'terlalu pendek' : 'terlalu panjang'}.` };
    }
    return { kontak: `+${digits}` };
  } else if (digits.startsWith('8')) {
    // Excel menyimpan 0812… sebagai angka 812…: kembalikan 0 di depan.
    digits = `0${digits}`;
  }

  if (!digits.startsWith('0')) {
    return {
      kontak: '',
      peringatan: `Format nomor "${raw}" tidak dikenali. Gunakan format 08xx atau +62xx.`,
    };
  }
  if (digits.length < 10) {
    return { kontak: '', peringatan: `Nomor "${raw}" terlalu pendek (minimal 10 digit, mis. 0812xxxxxxx).` };
  }
  if (digits.length > 14) {
    return { kontak: '', peringatan: `Nomor "${raw}" terlalu panjang (maksimal 14 digit).` };
  }
  return { kontak: digits };
}

/**
 * Baca lembar kerja sebagai teks. Angka bulat (mis. nomor telepon yang tersimpan sebagai
 * angka di Excel) ditulis utuh tanpa notasi ilmiah; sel lain memakai teks terformat (`.w`).
 */
function sheetToTextRows(sheet: XLSX.WorkSheet): Array<Record<string, string>> {
  const formatted = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '', raw: false });
  const rawValues = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '', raw: true });
  return formatted.map((row, idx) => {
    const out: Record<string, string> = {};
    for (const [key, val] of Object.entries(row)) {
      const rawVal = rawValues[idx]?.[key];
      out[key] =
        typeof rawVal === 'number' && Number.isInteger(rawVal) && Math.abs(rawVal) >= 1e6
          ? rawVal.toFixed(0)
          : String(val ?? '').trim();
    }
    return out;
  });
}

export interface SpreadsheetParseResult {
  headers: string[];
  rawRows: Array<Record<string, string>>;
  candidates: ParsedGuestCandidate[];
}

/**
 * Mem-parsing berkas Excel (.xlsx, .xls) atau CSV (.csv) di sisi klien
 * menggunakan SheetJS (xlsx) serta mendeteksi kolom dan duplikat nama tamu.
 */
export async function parseGuestSpreadsheetFile(
  file: File,
  existingGuestNames: string[] = []
): Promise<SpreadsheetParseResult> {
  const arrayBuffer = await file.arrayBuffer();
  // raw: true → CSV/TSV dibaca sebagai teks apa adanya (0812… tidak berubah menjadi angka 812…).
  const workbook = XLSX.read(arrayBuffer, { type: 'array', raw: true });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) {
    throw new Error('Berkas spreadsheet kosong atau tidak memiliki lembar kerja.');
  }

  const textRows = sheetToTextRows(workbook.Sheets[firstSheetName]);
  if (textRows.length === 0) {
    return { headers: [], rawRows: [], candidates: [] };
  }

  const headers = Object.keys(textRows[0]);
  const rawRows: Array<Record<string, string>> = textRows.map((row) => {
    const out: Record<string, string> = {};
    for (const h of headers) out[h] = row[h] ?? '';
    return out;
  });

  return mapRawRowsToCandidates(headers, rawRows, existingGuestNames);
}

/**
 * Mem-parsing teks CSV/TSV yang ditempel langsung oleh pengguna.
 */
export function parseGuestCsvText(
  csvText: string,
  existingGuestNames: string[] = []
): SpreadsheetParseResult {
  const workbook = XLSX.read(csvText, { type: 'string', raw: true });
  const firstSheet = workbook.SheetNames[0];
  if (!firstSheet) return { headers: [], rawRows: [], candidates: [] };

  const textRows = sheetToTextRows(workbook.Sheets[firstSheet]);
  if (textRows.length === 0) return { headers: [], rawRows: [], candidates: [] };

  const headers = Object.keys(textRows[0]);
  const rawRows: Array<Record<string, string>> = textRows.map((row) => {
    const out: Record<string, string> = {};
    for (const h of headers) out[h] = row[h] ?? '';
    return out;
  });

  return mapRawRowsToCandidates(headers, rawRows, existingGuestNames);
}

export function mapRawRowsToCandidates(
  headers: string[],
  rawRows: Array<Record<string, string>>,
  existingGuestNames: string[] = [],
  customMapping?: { namaCol?: string; kelompokCol?: string; kontakCol?: string }
): SpreadsheetParseResult {
  const findBestHeader = (keywords: string[], fallbackIdx: number) => {
    const found = headers.find((h) =>
      keywords.some((kw) => h.toLowerCase().includes(kw))
    );
    return found || headers[fallbackIdx] || '';
  };

  const namaCol =
    customMapping?.namaCol || findBestHeader(['nama', 'name', 'tamu', 'guest'], 0);
  const kelompokCol =
    customMapping?.kelompokCol ||
    findBestHeader(['kelompok', 'grup', 'group', 'kategori', 'instansi'], 1);
  const kontakCol =
    customMapping?.kontakCol ||
    findBestHeader(['kontak', 'wa', 'whatsapp', 'hp', 'telepon', 'phone', 'nomor'], 2);

  const existingSet = new Set(existingGuestNames.map((n) => n.trim().toLowerCase()));
  const seenInFile = new Set<string>();

  const candidates: ParsedGuestCandidate[] = rawRows
    .map((row, idx) => {
      const nama = (row[namaCol] || '').trim();
      const kelompok = (row[kelompokCol] || 'Umum').trim() || 'Umum';
      const kontakAsli = (row[kontakCol] || '').trim();
      const { kontak, peringatan } = normalizeGuestPhone(kontakAsli);
      const lower = nama.toLowerCase();

      const isDuplicateInFile = lower.length > 0 && seenInFile.has(lower);
      const isDuplicateExisting = lower.length > 0 && existingSet.has(lower);

      if (lower.length > 0) {
        seenInFile.add(lower);
      }

      return {
        rowNumber: idx + 2,
        nama,
        kelompok,
        kontak,
        ...(peringatan ? { kontakAsli, peringatanKontak: peringatan } : {}),
        isDuplicateInFile,
        isDuplicateExisting,
      };
    })
    .filter((c) => c.nama.length > 0);

  return {
    headers,
    rawRows,
    candidates,
  };
}

/**
 * Mengekspor data array objek menjadi berkas Excel (.xlsx) atau CSV (.csv)
 * yang langsung terunduh di browser pengguna.
 */
export function exportRowsToSpreadsheet(
  rows: Array<Record<string, string | number>>,
  filenameBase: string,
  format: 'xlsx' | 'csv' = 'xlsx'
): void {
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Data');

  if (format === 'csv') {
    const csvOutput = XLSX.utils.sheet_to_csv(worksheet);
    const blob = new Blob([csvOutput], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${filenameBase}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } else {
    XLSX.writeFile(workbook, `${filenameBase}.xlsx`);
  }
}

/**
 * Mengunduh template contoh Excel (.xlsx) untuk impor daftar tamu.
 */
export function downloadGuestImportTemplate(): void {
  const sampleRows = [
    {
      'Nama Tamu': 'Bapak Budi Santoso & Keluarga',
      Kelompok: 'Keluarga Wanita',
      'Nomor WhatsApp': '081234567890',
    },
    {
      'Nama Tamu': 'dr. Nadia Kusuma, Sp.A',
      Kelompok: 'Sahabat Kuliah',
      'Nomor WhatsApp': '081398765432',
    },
    {
      'Nama Tamu': 'Ir. Hendrawan Saputra',
      Kelompok: 'Rekan Kerja Arsitek',
      'Nomor WhatsApp': '085611223344',
    },
  ];
  exportRowsToSpreadsheet(sampleRows, 'template-impor-tamu-sakralin', 'xlsx');
}
