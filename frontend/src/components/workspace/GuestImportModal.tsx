import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Upload,
} from 'lucide-react';
import {
  downloadGuestImportTemplate,
  mapRawRowsToCandidates,
  parseGuestCsvText,
  parseGuestSpreadsheetFile,
  SpreadsheetParseResult,
} from '../../lib/spreadsheet';
import { Badge, Button, Modal, useToast } from '../ui';

export interface GuestImportModalProps {
  open: boolean;
  onClose: () => void;
  existingGuestNames: string[];
  onConfirmImport: (
    rows: Array<{ nama: string; kelompok: string; kontak?: string }>
  ) => Promise<void>;
}

const SAMPLE_CSV_TEXT = `Nama Tamu,Kelompok,Nomor WhatsApp
Bapak Adi Nugroho & Keluarga,Keluarga Wanita,081234567001
dr. Sinta Maharani,Sahabat Kuliah,081388990011
Ir. Bambang Pamungkas,VIP & Kolega,081122334455
Bapak Hendra Kusuma,Keluarga Wanita,081298765432`;

export const GuestImportModal: React.FC<GuestImportModalProps> = ({
  open,
  onClose,
  existingGuestNames,
  onConfirmImport,
}) => {
  const { showToast } = useToast();

  const [parsedData, setParsedData] = useState<SpreadsheetParseResult | null>(null);
  const [namaCol, setNamaCol] = useState<string>('');
  const [kelompokCol, setKelompokCol] = useState<string>('');
  const [kontakCol, setKontakCol] = useState<string>('');
  const [skipDuplicates, setSkipDuplicates] = useState<boolean>(true);
  const [importing, setImporting] = useState<boolean>(false);
  const [csvPasteInput, setCsvPasteInput] = useState<string>('');

  const applyParsedResult = (res: SpreadsheetParseResult) => {
    setParsedData(res);
    if (res.headers.length > 0) {
      setNamaCol(res.headers[0] || '');
      setKelompokCol(res.headers[1] || '');
      setKontakCol(res.headers[2] || '');
    }
  };

  const handleFileUpload = async (file: File) => {
    try {
      const res = await parseGuestSpreadsheetFile(file, existingGuestNames);
      applyParsedResult(res);
      showToast({
        judul: `Berkas "${file.name}" berhasil dibaca`,
        deskripsi: `Ditemukan ${res.candidates.length} baris data tamu.`,
        tipe: 'success',
      });
    } catch (err) {
      showToast({
        judul: 'Gagal membaca berkas spreadsheet',
        deskripsi: err instanceof Error ? err.message : 'Pastikan format .xlsx atau .csv valid.',
        tipe: 'error',
      });
    }
  };

  const handleLoadSampleCsv = () => {
    setCsvPasteInput(SAMPLE_CSV_TEXT);
    const res = parseGuestCsvText(SAMPLE_CSV_TEXT, existingGuestNames);
    applyParsedResult(res);
  };

  // Recompute candidates if column mapping changes
  const mappedResult = useMemo(() => {
    if (!parsedData) return null;
    return mapRawRowsToCandidates(parsedData.headers, parsedData.rawRows, existingGuestNames, {
      namaCol,
      kelompokCol,
      kontakCol,
    });
  }, [parsedData, namaCol, kelompokCol, kontakCol, existingGuestNames]);

  const candidates = mappedResult?.candidates || [];
  const duplicateCount = candidates.filter(
    (c) => c.isDuplicateExisting || c.isDuplicateInFile
  ).length;
  const invalidPhoneCount = candidates.filter((c) => c.peringatanKontak).length;

  const finalRowsToImport = useMemo(() => {
    return candidates
      .filter((c) => {
        if (!skipDuplicates) return true;
        return !c.isDuplicateExisting && !c.isDuplicateInFile;
      })
      .map((c) => ({
        nama: c.nama,
        kelompok: c.kelompok || 'Umum',
        kontak: c.kontak || undefined,
      }));
  }, [candidates, skipDuplicates]);

  const handleConfirm = async () => {
    if (finalRowsToImport.length === 0) return;
    setImporting(true);
    try {
      await onConfirmImport(finalRowsToImport);
    } catch (err) {
      showToast({
        judul: 'Gagal mengimpor tamu',
        deskripsi: err instanceof Error ? err.message : 'Silakan coba lagi.',
        tipe: 'error',
      });
      return;
    } finally {
      setImporting(false);
    }
    setParsedData(null);
    setCsvPasteInput('');
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      judul="Impor Daftar Tamu (Excel .xlsx / CSV)"
      deskripsi="Unggah berkas Excel (.xlsx) atau CSV. Pemetaan kolom dan deteksi nama ganda dilakukan langsung di perangkat Anda."
      ukuran="lg"
    >
      <div className="space-y-5">
        {/* Upload & Template Download Bar */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const file = e.dataTransfer.files?.[0];
            if (file) handleFileUpload(file);
          }}
          className="rounded-2xl bg-ivory border-2 border-dashed border-border-warm p-5 text-center space-y-3"
        >
          <div className="w-10 h-10 rounded-2xl bg-rose-clay/10 text-rose-clay flex items-center justify-center mx-auto">
            <FileSpreadsheet className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <p className="text-xs sm:text-sm font-medium text-ink">
              Seret berkas Excel (.xlsx) atau CSV (.csv) ke sini
            </p>
            <p className="text-xs text-ink-muted">
              Kolom yang disarankan: <strong>Nama Tamu</strong>, <strong>Kelompok</strong>, dan{' '}
              <strong>Nomor WhatsApp</strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-clay text-white text-xs font-medium hover:bg-rose-clay-dark cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>Pilih Berkas .xlsx / .csv</span>
              <input
                type="file"
                accept=".xlsx,.xls,.csv,.tsv"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFileUpload(file);
                }}
              />
            </label>

            <Button
              type="button"
              variant="outline"
              size="sm"
              leftIcon={<Download className="w-3.5 h-3.5" />}
              onClick={downloadGuestImportTemplate}
            >
              Unduh Template Excel
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleLoadSampleCsv}
            >
              Muat Data Contoh (Termasuk 1 Duplikat)
            </Button>
          </div>
        </div>

        {/* Column Mapping & Preview Table */}
        {parsedData && parsedData.headers.length > 0 && (
          <div className="space-y-4">
            {/* Column Mapper */}
            <div className="rounded-2xl bg-surface border border-border-warm p-4 space-y-3">
              <p className="text-xs font-medium uppercase tracking-wider text-ink-muted">
                Pemetaan Kolom Spreadsheet
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-ink mb-1">
                    Kolom Nama Tamu *
                  </label>
                  <select
                    value={namaCol}
                    onChange={(e) => setNamaCol(e.target.value)}
                    className="w-full rounded-xl bg-ivory px-3 py-2 text-xs text-ink border border-border-warm"
                  >
                    {parsedData.headers.map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-ink mb-1">
                    Kolom Kelompok
                  </label>
                  <select
                    value={kelompokCol}
                    onChange={(e) => setKelompokCol(e.target.value)}
                    className="w-full rounded-xl bg-ivory px-3 py-2 text-xs text-ink border border-border-warm"
                  >
                    <option value="">(Default: Umum)</option>
                    {parsedData.headers.map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-ink mb-1">
                    Kolom Nomor WhatsApp
                  </label>
                  <select
                    value={kontakCol}
                    onChange={(e) => setKontakCol(e.target.value)}
                    className="w-full rounded-xl bg-ivory px-3 py-2 text-xs text-ink border border-border-warm"
                  >
                    <option value="">(Kosongkan)</option>
                    {parsedData.headers.map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Duplicate Summary & Toggle */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-ivory border border-border-warm p-3.5">
              <div className="flex items-center gap-2 text-xs">
                {duplicateCount > 0 ? (
                  <span className="text-warning font-medium inline-flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    Terdeteksi {duplicateCount} nama tamu duplikat
                  </span>
                ) : (
                  <span className="text-sage font-medium inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    Seluruh {candidates.length} baris unik &amp; siap diimpor
                  </span>
                )}
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-medium text-ink cursor-pointer">
                <input
                  type="checkbox"
                  checked={skipDuplicates}
                  onChange={(e) => setSkipDuplicates(e.target.checked)}
                  className="rounded border-border-warm text-rose-clay focus:ring-rose-clay"
                />
                <span>Lewati nama tamu yang sudah ada / duplikat</span>
              </label>
            </div>

            {invalidPhoneCount > 0 && (
              <div
                role="status"
                className="rounded-2xl bg-warning/8 border border-warning/30 p-3.5 text-xs text-ink flex items-start gap-2"
              >
                <AlertTriangle className="w-4 h-4 shrink-0 text-warning" aria-hidden="true" />
                <span>
                  <strong>{invalidPhoneCount} nomor WhatsApp tidak valid</strong> dan tidak akan diimpor
                  (tamunya tetap diimpor tanpa nomor). Lihat kolom WhatsApp di bawah, atau perbaiki
                  berkasnya lalu unggah ulang.
                </span>
              </div>
            )}

            {/* Preview Table */}
            <div className="max-h-56 overflow-y-auto rounded-2xl border border-border-warm bg-surface">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-ivory border-b border-border-warm text-ink-muted sticky top-0">
                  <tr>
                    <th className="py-2.5 px-3 font-medium">Baris</th>
                    <th className="py-2.5 px-3 font-medium">Nama Tamu</th>
                    <th className="py-2.5 px-3 font-medium">Kelompok</th>
                    <th className="py-2.5 px-3 font-medium">WhatsApp</th>
                    <th className="py-2.5 px-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-warm">
                  {candidates.map((c) => {
                    const isDup = c.isDuplicateExisting || c.isDuplicateInFile;
                    return (
                      <tr
                        key={c.rowNumber}
                        className={isDup ? 'bg-warning/8 text-ink-muted' : 'text-ink'}
                      >
                        <td className="py-2 px-3 font-mono tabular-nums">#{c.rowNumber}</td>
                        <td className="py-2 px-3 font-medium">{c.nama}</td>
                        <td className="py-2 px-3">{c.kelompok}</td>
                        <td className="py-2 px-3">
                          {c.peringatanKontak ? (
                            <span className="inline-flex items-start gap-1 text-warning font-medium">
                              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-px" aria-hidden="true" />
                              <span>
                                {c.peringatanKontak} Tamu tetap diimpor tanpa nomor.
                              </span>
                            </span>
                          ) : (
                            <span className="font-mono tabular-nums">{c.kontak || '-'}</span>
                          )}
                        </td>
                        <td className="py-2 px-3">
                          {c.isDuplicateExisting ? (
                            <Badge tone="gold">Sudah Ada di Daftar</Badge>
                          ) : c.isDuplicateInFile ? (
                            <Badge tone="gold">Ganda di Berkas</Badge>
                          ) : (
                            <Badge tone="sage">Siap Impor</Badge>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Quick Paste CSV Fallback */}
        {!parsedData && (
          <div className="space-y-2">
            <label className="block text-xs font-medium text-ink">
              Atau tempel (paste) baris CSV langsung di bawah ini:
            </label>
            <textarea
              rows={3}
              value={csvPasteInput}
              onChange={(e) => {
                setCsvPasteInput(e.target.value);
                if (e.target.value.trim()) {
                  applyParsedResult(parseGuestCsvText(e.target.value, existingGuestNames));
                }
              }}
              placeholder="Nama Tamu,Kelompok,Nomor WhatsApp&#10;Bapak Budi Santoso,Keluarga,081234567890"
              className="w-full rounded-xl bg-ivory border border-border-warm p-3 text-xs font-mono text-ink focus:outline-none focus:border-rose-clay"
            />
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-border-warm">
          <Button type="button" variant="ghost" onClick={onClose}>
            Batal
          </Button>
          <Button
            type="button"
            loading={importing}
            disabled={finalRowsToImport.length === 0}
            onClick={handleConfirm}
          >
            Impor {finalRowsToImport.length} Tamu Sekarang
          </Button>
        </div>
      </div>
    </Modal>
  );
};
