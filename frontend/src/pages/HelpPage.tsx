import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowLeft, Inbox, MessageSquarePlus } from 'lucide-react';
import { Accordion, Button, Input, Modal, Select, Skeleton, useToast } from '../components/ui';
import { TicketStatusBadge, TicketThread, kategoriLabel } from '../components/support/TicketThread';
import { KATEGORI_TIKET, supportApi, type SupportTicket, type TicketCategory } from '../lib/supportApi';
import { dataLayer } from '../lib/dataLayer';
import { formatWaktuRelatif } from '../lib/date';
import type { Invitation } from '../types';

const FAQ = [
  {
    id: 'bayar',
    pertanyaan: 'Saya sudah transfer, kapan paket aktif?',
    jawaban:
      'Pembayaran manual diverifikasi tim kami, biasanya kurang dari 1×24 jam pada hari kerja. Anda akan mendapat notifikasi di ikon lonceng begitu paket aktif. Jika lebih dari sehari, kirim tiket kategori "Pembayaran & paket".',
  },
  {
    id: 'template',
    pertanyaan: 'Bagaimana cara mengganti template undangan?',
    jawaban:
      'Buka menu Kelola Undangan, pilih undangan, lalu masuk ke Editor. Di panel Tema Anda bisa mengganti template tanpa kehilangan data mempelai, acara, maupun daftar tamu. Template premium membutuhkan paket yang sesuai sebelum diterbitkan.',
  },
  {
    id: 'tamu',
    pertanyaan: 'Bagaimana mengirim undangan dengan nama tamu?',
    jawaban:
      'Di halaman kelola undangan, buka tab Tamu, tambahkan nama tamu, lalu salin atau bagikan tautan khusus untuk setiap tamu lewat WhatsApp.',
  },
  {
    id: 'rsvp',
    pertanyaan: 'Di mana saya melihat RSVP dan ucapan?',
    jawaban:
      'Semua RSVP dan ucapan masuk ke halaman kelola undangan. Setiap RSVP atau ucapan baru juga muncul sebagai notifikasi di ikon lonceng.',
  },
  {
    id: 'akun',
    pertanyaan: 'Bagaimana mengganti kata sandi?',
    jawaban: 'Klik "Keamanan Akun" di bagian bawah sidebar untuk mengganti kata sandi dan mengelola sesi login.',
  },
];

/** Menu Bantuan pengguna: FAQ, kirim tiket ke tim, dan riwayat percakapan tiket. */
export const HelpPage: React.FC = () => {
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeId = searchParams.get('tiket');

  const [tickets, setTickets] = useState<SupportTicket[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [invitations, setInvitations] = useState<Invitation[]>([]);

  const [formOpen, setFormOpen] = useState(false);
  const [kategori, setKategori] = useState<TicketCategory>('pembayaran');
  const [subjek, setSubjek] = useState('');
  const [isi, setIsi] = useState('');
  const [invitationId, setInvitationId] = useState('');
  const [sending, setSending] = useState(false);

  const load = async () => {
    setLoadError(null);
    try {
      setTickets(await supportApi.list());
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Gagal memuat tiket.');
    }
  };

  useEffect(() => {
    load();
    dataLayer
      .listInvitations()
      .then(setInvitations)
      .catch(() => setInvitations([]));
  }, []);

  const openTicket = (id: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (id) next.set('tiket', id);
    else next.delete('tiket');
    setSearchParams(next);
  };

  const onTicketChanged = (t: SupportTicket) =>
    setTickets((prev) => {
      if (!prev) return prev;
      const exists = prev.some((x) => x.id === t.id);
      const merged = exists ? prev.map((x) => (x.id === t.id ? { ...x, ...t } : x)) : [t, ...prev];
      return [...merged].sort((a, b) => b.diperbaruiPada.localeCompare(a.diperbaruiPada));
    });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const created = await supportApi.create({ kategori, subjek, isi, invitationId: invitationId || undefined });
      setFormOpen(false);
      setSubjek('');
      setIsi('');
      setInvitationId('');
      onTicketChanged(created);
      openTicket(created.id);
      showToast({
        judul: 'Tiket terkirim',
        deskripsi: 'Tim kami akan membalas di sini. Anda juga mendapat notifikasi saat ada balasan.',
        tipe: 'success',
      });
    } catch (err) {
      showToast({ judul: 'Tiket gagal dikirim', deskripsi: err instanceof Error ? err.message : undefined, tipe: 'error' });
    } finally {
      setSending(false);
    }
  };

  const invName = (id?: string) => {
    const inv = invitations.find((i) => i.id === id);
    return inv ? `${inv.config.mempelai.wanita.namaPanggilan} & ${inv.config.mempelai.pria.namaPanggilan}` : null;
  };
  const active = tickets?.find((t) => t.id === activeId);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-8 py-6 sm:py-8 pb-16 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <h2 className="type-section text-[#2B1A11]">Pusat Bantuan</h2>
          <p className="text-xs sm:text-[13px] text-[#7A6455]">
            Cari jawaban cepat di bawah, atau kirim tiket dan tim kami akan membalas di halaman ini.
          </p>
        </div>
        <Button type="button" leftIcon={<MessageSquarePlus className="w-4 h-4" />} onClick={() => setFormOpen(true)}>
          Kirim Tiket Baru
        </Button>
      </div>

      {/* Tiket saya */}
      <section className="rounded-[1.75rem] bg-white border border-[#EBE0D3] overflow-hidden">
        <div className="grid lg:grid-cols-[320px_1fr] min-h-[420px]">
          <div className={`border-b lg:border-b-0 lg:border-r border-[#EFE6DC] ${activeId ? 'hidden lg:block' : ''}`}>
            <p className="px-5 py-4 text-[13px] font-medium text-[#2B1A11] border-b border-[#EFE6DC]">Tiket saya</p>
            {loadError ? (
              <div className="p-6 text-center space-y-3">
                <p className="text-sm text-danger">{loadError}</p>
                <Button type="button" size="sm" variant="outline" onClick={load}>
                  Coba Lagi
                </Button>
              </div>
            ) : !tickets ? (
              <div className="p-4 space-y-2">
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-14 w-full" />
              </div>
            ) : tickets.length === 0 ? (
              <div className="px-6 py-12 text-center space-y-2">
                <Inbox className="w-7 h-7 mx-auto text-[#DCCFC2]" />
                <p className="text-[12.5px] text-[#7A6455]">Belum ada tiket. Ada kendala? Kirim tiket baru.</p>
              </div>
            ) : (
              <ul className="divide-y divide-[#F3ECE4] max-h-[560px] overflow-y-auto">
                {tickets.map((t) => (
                  <li key={t.id}>
                    <button
                      type="button"
                      onClick={() => openTicket(t.id)}
                      aria-current={t.id === activeId ? 'true' : undefined}
                      className={`w-full text-left px-5 py-3.5 space-y-1 cursor-pointer transition-colors ${
                        t.id === activeId ? 'bg-[#FCEBDD]' : 'hover:bg-[#FCF6EE]'
                      }`}
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className={`text-[13px] truncate ${t.belumDibacaPengguna ? 'font-semibold text-[#2B1A11]' : 'text-[#2B1A11]'}`}>
                          {t.subjek}
                        </span>
                        {t.belumDibacaPengguna && <span className="h-2 w-2 rounded-full bg-[#C4652A] shrink-0" aria-label="Balasan baru" />}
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

          <div className={`min-h-[420px] ${activeId ? '' : 'hidden lg:block'}`}>
            {activeId ? (
              <div className="h-full flex flex-col">
                <button
                  type="button"
                  onClick={() => openTicket(null)}
                  className="lg:hidden flex items-center gap-1.5 px-5 pt-4 text-[12.5px] text-[#7A6455] cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" /> Semua tiket
                </button>
                <TicketThread
                  ticketId={activeId}
                  onChanged={onTicketChanged}
                  extra={
                    active?.invitationId && invName(active.invitationId) ? (
                      <p className="text-[12px] text-[#7A6455]">Undangan: {invName(active.invitationId)}</p>
                    ) : null
                  }
                />
              </div>
            ) : (
              <div className="h-full grid place-items-center p-8 text-center">
                <p className="text-[12.5px] text-[#7A6455]">Pilih tiket untuk melihat percakapan.</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="space-y-3">
        <h3 className="type-section text-[#2B1A11]">Pertanyaan yang sering diajukan</h3>
        <Accordion items={FAQ} defaultOpenId="" />
      </section>

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        judul="Kirim Tiket Bantuan"
        deskripsi="Jelaskan kendala Anda selengkap mungkin agar tim kami bisa membantu lebih cepat."
        ukuran="md"
      >
        <form onSubmit={submit} className="space-y-4">
          <Select
            label="Kategori"
            value={kategori}
            onChange={(e) => setKategori(e.target.value as TicketCategory)}
            options={KATEGORI_TIKET.map((k) => ({ value: k.id, label: k.label }))}
          />
          {invitations.length > 0 && (
            <Select
              label="Undangan terkait (opsional)"
              value={invitationId}
              onChange={(e) => setInvitationId(e.target.value)}
              options={[
                { value: '', label: 'Tidak terkait undangan tertentu' },
                ...invitations.map((i) => ({ value: i.id, label: invName(i.id) || i.slug })),
              ]}
            />
          )}
          <Input label="Subjek" value={subjek} onChange={(e) => setSubjek(e.target.value)} maxLength={150} required placeholder="Contoh: Pembayaran belum terverifikasi" />
          <div className="space-y-1.5">
            <label htmlFor="isi-tiket" className="text-sm font-medium text-ink">
              Pesan
            </label>
            <textarea
              id="isi-tiket"
              value={isi}
              onChange={(e) => setIsi(e.target.value)}
              rows={5}
              maxLength={3000}
              required
              placeholder={`Ceritakan kendalanya. Kategori: ${kategoriLabel(kategori)}.`}
              className="w-full rounded-2xl border border-[#EBE0D3] bg-[#FFFDF9] px-4 py-3 text-[13px] text-[#2B1A11] placeholder:text-[#B2A091] focus:outline-none focus:ring-2 focus:ring-[#D9773A]/40"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setFormOpen(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={sending || !subjek.trim() || !isi.trim()}>
              {sending ? 'Mengirim…' : 'Kirim Tiket'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default HelpPage;
