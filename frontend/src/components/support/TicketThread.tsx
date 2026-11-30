import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import { Badge, Button, Skeleton, useToast } from '../ui';
import {
  KATEGORI_TIKET,
  STATUS_TIKET,
  supportApi,
  type SupportTicket,
  type TicketStatus,
  type TicketThread as Thread,
} from '../../lib/supportApi';
import { formatWaktuRelatif } from '../../lib/date';

export const kategoriLabel = (id: string) => KATEGORI_TIKET.find((k) => k.id === id)?.label || id;

/** Badge status tiket. */
export const TicketStatusBadge: React.FC<{ status: TicketStatus }> = ({ status }) => (
  <Badge tone={STATUS_TIKET[status].tone}>{STATUS_TIKET[status].label}</Badge>
);

interface Props {
  ticketId: string;
  /** Tampilan admin: bisa mengubah status bebas dan membalas atas nama tim. */
  asAdmin?: boolean;
  /** Dipanggil setiap kali tiket berubah (balasan/status) agar daftar ikut segar. */
  onChanged?: (ticket: SupportTicket) => void;
  /** Info tambahan di bawah judul (mis. nama undangan). */
  extra?: React.ReactNode;
}

/**
 * Percakapan satu tiket bantuan: pesan berurutan, kolom balasan, dan kontrol
 * status. Dipakai di halaman Bantuan pengguna dan menu Bantuan admin.
 */
export const TicketThread: React.FC<Props> = ({ ticketId, asAdmin = false, onChanged, extra }) => {
  const { showToast } = useToast();
  const [thread, setThread] = useState<Thread | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reply, setReply] = useState('');
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const t = await supportApi.get(ticketId);
      setThread(t);
      onChanged?.(t);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat tiket.');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ticketId]);

  useEffect(() => {
    setThread(null);
    setReply('');
    load();
  }, [load]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'nearest' });
  }, [thread?.pesan.length]);

  const apply = (t: Thread) => {
    setThread(t);
    onChanged?.(t);
  };

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reply.trim()) return;
    setBusy(true);
    try {
      apply(await supportApi.reply(ticketId, reply.trim()));
      setReply('');
    } catch (err) {
      showToast({ judul: 'Balasan gagal dikirim', deskripsi: err instanceof Error ? err.message : undefined, tipe: 'error' });
    } finally {
      setBusy(false);
    }
  };

  const changeStatus = async (status: TicketStatus) => {
    setBusy(true);
    try {
      apply(await supportApi.setStatus(ticketId, status));
      showToast({ judul: `Tiket ditandai ${STATUS_TIKET[status].label.toLowerCase()}`, tipe: 'success' });
    } catch (err) {
      showToast({ judul: 'Status gagal diubah', deskripsi: err instanceof Error ? err.message : undefined, tipe: 'error' });
    } finally {
      setBusy(false);
    }
  };

  if (error) {
    return (
      <div className="p-8 text-center space-y-3">
        <p className="text-sm text-danger">{error}</p>
        <Button type="button" size="sm" variant="outline" onClick={load}>
          Coba Lagi
        </Button>
      </div>
    );
  }
  if (!thread) {
    return (
      <div className="p-5 space-y-3">
        <Skeleton className="h-6 w-2/3" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-4/5" />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-0 h-full">
      <div className="px-5 py-4 border-b border-[#EFE6DC] space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <TicketStatusBadge status={thread.status} />
          <span className="text-[11.5px] text-[#7A6455]">{kategoriLabel(thread.kategori)}</span>
          <span className="text-[11.5px] text-[#B2A091]">· #{thread.id.toUpperCase()}</span>
        </div>
        <h3 className="text-[15px] font-medium text-[#2B1A11]">{thread.subjek}</h3>
        {asAdmin && (
          <p className="text-[12px] text-[#7A6455]">
            {thread.userNama || 'Pengguna'} · {thread.userEmail}
          </p>
        )}
        {extra}
      </div>

      <ol className="flex-1 overflow-y-auto px-5 py-4 space-y-3 bg-[#FFFDF9]" aria-label="Percakapan tiket">
        {thread.pesan.map((m) => {
          const mine = asAdmin ? m.peran === 'admin' : m.peran === 'pengguna';
          return (
            <li key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 ${
                  mine ? 'bg-[#3B2418] text-[#FCF6EE] rounded-br-md' : 'bg-white border border-[#EBE0D3] text-[#2B1A11] rounded-bl-md'
                }`}
              >
                <p className={`text-[11px] mb-0.5 ${mine ? 'text-[#E8D5C4]' : 'text-[#C4652A]'}`}>
                  {m.peran === 'admin' ? m.nama || 'Tim Sakralin' : m.nama || 'Pengguna'}
                </p>
                <p className="text-[13px] leading-relaxed whitespace-pre-wrap break-words">{m.isi}</p>
                <p className={`text-[10.5px] mt-1 ${mine ? 'text-[#CDB8A6]' : 'text-[#B2A091]'}`}>{formatWaktuRelatif(m.waktu)}</p>
              </div>
            </li>
          );
        })}
        <div ref={endRef} />
      </ol>

      <form onSubmit={send} className="border-t border-[#EFE6DC] p-4 space-y-3 bg-white">
        <label htmlFor={`balas-${thread.id}`} className="sr-only">
          Tulis balasan
        </label>
        <textarea
          id={`balas-${thread.id}`}
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          rows={3}
          maxLength={3000}
          placeholder={
            thread.status === 'selesai' && !asAdmin ? 'Tiket sudah selesai. Balas untuk membukanya kembali…' : 'Tulis balasan…'
          }
          className="w-full rounded-2xl border border-[#EBE0D3] bg-[#FFFDF9] px-4 py-3 text-[13px] text-[#2B1A11] placeholder:text-[#B2A091] focus:outline-none focus:ring-2 focus:ring-[#D9773A]/40"
        />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            {asAdmin ? (
              (['terbuka', 'diproses', 'selesai'] as TicketStatus[])
                .filter((st) => st !== thread.status)
                .map((st) => (
                  <Button key={st} type="button" size="sm" variant="ghost" disabled={busy} onClick={() => changeStatus(st)}>
                    Tandai {STATUS_TIKET[st].label.toLowerCase()}
                  </Button>
                ))
            ) : thread.status !== 'selesai' ? (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                disabled={busy}
                leftIcon={<CheckCircle2 className="w-4 h-4" />}
                onClick={() => changeStatus('selesai')}
              >
                Masalah sudah selesai
              </Button>
            ) : null}
          </div>
          <Button type="submit" size="sm" disabled={busy || !reply.trim()} leftIcon={<Send className="w-4 h-4" />}>
            Kirim Balasan
          </Button>
        </div>
      </form>
    </div>
  );
};
