import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Inbox, RefreshCw, Search } from 'lucide-react';
import { Button, Skeleton } from '../ui';
import { TicketStatusBadge, TicketThread, kategoriLabel } from './TicketThread';
import { supportApi, type SupportTicket, type TicketStatus } from '../../lib/supportApi';
import { formatWaktuRelatif } from '../../lib/date';

type Filter = 'aktif' | TicketStatus | 'semua';

interface Props {
  /** Tiket yang sedang dibuka (dari ?tiket= di URL). */
  ticketId: string | null;
  onOpenTicket: (id: string | null) => void;
  /** Laporkan jumlah tiket yang belum selesai (untuk badge menu). */
  onCountChange?: (openCount: number) => void;
}

/**
 * Kotak masuk tiket bantuan untuk admin: semua tiket pengguna, filter status,
 * pencarian, dan percakapan untuk membalas serta mengubah status.
 */
export const AdminSupportPanel: React.FC<Props> = ({ ticketId, onOpenTicket, onCountChange }) => {
  const [tickets, setTickets] = useState<SupportTicket[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>('aktif');
  const [q, setQ] = useState('');

  const load = useCallback(async () => {
    setError(null);
    try {
      setTickets(await supportApi.list(true));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat tiket.');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (tickets) onCountChange?.(tickets.filter((t) => t.status !== 'selesai').length);
  }, [tickets, onCountChange]);

  const onChanged = useCallback(
    (t: SupportTicket) =>
      setTickets((prev) =>
        prev
          ? [...(prev.some((x) => x.id === t.id) ? prev.map((x) => (x.id === t.id ? { ...x, ...t } : x)) : [t, ...prev])].sort((a, b) =>
              b.diperbaruiPada.localeCompare(a.diperbaruiPada)
            )
          : prev
      ),
    []
  );

  const count = (f: Filter) =>
    (tickets || []).filter((t) => (f === 'semua' ? true : f === 'aktif' ? t.status !== 'selesai' : t.status === f)).length;

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return (tickets || []).filter((t) => {
      const matchFilter = filter === 'semua' ? true : filter === 'aktif' ? t.status !== 'selesai' : t.status === filter;
      const matchQ =
        !s ||
        t.subjek.toLowerCase().includes(s) ||
        t.userEmail.toLowerCase().includes(s) ||
        (t.userNama || '').toLowerCase().includes(s) ||
        t.id.toLowerCase().includes(s);
      return matchFilter && matchQ;
    });
  }, [tickets, filter, q]);

  const pill = (active: boolean) =>
    `h-8 px-3 rounded-full text-xs border transition-colors cursor-pointer tabular-nums ${
      active ? 'border-[#3B2418] bg-[#FCEBDD] text-[#3B2418]' : 'border-[#EBE0D3] bg-white text-[#7A6455] hover:text-[#3B2418]'
    }`;

  return (
    <section className="bg-white rounded-[1.5rem] border border-[#EBE0D3]/80 overflow-hidden">
      <div className="px-5 sm:px-6 pt-5 pb-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-[#EFE6DC]">
        <div>
          <h2 className="type-section text-[#2B1A11]">Tiket Bantuan Pengguna</h2>
          <p className="text-[12px] text-[#7A6455]">Balas pertanyaan dan kendala pengguna; mereka mendapat notifikasi setiap ada balasan.</p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {([
            ['aktif', 'Belum selesai'],
            ['terbuka', 'Terbuka'],
            ['diproses', 'Diproses'],
            ['selesai', 'Selesai'],
            ['semua', 'Semua'],
          ] as [Filter, string][]).map(([f, label]) => (
            <button key={f} type="button" onClick={() => setFilter(f)} className={pill(filter === f)}>
              {label} {count(f)}
            </button>
          ))}
          <button type="button" onClick={load} aria-label="Muat ulang tiket" className="h-8 w-8 grid place-items-center rounded-full border border-[#EBE0D3] text-[#7A6455] hover:text-[#3B2418] cursor-pointer">
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-[340px_1fr] min-h-[480px]">
        <div className={`border-b lg:border-b-0 lg:border-r border-[#EFE6DC] ${ticketId ? 'hidden lg:block' : ''}`}>
          <div className="p-3 border-b border-[#EFE6DC] relative">
            <Search className="w-4 h-4 text-[#A8968A] absolute left-6 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              aria-label="Cari tiket"
              placeholder="Cari subjek, email, atau ID"
              className="w-full h-9 pl-9 pr-3 rounded-full border border-[#EBE0D3] bg-[#FFFDF9] text-[13px] focus:outline-none focus:ring-2 focus:ring-[#D9773A]/40"
            />
          </div>
          {error ? (
            <div className="p-6 text-center space-y-3">
              <p className="text-sm text-danger">{error}</p>
              <Button type="button" size="sm" variant="outline" onClick={load}>
                Coba Lagi
              </Button>
            </div>
          ) : !tickets ? (
            <div className="p-4 space-y-2">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          ) : shown.length === 0 ? (
            <div className="px-6 py-12 text-center space-y-2">
              <Inbox className="w-7 h-7 mx-auto text-[#DCCFC2]" />
              <p className="text-[12.5px] text-[#7A6455]">Tidak ada tiket di filter ini.</p>
            </div>
          ) : (
            <ul className="divide-y divide-[#F3ECE4] max-h-[620px] overflow-y-auto">
              {shown.map((t) => (
                <li key={t.id}>
                  <button
                    type="button"
                    onClick={() => onOpenTicket(t.id)}
                    aria-current={t.id === ticketId ? 'true' : undefined}
                    className={`w-full text-left px-5 py-3.5 space-y-1 cursor-pointer transition-colors ${
                      t.id === ticketId ? 'bg-[#FCEBDD]' : 'hover:bg-[#FCF6EE]'
                    }`}
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className={`text-[13px] truncate text-[#2B1A11] ${t.belumDibacaAdmin ? 'font-semibold' : ''}`}>{t.subjek}</span>
                      {t.belumDibacaAdmin && <span className="h-2 w-2 rounded-full bg-[#C4652A] shrink-0" aria-label="Pesan baru" />}
                    </span>
                    <span className="block text-[11.5px] text-[#7A6455] truncate">
                      {t.userNama || t.userEmail} · {kategoriLabel(t.kategori)}
                    </span>
                    <span className="flex items-center gap-2">
                      <TicketStatusBadge status={t.status} />
                      <span className="text-[11px] text-[#B2A091]">{formatWaktuRelatif(t.diperbaruiPada)}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className={ticketId ? '' : 'hidden lg:block'}>
          {ticketId ? (
            <div className="h-full flex flex-col">
              <button
                type="button"
                onClick={() => onOpenTicket(null)}
                className="lg:hidden px-5 pt-4 text-left text-[12.5px] text-[#7A6455] cursor-pointer"
              >
                ← Semua tiket
              </button>
              <TicketThread ticketId={ticketId} asAdmin onChanged={onChanged} />
            </div>
          ) : (
            <div className="h-full grid place-items-center p-8 text-center">
              <p className="text-[12.5px] text-[#7A6455]">Pilih tiket untuk membaca dan membalas.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
