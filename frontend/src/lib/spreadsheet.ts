import * as XLSX from 'xlsx';

export interface ParsedGuestCandidate {
  rowNumber: number;
  nama: string;
  kelompok: string;
  kontak: string;
  isDuplicateInFile: boolean;
  isDuplicateExisting: boolean;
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
  const workbook = XLSX.read(arrayBuffer, { type: 'array' });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) {
    throw new Error('Berkas spreadsheet kosong atau tidak memiliki lembar kerja.');
  }

  const sheet = workbook.Sheets[firstSheetName];
  const jsonRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: '',
  });

  if (jsonRows.length === 0) {
    return { headers: [], rawRows: [], candidates: [] };
  }

  const headers = Object.keys(jsonRows[0]);
  const rawRows: Array<Record<string, string>> = jsonRows.map((row) => {
    const out: Record<string, string> = {};
    for (const h of headers) {
      out[h] = String(row[h] ?? '').trim();
    }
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
  const workbook = XLSX.read(csvText, { type: 'string' });
  const firstSheet = workbook.SheetNames[0];
  if (!firstSheet) return { headers: [], rawRows: [], candidates: [] };

  const sheet = workbook.Sheets[firstSheet];
  const jsonRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: '',
  });

  if (jsonRows.length === 0) return { headers: [], rawRows: [], candidates: [] };

  const headers = Object.keys(jsonRows[0]);
  const rawRows: Array<Record<string, string>> = jsonRows.map((row) => {
    const out: Record<string, string> = {};
    for (const h of headers) {
      out[h] = String(row[h] ?? '').trim();
    }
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
      const kontak = (row[kontakCol] || '').trim();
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
  exportRowsToSpreadsheet(sampleRows, 'template-impor-tamu-undangin', 'xlsx');
}
