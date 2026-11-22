import React, { useState } from 'react';
import { Plus, Trash2, Wand2 } from 'lucide-react';
import { SubtitleSegmen } from '../../types';
import { fmtDetik } from '../../lib/voiceRecorder';

/** "0:07" / "7" / "0:07.5" → detik. */
function parseWaktu(input: string): number | null {
  const s = input.trim();
  if (!s) return null;
  const m = /^(?:(\d+):)?(\d+(?:[.,]\d+)?)$/.exec(s);
  if (!m) return null;
  return (m[1] ? Number(m[1]) * 60 : 0) + Number(m[2].replace(',', '.'));
}

export interface SubtitleEditorProps {
  value: SubtitleSegmen[];
  onChange: (next: SubtitleSegmen[]) => void;
  durasi: number;
}

/**
 * Edit subtitle sambutan baris demi baris (waktu mulai + teks). Untuk file yang
 * diunggah, teks lengkap bisa ditempel lalu dibagi otomatis merata sepanjang durasi.
 */
export const SubtitleEditor: React.FC<SubtitleEditorProps> = ({ value, onChange, durasi }) => {
  const [bulk, setBulk] = useState('');
  const [bulkOpen, setBulkOpen] = useState(false);
  const rows = [...value].sort((a, b) => a.mulai - b.mulai);

  const update = (i: number, patch: Partial<SubtitleSegmen>) =>
    onChange(rows.map((r, idx) => (idx === i ? { ...r, ...patch } : r)));

  const distribute = () => {
    // Pecah per kalimat, lalu kalimat panjang per ±8 kata.
    const lines = bulk
      .split(/(?<=[.!?…])\s+|\n+/)
      .flatMap((kalimat) => {
        const words = kalimat.trim().split(/\s+/).filter(Boolean);
        const out: string[] = [];
        for (let i = 0; i < words.length; i += 8) out.push(words.slice(i, i + 8).join(' '));
        return out;
      })
      .filter(Boolean);
    if (!lines.length) return;
    const span = Math.max(1, durasi || lines.length * 3);
    onChange(lines.map((teks, i) => ({ mulai: Math.round(((span * i) / lines.length) * 10) / 10, teks })));
    setBulk('');
    setBulkOpen(false);
  };

  return (
    <div className="space-y-2">
      {rows.length === 0 && (
        <p className="text-[11px] text-ink-muted">
          Belum ada subtitle. Tambahkan baris, atau tempel teks lengkap lalu bagi otomatis.
        </p>
      )}
      {rows.map((row, i) => (
        <div key={i} className="flex items-start gap-2">
          <input
            key={`t-${i}-${row.mulai}`}
            aria-label={`Waktu mulai baris ${i + 1}`}
            defaultValue={fmtDetik(row.mulai)}
            onBlur={(e) => {
              const sec = parseWaktu(e.target.value);
              if (sec === null) e.target.value = fmtDetik(row.mulai);
              else update(i, { mulai: Math.min(sec, durasi || sec) });
            }}
            className="w-16 shrink-0 rounded-lg bg-surface px-2 py-1.5 text-xs font-mono tabular-nums text-ink border border-border-warm focus:border-rose-clay focus:outline-none"
          />
          <input
            aria-label={`Teks baris ${i + 1}`}
            value={row.teks}
            maxLength={120}
            onChange={(e) => update(i, { teks: e.target.value })}
            className="min-w-0 flex-1 rounded-lg bg-surface px-2.5 py-1.5 text-xs sm:text-sm text-ink border border-border-warm focus:border-rose-clay focus:outline-none"
          />
          <button
            type="button"
            onClick={() => onChange(rows.filter((_, idx) => idx !== i))}
            aria-label={`Hapus baris ${i + 1}`}
            className="p-1.5 rounded-lg text-danger hover:bg-danger/10 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <button
          type="button"
          onClick={() => {
            const last = rows[rows.length - 1];
            onChange([...rows, { mulai: last ? Math.min(durasi || last.mulai + 3, last.mulai + 3) : 0, teks: '' }]);
          }}
          className="inline-flex items-center gap-1 text-xs font-medium text-rose-clay hover:underline cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" /> Tambah baris
        </button>
        <button
          type="button"
          onClick={() => setBulkOpen((v) => !v)}
          className="inline-flex items-center gap-1 text-xs font-medium text-rose-clay hover:underline cursor-pointer"
        >
          <Wand2 className="w-3.5 h-3.5" /> Tempel teks lengkap
        </button>
      </div>

      {bulkOpen && (
        <div className="space-y-2 rounded-xl border border-border-warm bg-surface p-3">
          <textarea
            value={bulk}
            onChange={(e) => setBulk(e.target.value)}
            aria-label="Teks lengkap sambutan untuk dibagi menjadi subtitle"
            rows={4}
            placeholder="Tempel isi sambutan Anda di sini. Teks akan dibagi menjadi beberapa baris dengan waktu yang merata."
            className="w-full rounded-lg bg-ivory px-3 py-2 text-xs sm:text-sm text-ink border border-border-warm focus:border-rose-clay focus:outline-none"
          />
          <button
            type="button"
            onClick={distribute}
            disabled={!bulk.trim()}
            className="rounded-lg bg-rose-clay px-3 py-1.5 text-xs font-medium text-white disabled:opacity-50 cursor-pointer"
          >
            Bagi jadi subtitle
          </button>
          {rows.length > 0 && <p className="text-[11px] text-ink-muted">Subtitle yang ada akan diganti.</p>}
        </div>
      )}
    </div>
  );
};
