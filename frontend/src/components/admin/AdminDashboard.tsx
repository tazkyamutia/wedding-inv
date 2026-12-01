import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  CalendarHeart,
  Clock,
  CreditCard,
  LayoutGrid,
  LifeBuoy,
  Mail,
  Receipt,
  ShieldOff,
  Sparkles,
  TicketPercent,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react';
import type { PromoCodeRecord } from '../../lib/dataLayer';
import type { Invitation, Order, Plan, Template, User } from '../../types';
import { formatRupiah, formatTanggalSingkat, formatWaktuRelatif } from '../../lib/date';

type DirectoryTarget = 'pengguna' | 'undangan' | 'transaksi';
type TabTarget = 'template' | 'paket' | 'promo' | 'bantuan' | 'pembayaran';

export interface AdminDashboardProps {
  adminName: string;
  users: User[];
  invitations: Invitation[];
  orders: Order[];
  templates: Template[];
  plans: Plan[];
  promos: PromoCodeRecord[];
  openTickets: number;
  onOpenDirectory: (target: DirectoryTarget, status?: string) => void;
  onOpenTab: (tab: TabTarget) => void;
  invitationLabel: (order: Order) => string;
}

/** Warna status (tervalidasi untuk buta warna, dipakai bersama label + angka). */
const STATUS_COLOR = { baik: '#1F8A5B', tunggu: '#C98A1A', buruk: '#C2413F' } as const;
const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const HARI_MS = 24 * 60 * 60 * 1000;

const CARD = 'bg-white rounded-[1.5rem] border border-[#EBE0D3]/80';
const LINK = 'tap-target inline-flex items-center gap-1 text-xs text-[#3B2418] hover:underline cursor-pointer';

function salam(jam: number) {
  if (jam < 11) return 'Selamat pagi';
  if (jam < 15) return 'Selamat siang';
  if (jam < 19) return 'Selamat sore';
  return 'Selamat malam';
}

function namaPasangan(inv: Invitation) {
  const w = inv.config?.mempelai?.wanita?.namaPanggilan;
  const p = inv.config?.mempelai?.pria?.namaPanggilan;
  return w || p ? `${w || '…'} & ${p || '…'}` : inv.slug;
}

function waktuMs(iso?: string) {
  const t = iso ? new Date(iso).getTime() : NaN;
  return Number.isNaN(t) ? null : t;
}

/** Bar bertumpuk satu baris + legenda berlabel (identitas tidak hanya lewat warna). */
const StackedBar: React.FC<{ parts: { label: string; value: number; color: string }[]; ariaLabel: string }> = ({
  parts,
  ariaLabel,
}) => {
  const total = parts.reduce((a, p) => a + p.value, 0);
  return (
    <div>
      <div
        role="img"
        aria-label={`${ariaLabel}: ${parts.map((p) => `${p.label} ${p.value}`).join(', ')}`}
        className="flex h-3 w-full gap-[2px] overflow-hidden rounded-full bg-[#F5EDE3]"
      >
        {total > 0 &&
          parts
            .filter((p) => p.value > 0)
            .map((p) => (
              <div
                key={p.label}
                title={`${p.label}: ${p.value}`}
                className="h-full first:rounded-l-full last:rounded-r-full"
                style={{ width: `${(p.value / total) * 100}%`, background: p.color }}
              />
            ))}
      </div>
      <ul className="mt-4 space-y-2">
        {parts.map((p) => (
          <li key={p.label} className="flex items-center justify-between gap-3 text-[12.5px]">
            <span className="flex items-center gap-2 text-[#2B1A11]">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: p.color }} aria-hidden="true" />
              {p.label}
            </span>
            <span className="tabular-nums text-[#7A6455]">
              <span className="text-[#2B1A11] font-medium">{p.value}</span>
              {total > 0 && <span className="ml-1.5">· {Math.round((p.value / total) * 100)}%</span>}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  adminName,
  users,
  invitations,
  orders,
  templates,
  plans,
  promos,
  openTickets,
  onOpenDirectory,
  onOpenTab,
  invitationLabel,
}) => {
  const [hoverBulan, setHoverBulan] = useState<number | null>(null);

  const d = useMemo(() => {
    const now = new Date();
    const nowMs = now.getTime();
    const paid = orders.filter((o) => o.status === 'lunas');
    const paidTime = (o: Order) => waktuMs(o.dibayarPada) ?? waktuMs(o.waktu);

    // Pendapatan 6 bulan terakhir (berdasarkan waktu bayar)
    const months = Array.from({ length: 6 }, (_, i) => {
      const dt = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
      return { y: dt.getFullYear(), m: dt.getMonth(), label: BULAN[dt.getMonth()], total: 0, count: 0 };
    });
    paid.forEach((o) => {
      const t = paidTime(o);
      if (t === null) return;
      const dt = new Date(t);
      const slot = months.find((m) => m.y === dt.getFullYear() && m.m === dt.getMonth());
      if (slot) {
        slot.total += o.jumlah;
        slot.count += 1;
      }
    });
    const thisMonth = months[5];
    const lastMonth = months[4];
    const revenueDelta =
      lastMonth.total > 0 ? Math.round(((thisMonth.total - lastMonth.total) / lastMonth.total) * 100) : null;

    const newUsers30 = users.filter((u) => {
      const t = waktuMs(u.dibuatPada);
      return t !== null && nowMs - t <= 30 * HARI_MS;
    }).length;

    const inv = {
      terbit: invitations.filter((i) => i.status === 'terbit').length,
      draf: invitations.filter((i) => i.status === 'draf').length,
      kedaluwarsa: invitations.filter((i) => i.status === 'kedaluwarsa').length,
    };
    const ord = {
      lunas: paid.length,
      menunggu: orders.filter((o) => o.status === 'menunggu').length,
      gagal: orders.filter((o) => o.status === 'gagal').length,
    };
    const totalRevenue = paid.reduce((a, o) => a + o.jumlah, 0);
    const conversion = orders.length > 0 ? Math.round((paid.length / orders.length) * 100) : 0;

    // Penjualan per paket
    const perPlan = plans
      .map((p) => {
        const list = paid.filter((o) => o.planId === p.id);
        return { id: p.id, nama: p.nama, count: list.length, total: list.reduce((a, o) => a + o.jumlah, 0) };
      })
      .sort((a, b) => b.total - a.total || b.count - a.count);
    const maxPlan = Math.max(1, ...perPlan.map((p) => p.total));

    // Pemakaian template
    const usage: Record<string, number> = {};
    invitations.forEach((i) => {
      const tpl = templates.find((t) => t.id === i.templateId || t.slug === i.templateId);
      const key = tpl?.id || i.templateId;
      usage[key] = (usage[key] || 0) + 1;
    });
    const topTemplates = [...templates]
      .sort((a, b) => (usage[b.id] || 0) - (usage[a.id] || 0) || b.populer - a.populer)
      .slice(0, 5);
    const maxUsage = Math.max(1, ...Object.values(usage));
    const kategori = Object.entries(
      templates.reduce<Record<string, number>>((acc, t) => {
        acc[t.kategori] = (acc[t.kategori] || 0) + 1;
        return acc;
      }, {})
    ).sort((a, b) => b[1] - a[1]);

    // Acara mendatang
    const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const upcomingAll = invitations
      .map((i) => ({ inv: i, t: waktuMs(i.tanggalAcara) }))
      .filter((x): x is { inv: Invitation; t: number } => x.t !== null && x.t >= startToday)
      .sort((a, b) => a.t - b.t);
    const upcoming30 = upcomingAll.filter((x) => x.t < startToday + 30 * HARI_MS).length;
    const upcoming = upcomingAll
      .slice(0, 4)
      .map((x) => ({ ...x, hari: Math.round((x.t - startToday) / HARI_MS) }));

    // Aktivitas terbaru gabungan
    const userName = (id: string) => users.find((u) => u.id === id)?.nama || 'Pengguna dihapus';
    const activity = [
      ...users
        .filter((u) => u.peran !== 'admin' && u.dibuatPada)
        .map((u) => ({
          id: `u-${u.id}`,
          t: waktuMs(u.dibuatPada) ?? 0,
          waktu: u.dibuatPada as string,
          icon: <UserPlus className="w-4 h-4" />,
          judul: `${u.nama} mendaftar`,
          sub: u.email,
          tone: 'bg-[#EAF4EE] text-[#1F6B47]',
        })),
      ...orders.map((o) => ({
        id: `o-${o.id}`,
        t: waktuMs(o.waktu) ?? 0,
        waktu: o.waktu,
        icon: <Receipt className="w-4 h-4" />,
        judul: `${userName(o.userId)} memesan paket ${o.planId.toUpperCase()}`,
        sub: `${formatRupiah(o.jumlah)} · ${o.status === 'lunas' ? 'Lunas' : o.status === 'menunggu' ? 'Menunggu' : 'Gagal'}`,
        tone:
          o.status === 'lunas'
            ? 'bg-[#EAF4EE] text-[#1F6B47]'
            : o.status === 'menunggu'
              ? 'bg-[#FBF1DE] text-[#8A5A0B]'
              : 'bg-rose-50 text-rose-700',
      })),
    ]
      .filter((a) => a.t > 0)
      .sort((a, b) => b.t - a.t)
      .slice(0, 6);

    const awaitingConfirm = orders.filter((o) => o.status === 'menunggu' && o.konfirmasiPada).length;
    const suspended = users.filter((u) => u.status === 'ditangguhkan').length;

    return {
      now,
      months,
      maxMonth: Math.max(1, ...months.map((m) => m.total)),
      thisMonth,
      revenueDelta,
      newUsers30,
      inv,
      ord,
      totalRevenue,
      conversion,
      perPlan,
      maxPlan,
      usage,
      topTemplates,
      maxUsage,
      kategori,
      upcoming,
      upcoming30,
      activity,
      awaitingConfirm,
      suspended,
      recentOrders: [...orders].sort((a, b) => (waktuMs(b.waktu) ?? 0) - (waktuMs(a.waktu) ?? 0)).slice(0, 4),
    };
  }, [users, invitations, orders, templates, plans]);

  const actions = [
    {
      label: 'Pembayaran menunggu konfirmasi',
      count: d.awaitingConfirm,
      icon: <Wallet className="w-4 h-4" />,
      go: () => onOpenDirectory('transaksi', 'menunggu'),
    },
    {
      label: 'Transaksi belum dibayar',
      count: d.ord.menunggu - d.awaitingConfirm,
      icon: <Clock className="w-4 h-4" />,
      go: () => onOpenDirectory('transaksi', 'menunggu'),
    },
    { label: 'Tiket bantuan terbuka', count: openTickets, icon: <LifeBuoy className="w-4 h-4" />, go: () => onOpenTab('bantuan') },
    {
      label: 'Akun ditangguhkan',
      count: d.suspended,
      icon: <ShieldOff className="w-4 h-4" />,
      go: () => onOpenDirectory('pengguna', 'ditangguhkan'),
    },
  ];
  const urgent = d.awaitingConfirm + openTickets;

  const kpis = [
    {
      label: 'Pengguna',
      value: users.length.toLocaleString('id-ID'),
      note: `${users.filter((u) => u.status === 'aktif').length} aktif`,
      trend: d.newUsers30 > 0 ? `+${d.newUsers30} dalam 30 hari` : 'Belum ada pendaftar baru',
      up: d.newUsers30 > 0,
      icon: <Users className="w-5 h-5" />,
      tone: 'bg-[#FCEBDD] text-[#8A4B1F]',
      go: () => onOpenDirectory('pengguna'),
    },
    {
      label: 'Undangan',
      value: invitations.length.toLocaleString('id-ID'),
      note: `${d.inv.terbit} terbit · ${d.inv.draf} draf`,
      trend: d.upcoming30 > 0 ? `${d.upcoming30} acara dalam 30 hari` : 'Belum ada acara dekat',
      up: d.upcoming30 > 0,
      icon: <Mail className="w-5 h-5" />,
      tone: 'bg-[#EEF0FB] text-[#3B4A9A]',
      go: () => onOpenDirectory('undangan'),
    },
    {
      label: 'Transaksi Lunas',
      value: d.ord.lunas.toLocaleString('id-ID'),
      note: `dari ${orders.length} pesanan`,
      trend: `Konversi ${d.conversion}%`,
      up: d.conversion >= 50,
      icon: <CreditCard className="w-5 h-5" />,
      tone: 'bg-[#EAF4EE] text-[#1F6B47]',
      go: () => onOpenDirectory('transaksi', 'lunas'),
    },
    {
      label: 'Template Aktif',
      value: templates.filter((t) => t.aktif).length.toLocaleString('id-ID'),
      note: `dari ${templates.length} template`,
      trend: `${d.kategori.length} kategori`,
      up: true,
      icon: <LayoutGrid className="w-5 h-5" />,
      tone: 'bg-[#F6ECF6] text-[#7A3B7A]',
      go: () => onOpenTab('template'),
    },
  ];

  const activePromos = promos.filter((p) => p.aktif);
  const activePlans = plans.filter((p) => p.aktif !== false);
  const hovered = hoverBulan !== null ? d.months[hoverBulan] : null;

  return (
    <div className="space-y-6">
      {/* HERO */}
      <section className="relative overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-[#3B2418] via-[#4A2E1F] to-[#6B4128] text-white p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/[0.06]" aria-hidden="true" />
        <div className="pointer-events-none absolute right-24 -bottom-20 h-48 w-48 rounded-full bg-[#F1C9A5]/10" aria-hidden="true" />
        <div className="relative flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div className="space-y-3 max-w-xl">
            <p className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] tracking-[0.12em] uppercase text-[#F6DCC4]">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              {d.now.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
            <h2 className="font-serif text-[26px] sm:text-[30px] leading-tight">
              {salam(d.now.getHours())}, {adminName}
            </h2>
            <p className="text-[13.5px] text-[#F3E3D3]/90 leading-relaxed">
              {urgent > 0
                ? `Ada ${urgent} hal yang menunggu tindakanmu hari ini. Mulai dari yang paling mendesak di panel "Perlu Tindakan".`
                : 'Semua beres. Tidak ada pembayaran atau tiket bantuan yang menunggu tindakan.'}
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => onOpenDirectory('transaksi', 'menunggu')}
                className="inline-flex items-center gap-1.5 rounded-full bg-white text-[#3B2418] px-4 h-9 text-[12.5px] font-semibold hover:bg-[#FCEBDD] transition-colors cursor-pointer"
              >
                <Receipt className="w-4 h-4" aria-hidden="true" /> Tinjau transaksi
              </button>
              <button
                type="button"
                onClick={() => onOpenTab('template')}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-4 h-9 text-[12.5px] font-semibold hover:bg-white/10 transition-colors cursor-pointer"
              >
                <LayoutGrid className="w-4 h-4" aria-hidden="true" /> Kelola template
              </button>
              <button
                type="button"
                onClick={() => onOpenTab('promo')}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-4 h-9 text-[12.5px] font-semibold hover:bg-white/10 transition-colors cursor-pointer"
              >
                <TicketPercent className="w-4 h-4" aria-hidden="true" /> Kode promo
              </button>
            </div>
          </div>
          <div className="lg:text-right">
            <p className="text-[11px] uppercase tracking-[0.14em] text-[#F6DCC4]">Pendapatan bulan ini</p>
            <p className="font-serif text-[34px] sm:text-[40px] leading-none mt-2 tabular-nums">
              {formatRupiah(d.thisMonth.total)}
            </p>
            <p className="mt-2 text-[12.5px] text-[#F3E3D3]/90 flex lg:justify-end items-center gap-1.5">
              {d.revenueDelta === null ? (
                <>Total keseluruhan {formatRupiah(d.totalRevenue)}</>
              ) : (
                <>
                  {d.revenueDelta >= 0 ? (
                    <ArrowUpRight className="w-4 h-4 text-[#9BE3BC]" aria-hidden="true" />
                  ) : (
                    <ArrowDownRight className="w-4 h-4 text-[#F5A3A3]" aria-hidden="true" />
                  )}
                  {d.revenueDelta >= 0 ? '+' : ''}
                  {d.revenueDelta}% dibanding bulan lalu
                </>
              )}
            </p>
          </div>
        </div>
      </section>

      {/* KPI */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {kpis.map((k) => (
          <button
            key={k.label}
            type="button"
            onClick={k.go}
            className={`${CARD} group text-left p-4 sm:p-5 hover:-translate-y-0.5 hover:shadow-[0_10px_30px_-18px_rgba(59,36,24,0.45)] transition-all cursor-pointer`}
          >
            <div className="flex items-start justify-between gap-2">
              <span className={`inline-flex h-10 w-10 items-center justify-center rounded-2xl ${k.tone}`} aria-hidden="true">
                {k.icon}
              </span>
              <ArrowRight className="w-4 h-4 text-[#C8B6A6] group-hover:text-[#3B2418] transition-colors" aria-hidden="true" />
            </div>
            <p className="mt-4 text-[11px] uppercase tracking-[0.14em] text-[#7A6455]">{k.label}</p>
            <p className="type-stat text-[#2B1A11] mt-1 truncate tabular-nums">{k.value}</p>
            <p className="text-[11.5px] text-[#7A6455] mt-0.5">{k.note}</p>
            <p
              className={`mt-3 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] ${
                k.up ? 'bg-[#EAF4EE] text-[#1F6B47]' : 'bg-[#F5EDE3] text-[#7A6455]'
              }`}
            >
              {k.up && <ArrowUpRight className="w-3 h-3" aria-hidden="true" />}
              {k.trend}
            </p>
          </button>
        ))}
      </div>

      {/* PENDAPATAN + PERLU TINDAKAN */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        <section className={`${CARD} lg:col-span-2 p-5 sm:p-6`}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="type-section text-[#2B1A11]">Pendapatan 6 Bulan Terakhir</h2>
              <p className="text-[12px] text-[#7A6455] mt-0.5">Dari transaksi lunas, per bulan pembayaran</p>
            </div>
            <div className="text-right" aria-live="polite">
              <p className="text-[11px] uppercase tracking-[0.12em] text-[#7A6455]">
                {hovered ? `${hovered.label} ${hovered.y}` : 'Total 6 bulan'}
              </p>
              <p className="text-[18px] font-semibold text-[#2B1A11] tabular-nums">
                {formatRupiah(hovered ? hovered.total : d.months.reduce((a, m) => a + m.total, 0))}
              </p>
              <p className="text-[11px] text-[#7A6455]">
                {hovered ? hovered.count : d.months.reduce((a, m) => a + m.count, 0)} transaksi
              </p>
            </div>
          </div>

          <div className="relative mt-6 h-48" onMouseLeave={() => setHoverBulan(null)}>
            {/* garis bantu */}
            {[0, 0.5, 1].map((f) => (
              <div
                key={f}
                className="absolute inset-x-0 border-t border-dashed border-[#EBE0D3]"
                style={{ bottom: `${f * 100}%` }}
                aria-hidden="true"
              />
            ))}
            <div className="absolute inset-0 flex items-end gap-3 sm:gap-5">
              {d.months.map((m, i) => {
                const h = m.total > 0 ? Math.max(4, (m.total / d.maxMonth) * 100) : 0;
                const active = hoverBulan === i;
                const isNow = i === d.months.length - 1;
                return (
                  <button
                    key={`${m.y}-${m.m}`}
                    type="button"
                    onMouseEnter={() => setHoverBulan(i)}
                    onFocus={() => setHoverBulan(i)}
                    onBlur={() => setHoverBulan(null)}
                    aria-label={`${m.label} ${m.y}: ${formatRupiah(m.total)}, ${m.count} transaksi`}
                    className="relative flex-1 h-full flex items-end justify-center rounded-t-lg cursor-default focus-visible:outline-2 focus-visible:outline-[#3B2418]"
                  >
                    <span
                      className={`absolute inset-x-0 bottom-0 top-0 rounded-t-lg transition-colors ${
                        active ? 'bg-[#FCEBDD]/70' : ''
                      }`}
                      aria-hidden="true"
                    />
                    <span
                      className={`relative w-full max-w-[44px] rounded-t-[4px] transition-all ${
                        isNow ? 'bg-[#3B2418]' : active ? 'bg-[#6B4128]' : 'bg-[#A77B5A]'
                      }`}
                      style={{ height: `${h}%` }}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>
          </div>
          <div className="mt-2 flex gap-3 sm:gap-5">
            {d.months.map((m, i) => (
              <span
                key={`${m.y}-${m.m}`}
                className={`flex-1 text-center text-[11.5px] ${
                  i === d.months.length - 1 ? 'text-[#2B1A11] font-semibold' : 'text-[#7A6455]'
                }`}
              >
                {m.label}
              </span>
            ))}
          </div>
        </section>

        <section className={`${CARD} p-5 sm:p-6`}>
          <div className="flex items-center justify-between gap-3 mb-3">
            <h2 className="type-section text-[#2B1A11]">Perlu Tindakan</h2>
            {urgent > 0 ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FBF1DE] px-2 py-0.5 text-[11px] text-[#8A5A0B]">
                <AlertTriangle className="w-3 h-3" aria-hidden="true" /> {urgent} mendesak
              </span>
            ) : (
              <span className="rounded-full bg-[#EAF4EE] px-2 py-0.5 text-[11px] text-[#1F6B47]">Semua beres</span>
            )}
          </div>
          <ul className="space-y-1.5">
            {actions.map((a) => {
              const hot = a.count > 0;
              return (
                <li key={a.label}>
                  <button
                    type="button"
                    onClick={a.go}
                    className={`w-full flex items-center gap-3 rounded-2xl px-3 py-2.5 text-left text-[13px] transition-colors cursor-pointer ${
                      hot ? 'bg-[#FFF7EE] hover:bg-[#FCEBDD]' : 'hover:bg-[#FCF6EE]'
                    }`}
                  >
                    <span
                      className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                        hot ? 'bg-[#3B2418] text-white' : 'bg-[#F5EDE3] text-[#A8968A]'
                      }`}
                      aria-hidden="true"
                    >
                      {a.icon}
                    </span>
                    <span className={`flex-1 ${hot ? 'text-[#2B1A11]' : 'text-[#7A6455]'}`}>{a.label}</span>
                    <span
                      className={`min-w-6 rounded-full px-2 text-center tabular-nums text-[12px] ${
                        hot ? 'bg-[#D9773A] text-white font-semibold' : 'text-[#A8968A]'
                      }`}
                    >
                      {a.count}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      {/* STATUS & PAKET */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        <section className={`${CARD} p-5 sm:p-6`}>
          <div className="flex items-center justify-between gap-3 mb-4">
            <h2 className="type-section text-[#2B1A11]">Status Undangan</h2>
            <button type="button" onClick={() => onOpenDirectory('undangan')} className={LINK}>
              Lihat <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
          <StackedBar
            ariaLabel="Status undangan"
            parts={[
              { label: 'Terbit', value: d.inv.terbit, color: STATUS_COLOR.baik },
              { label: 'Draf', value: d.inv.draf, color: STATUS_COLOR.tunggu },
              { label: 'Kedaluwarsa', value: d.inv.kedaluwarsa, color: STATUS_COLOR.buruk },
            ]}
          />
        </section>

        <section className={`${CARD} p-5 sm:p-6`}>
          <div className="flex items-center justify-between gap-3 mb-4">
            <h2 className="type-section text-[#2B1A11]">Status Transaksi</h2>
            <button type="button" onClick={() => onOpenDirectory('transaksi')} className={LINK}>
              Lihat <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
          <StackedBar
            ariaLabel="Status transaksi"
            parts={[
              { label: 'Lunas', value: d.ord.lunas, color: STATUS_COLOR.baik },
              { label: 'Menunggu', value: d.ord.menunggu, color: STATUS_COLOR.tunggu },
              { label: 'Gagal', value: d.ord.gagal, color: STATUS_COLOR.buruk },
            ]}
          />
        </section>

        <section className={`${CARD} p-5 sm:p-6`}>
          <div className="flex items-center justify-between gap-3 mb-4">
            <h2 className="type-section text-[#2B1A11]">Penjualan per Paket</h2>
            <button type="button" onClick={() => onOpenTab('paket')} className={LINK}>
              Kelola <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
          {d.perPlan.length === 0 ? (
            <p className="text-xs text-[#7A6455]">Belum ada paket.</p>
          ) : (
            <ul className="space-y-3.5">
              {d.perPlan.map((p) => (
                <li key={p.id} className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-3 text-[12.5px]">
                    <span className="text-[#2B1A11] truncate">{p.nama}</span>
                    <span className="text-[#7A6455] tabular-nums shrink-0">
                      {p.count}× · <span className="text-[#2B1A11]">{formatRupiah(p.total)}</span>
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#F5EDE3] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#3B2418]"
                      style={{ width: `${p.total > 0 ? Math.max(4, (p.total / d.maxPlan) * 100) : 0}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* TEMPLATE + ACARA MENDATANG */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        <section className={`${CARD} lg:col-span-2 p-5 sm:p-6`}>
          <div className="flex items-center justify-between gap-3 mb-4">
            <h2 className="type-section text-[#2B1A11]">Template Teratas</h2>
            <button type="button" onClick={() => onOpenTab('template')} className={LINK}>
              Lihat semua <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
          <ol className="space-y-3">
            {d.topTemplates.map((tpl, idx) => {
              const count = d.usage[tpl.id] || 0;
              return (
                <li key={tpl.id} className="flex items-center gap-4">
                  <span
                    className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold tabular-nums ${
                      idx === 0 ? 'bg-[#3B2418] text-white' : 'bg-[#F5EDE3] text-[#7A6455]'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="text-[13px] text-[#2B1A11] truncate">
                        {tpl.nama}
                        <span className="ml-2 text-[11px] text-[#A8968A]">{tpl.kategori}</span>
                        {!tpl.aktif && (
                          <span className="ml-2 rounded-full bg-[#F5EDE3] px-1.5 text-[10px] text-[#7A6455]">nonaktif</span>
                        )}
                      </p>
                      <p className="text-[11.5px] text-[#7A6455] tabular-nums shrink-0">{count} undangan</p>
                    </div>
                    <div className="h-1.5 bg-[#F5EDE3] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#3B2418] rounded-full"
                        style={{ width: `${count > 0 ? Math.max(4, (count / d.maxUsage) * 100) : 0}%` }}
                      />
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
          {d.kategori.length > 0 && (
            <div className="mt-5 pt-4 border-t border-[#EBE0D3]/70">
              <p className="text-[11px] uppercase tracking-[0.12em] text-[#7A6455] mb-2">Katalog per kategori</p>
              <div className="flex flex-wrap gap-2">
                {d.kategori.map(([k, n]) => (
                  <span key={k} className="rounded-full border border-[#EBE0D3] bg-[#FFFDF9] px-3 py-1 text-[12px] text-[#2B1A11]">
                    {k} <span className="text-[#A8968A] tabular-nums">{n}</span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </section>

        <section className={`${CARD} p-5 sm:p-6 h-full`}>
          <div className="flex items-center gap-2 mb-4">
            <CalendarHeart className="w-4.5 h-4.5 text-[#B3543A]" aria-hidden="true" />
            <h2 className="type-section text-[#2B1A11]">Acara Mendatang</h2>
          </div>
          {d.upcoming.length === 0 ? (
            <p className="text-xs text-[#7A6455]">Belum ada acara yang akan datang.</p>
          ) : (
            <ul className="space-y-3">
              {d.upcoming.map(({ inv, hari }) => (
                <li key={inv.id} className="flex items-center gap-3">
                  <span
                    className={`inline-flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-2xl leading-none ${
                      hari <= 7 ? 'bg-[#3B2418] text-white' : 'bg-[#FCEBDD] text-[#3B2418]'
                    }`}
                  >
                    <span className="text-[10px] opacity-80">H-</span>
                    <span className="text-[14px] font-semibold tabular-nums">{hari}</span>
                  </span>
                  <div className="min-w-0">
                    <p className="text-[13px] text-[#2B1A11] truncate">{namaPasangan(inv)}</p>
                    <p className="text-[11.5px] text-[#7A6455]">
                      {formatTanggalSingkat(inv.tanggalAcara)} ·{' '}
                      {inv.status === 'terbit' ? 'Terbit' : inv.status === 'draf' ? 'Draf' : 'Kedaluwarsa'}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* AKTIVITAS + TRANSAKSI TERBARU + KATALOG */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        <section className={`${CARD} lg:col-span-2 p-5 sm:p-6 h-full`}>
          <h2 className="type-section text-[#2B1A11] mb-4">Aktivitas Terbaru</h2>
          {d.activity.length === 0 ? (
            <p className="text-xs text-[#7A6455]">Belum ada aktivitas.</p>
          ) : (
            <ol className="relative space-y-4 before:absolute before:left-4 before:top-2 before:bottom-2 before:w-px before:bg-[#EBE0D3]">
              {d.activity.map((a) => (
                <li key={a.id} className="relative flex items-start gap-3">
                  <span
                    className={`relative z-[1] inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full ring-4 ring-white ${a.tone}`}
                    aria-hidden="true"
                  >
                    {a.icon}
                  </span>
                  <div className="min-w-0 flex-1 pt-0.5">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="text-[13px] text-[#2B1A11] truncate">{a.judul}</p>
                      <time className="text-[11px] text-[#A8968A] shrink-0" dateTime={a.waktu}>
                        {formatWaktuRelatif(a.waktu)}
                      </time>
                    </div>
                    <p className="text-[11.5px] text-[#7A6455] truncate">{a.sub}</p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>

        <div className="flex flex-col gap-6">
          <section className={`${CARD} p-5 sm:p-6`}>
            <div className="flex items-center justify-between gap-3 mb-3">
              <h2 className="type-section text-[#2B1A11]">Transaksi Terbaru</h2>
              <button type="button" onClick={() => onOpenDirectory('transaksi')} className={LINK}>
                Semua <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
            {d.recentOrders.length === 0 ? (
              <p className="text-xs text-[#7A6455]">Belum ada transaksi.</p>
            ) : (
              <ul className="divide-y divide-[#EBE0D3]/60">
                {d.recentOrders.map((o) => (
                  <li key={o.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[13px] text-[#2B1A11] truncate">
                        {users.find((u) => u.id === o.userId)?.nama || 'Pengguna dihapus'}
                      </p>
                      <p className="text-[11px] text-[#A8968A] truncate">
                        <span className="uppercase tracking-[0.08em]">{o.planId}</span> · {invitationLabel(o)}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-[13px] text-[#2B1A11] tabular-nums">{formatRupiah(o.jumlah)}</p>
                      <p
                        className={`inline-flex items-center gap-1 text-[11px] ${
                          o.status === 'lunas' ? 'text-[#1F6B47]' : o.status === 'menunggu' ? 'text-[#8A5A0B]' : 'text-rose-700'
                        }`}
                      >
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{
                            background:
                              o.status === 'lunas'
                                ? STATUS_COLOR.baik
                                : o.status === 'menunggu'
                                  ? STATUS_COLOR.tunggu
                                  : STATUS_COLOR.buruk,
                          }}
                          aria-hidden="true"
                        />
                        {o.status === 'lunas' ? 'Lunas' : o.status === 'menunggu' ? 'Menunggu' : 'Gagal'}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className={`${CARD} p-5 sm:p-6 flex-1`}>
            <h2 className="type-section text-[#2B1A11] mb-3">Katalog Penjualan</h2>
            <dl className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onOpenTab('paket')}
                className="rounded-2xl bg-[#FFFDF9] border border-[#EBE0D3]/80 p-3 text-left hover:bg-[#FCF6EE] cursor-pointer"
              >
                <dt className="text-[11px] text-[#7A6455]">Paket aktif</dt>
                <dd className="text-[18px] font-semibold text-[#2B1A11] tabular-nums">
                  {activePlans.length}
                  <span className="text-[12px] font-normal text-[#A8968A]">/{plans.length}</span>
                </dd>
              </button>
              <button
                type="button"
                onClick={() => onOpenTab('promo')}
                className="rounded-2xl bg-[#FFFDF9] border border-[#EBE0D3]/80 p-3 text-left hover:bg-[#FCF6EE] cursor-pointer"
              >
                <dt className="text-[11px] text-[#7A6455]">Promo aktif</dt>
                <dd className="text-[18px] font-semibold text-[#2B1A11] tabular-nums">
                  {activePromos.length}
                  <span className="text-[12px] font-normal text-[#A8968A]">/{promos.length}</span>
                </dd>
              </button>
            </dl>
            {activePromos.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {activePromos.slice(0, 4).map((p) => (
                  <span
                    key={p.kode}
                    className="inline-flex items-center gap-1 rounded-full border border-dashed border-[#C9A88A] px-2.5 py-1 text-[11.5px] text-[#3B2418]"
                  >
                    <TicketPercent className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="font-semibold tracking-wide">{p.kode}</span>
                    <span className="text-[#7A6455]">−{p.diskonPersen}%</span>
                  </span>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
