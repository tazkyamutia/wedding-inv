import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  FileEdit,
  Printer,
  QrCode,
  Smartphone,
  Sparkles,
  Tag,
} from 'lucide-react';
import { Invitation, Order, Plan, PlanTier, User } from '../types';
import { MOCK_PROMO_CODES, PromoCodeItem } from '../data/marketingContent';
import { mockPlans } from '../data/plans';
import { dataLayer } from '../lib/dataLayer';
import { salinTeks } from '../lib/clipboard';
import { formatRupiah, formatTanggalLengkap } from '../lib/date';
import { generateQrMatrix } from '../lib/qrCode';
import { Badge, Button, Input, Skeleton, useToast } from '../components/ui';

type PaymentMethodCategory = 'qris' | 'va' | 'ewallet';

interface PaymentOption {
  id: string;
  label: string;
  kategori: PaymentMethodCategory;
  instruksi: string;
  kodeBayar: string;
}

const PAYMENT_OPTIONS: PaymentOption[] = [
  {
    id: 'QRIS',
    label: 'QRIS (Semua E-Wallet & Mobile Banking)',
    kategori: 'qris',
    instruksi: 'Pindai kode QRIS di bawah ini menggunakan aplikasi BCA Mobile, Livin, GoPay, OVO, atau DANA.',
    kodeBayar: '00020101021226680016ID.CO.UNDANGIN.WWW0118936009143210984520458125303360',
  },
  {
    id: 'BCA Virtual Account',
    label: 'BCA Virtual Account',
    kategori: 'va',
    instruksi: 'Pilih menu m-Transfer > BCA Virtual Account dan masukkan nomor VA di bawah ini.',
    kodeBayar: '88019 0812 3456 789',
  },
  {
    id: 'Mandiri Virtual Account',
    label: 'Mandiri Virtual Account (Livin)',
    kategori: 'va',
    instruksi: 'Pilih menu Bayar > Multipayment di aplikasi Livin by Mandiri.',
    kodeBayar: '89022 0812 9988 776',
  },
  {
    id: 'BNI Virtual Account',
    label: 'BNI Virtual Account',
    kategori: 'va',
    instruksi: 'Masukkan nomor Virtual Account BNI pada menu Transfer Virtual Account Billing.',
    kodeBayar: '82770 0812 5544 332',
  },
  {
    id: 'GoPay',
    label: 'GoPay Instan',
    kategori: 'ewallet',
    instruksi: 'Klik tombol simulasi pembayaran untuk menyelesaikan otorisasi GoPay.',
    kodeBayar: 'GOPAY-UNDANGIN-2026',
  },
  {
    id: 'OVO / ShopeePay',
    label: 'OVO / ShopeePay',
    kategori: 'ewallet',
    instruksi: 'Notifikasi pembayaran simulasi telah dikirimkan ke aplikasi dompet digital Anda.',
    kodeBayar: 'OVO-UNDANGIN-2026',
  },
];

export const CheckoutPage: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [order, setOrder] = useState<Order | null>(null);
  const [invitation, setInvitation] = useState<Invitation | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [plans, setPlans] = useState<Plan[]>(mockPlans);

  const [selectedMethod, setSelectedMethod] = useState<string>('QRIS');
  const [promoCodeInput, setPromoCodeInput] = useState<string>('');
  const [appliedPromo, setAppliedPromo] = useState<PromoCodeItem | null>(null);
  const [simulatingPay, setSimulatingPay] = useState<boolean>(false);

  // 24-hour countdown timer (in seconds)
  const [secondsRemaining, setSecondsRemaining] = useState<number>(23 * 3600 + 54 * 60 + 18);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    const targetOrderId = orderId || 'ord-2604';

    Promise.all([
      dataLayer.getOrder(targetOrderId),
      dataLayer.getPlans(),
      dataLayer.getCurrentUser(),
      dataLayer.listInvitations(),
    ]).then(([ord, planList, currentUser, invList]) => {
      if (!mounted) return;
      const fallbackOrder: Order = ord || {
        id: targetOrderId,
        userId: currentUser.id,
        invitationId: invList[0]?.id || 'inv-laras-bima',
        planId: 'premium',
        jumlah: 179000,
        status: 'menunggu',
        metode: 'QRIS',
        waktu: new Date().toISOString(),
      };

      const relatedInv =
        invList.find((i) => i.id === fallbackOrder.invitationId) || invList[0] || null;

      setOrder(fallbackOrder);
      setPlans(planList);
      setUser(currentUser);
      setInvitation(relatedInv);
      setSelectedMethod(fallbackOrder.metode || 'QRIS');
      setLoading(false);
    });

    return () => {
      mounted = false;
    };
  }, [orderId]);

  // Countdown tick when waiting for payment
  useEffect(() => {
    if (!order || order.status === 'lunas') return;
    const interval = window.setInterval(() => {
      setSecondsRemaining((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [order]);

  const formatCountdown = (totalSec: number) => {
    const hrs = String(Math.floor(totalSec / 3600)).padStart(2, '0');
    const mins = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
    const secs = String(totalSec % 60).padStart(2, '0');
    return `${hrs}:${mins}:${secs}`;
  };

  const selectedPlan = useMemo(() => {
    return plans.find((p) => p.id === (order?.planId || 'premium')) || plans[1];
  }, [plans, order]);

  const activePaymentOption = useMemo(() => {
    return (
      PAYMENT_OPTIONS.find((opt) => opt.id === selectedMethod) || PAYMENT_OPTIONS[0]
    );
  }, [selectedMethod]);

  const qrMatrix = useMemo(
    () => generateQrMatrix(activePaymentOption.kodeBayar, 25),
    [activePaymentOption.kodeBayar]
  );

  const discountAmount = useMemo(() => {
    if (!appliedPromo) return 0;
    return Math.round((selectedPlan.harga * appliedPromo.diskonPersen) / 100);
  }, [appliedPromo, selectedPlan]);

  const finalAmount = Math.max(0, selectedPlan.harga - discountAmount);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = promoCodeInput.trim().toUpperCase();
    const found = MOCK_PROMO_CODES[clean];
    if (!found) {
      showToast({
        judul: 'Kode promo tidak ditemukan',
        deskripsi: 'Gunakan kode contoh: HEMAT10',
        tipe: 'error',
      });
      return;
    }
    setAppliedPromo(found);
    showToast({
      judul: `Promo ${found.kode} diterapkan!`,
      deskripsi: found.deskripsi,
      tipe: 'success',
    });
  };

  const handleChangePlanTier = async (tier: PlanTier) => {
    if (!order || order.status === 'lunas') return;
    const planObj = plans.find((p) => p.id === tier);
    if (!planObj) return;
    const updated = await dataLayer.updateOrder(order.id, {
      planId: tier,
      jumlah: planObj.harga,
    });
    if (updated) {
      setOrder(updated);
    }
  };

  const handleChangeMethod = async (methodId: string) => {
    setSelectedMethod(methodId);
    if (order && order.status !== 'lunas') {
      const updated = await dataLayer.updateOrder(order.id, { metode: methodId });
      if (updated) setOrder(updated);
    }
  };

  const handleSimulatePaymentSuccess = async () => {
    if (!order) return;
    setSimulatingPay(true);
    await dataLayer.updateOrder(order.id, {
      metode: selectedMethod,
      jumlah: finalAmount,
    });
    const paidOrder = await dataLayer.markOrderPaid(order.id);
    if (paidOrder) {
      setOrder(paidOrder);
    }
    if (invitation && invitation.status !== 'terbit') {
      const pubInv: Invitation = { ...invitation, status: 'terbit' };
      await dataLayer.saveInvitation(pubInv);
      setInvitation(pubInv);
    }
    setSimulatingPay(false);
    showToast({
      judul: 'Pembayaran Berhasil Dikonfirmasi!',
      deskripsi: `Paket ${selectedPlan.nama} telah aktif dan invoice siap dicetak.`,
      tipe: 'success',
    });
  };

  if (loading || !order) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <Skeleton className="h-14 w-64" />
        <Skeleton className="h-[480px] w-full" />
      </div>
    );
  }

  const coupleNames = invitation
    ? `${invitation.config.mempelai.wanita.namaPanggilan} & ${invitation.config.mempelai.pria.namaPanggilan}`
    : 'Laras & Bima';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Top Back Bar (Hidden when printing) */}
      <div className="print:hidden flex items-center justify-between gap-4">
        <Link
          to="/app"
          className="text-xs sm:text-sm font-semibold text-ink-muted hover:text-ink inline-flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Dasbor Pasangan</span>
        </Link>
        <Badge tone={order.status === 'lunas' ? 'sage' : 'gold'}>
          Pesanan #{order.id.toUpperCase()} •{' '}
          {order.status === 'lunas' ? 'LUNAS' : 'MENUNGGU PEMBAYARAN'}
        </Badge>
      </div>

      {/* ==================================================================== */}
      {/* STATE 1: MENUNGGU PEMBAYARAN (CHECKOUT & SIMULASI)                   */}
      {/* ==================================================================== */}
      {order.status !== 'lunas' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column (7 cols): Metode Pembayaran & Layar Menunggu */}
          <div className="lg:col-span-7 space-y-6">
            {/* Countdown Banner */}
            <div className="rounded-3xl bg-surface border border-border-warm p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[var(--shadow-soft)]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-warning/15 text-warning flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm font-semibold text-ink">
                    Menunggu Pembayaran Anda
                  </p>
                  <p className="text-xs text-ink-muted">
                    Selesaikan sebelum batas waktu berakhir agar pesanan otomatis aktif.
                  </p>
                </div>
              </div>
              <div className="px-3.5 py-2 rounded-2xl bg-ivory border border-border-warm text-center shrink-0">
                <span className="block text-[10px] uppercase tracking-wider text-ink-muted">
                  Sisa Waktu
                </span>
                <span className="font-mono text-base font-bold text-rose-clay tabular-nums">
                  {formatCountdown(secondsRemaining)}
                </span>
              </div>
            </div>

            {/* Pilih Metode Pembayaran */}
            <div className="rounded-3xl bg-surface border border-border-warm p-6 space-y-5 shadow-[var(--shadow-soft)]">
              <div>
                <h1 className="font-['Cormorant_Garamond'] text-2xl sm:text-3xl font-semibold text-[#300715] tracking-tight leading-snug">
                  Pilih Metode Pembayaran (Simulasi)
                </h1>
                <p className="text-xs sm:text-[13px] text-[#784453] mt-0.5 leading-relaxed">
                  Mendukung QRIS instan, Virtual Account Bank, dan Dompet Digital.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {PAYMENT_OPTIONS.map((opt) => {
                  const isSelected = selectedMethod === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleChangeMethod(opt.id)}
                      className={`text-left p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-2 cursor-pointer ${
                        isSelected
                          ? 'bg-rose-clay/10 border-rose-clay ring-1 ring-rose-clay/30'
                          : 'bg-ivory border-border-warm hover:border-rose-clay/50'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {opt.kategori === 'qris' ? (
                          <QrCode className="w-4 h-4 text-rose-clay shrink-0" />
                        ) : opt.kategori === 'va' ? (
                          <Building2 className="w-4 h-4 text-sage shrink-0" />
                        ) : (
                          <Smartphone className="w-4 h-4 text-ink shrink-0" />
                        )}
                        <span className="text-xs font-semibold text-ink truncate">
                          {opt.label}
                        </span>
                      </div>
                      {isSelected && <Check className="w-4 h-4 text-rose-clay shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {/* Payment Instructions Box */}
              <div className="rounded-2xl bg-ivory border border-border-warm p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    Instruksi {activePaymentOption.label}
                  </span>
                  <Badge tone="rose">Simulasi Pembayaran</Badge>
                </div>

                <p className="text-xs sm:text-sm text-ink leading-relaxed">
                  {activePaymentOption.instruksi}
                </p>

                {activePaymentOption.kategori === 'qris' ? (
                  <div className="flex flex-col items-center justify-center py-2 space-y-2">
                    <div className="p-3 bg-white rounded-2xl border border-border-warm shadow-2xs">
                      <svg
                        viewBox={`0 0 ${qrMatrix.length} ${qrMatrix.length}`}
                        className="w-40 h-40"
                        shapeRendering="crispEdges"
                        role="img"
                        aria-label="Kode QRIS Simulasi"
                      >
                        <rect width={qrMatrix.length} height={qrMatrix.length} fill="#FFFFFF" />
                        {qrMatrix.map((row, rIdx) =>
                          row.map((cell, cIdx) =>
                            cell ? (
                              <rect
                                key={`${rIdx}-${cIdx}`}
                                x={cIdx}
                                y={rIdx}
                                width={1}
                                height={1}
                                fill="#2B2320"
                              />
                            ) : null
                          )
                        )}
                      </svg>
                    </div>
                    <span className="text-[11px] font-mono text-ink-muted">
                      NMID: ID102026UNDANGIN88
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-surface border border-border-warm">
                    <div>
                      <span className="text-[11px] text-ink-muted block">
                        Nomor / Kode Pembayaran
                      </span>
                      <span className="font-mono text-sm sm:text-base font-bold text-ink tabular-nums">
                        {activePaymentOption.kodeBayar}
                      </span>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      leftIcon={<Copy className="w-3.5 h-3.5" />}
                      onClick={async () => {
                        await salinTeks(activePaymentOption.kodeBayar);
                        showToast({
                          judul: 'Kode pembayaran disalin',
                          deskripsi: activePaymentOption.kodeBayar,
                          tipe: 'success',
                        });
                      }}
                    >
                      Salin
                    </Button>
                  </div>
                )}

                <div className="pt-2">
                  <Button
                    type="button"
                    fullWidth
                    size="lg"
                    loading={simulatingPay}
                    leftIcon={<Sparkles className="w-4 h-4" />}
                    onClick={handleSimulatePaymentSuccess}
                  >
                    Simulasikan Pembayaran Berhasil ({formatRupiah(finalAmount)})
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column (5 cols): Ringkasan Paket & Kode Promo */}
          <div className="lg:col-span-5 rounded-3xl bg-surface border border-border-warm p-6 space-y-5 shadow-[var(--shadow-soft)]">
            <div>
              <h2 className="font-['Cormorant_Garamond'] text-lg sm:text-xl font-semibold text-[#300715] tracking-tight">
                Ringkasan Paket Undangan
              </h2>
              <p className="text-xs sm:text-[13px] text-[#784453] mt-0.5">
                Undangan: <strong>{coupleNames}</strong>
              </p>
            </div>

            {/* Switch Plan Tier */}
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-ink">Pilihan Paket</label>
              <div className="grid grid-cols-3 gap-2">
                {(['basic', 'premium', 'eksklusif'] as PlanTier[]).map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => handleChangePlanTier(tier)}
                    className={`py-2 px-2.5 rounded-xl text-xs font-semibold uppercase border transition-colors cursor-pointer ${
                      order.planId === tier
                        ? 'bg-ink text-ivory border-ink'
                        : 'bg-ivory border-border-warm text-ink-muted hover:text-ink'
                    }`}
                  >
                    {tier}
                  </button>
                ))}
              </div>
            </div>

            {/* Plan Features Highlights */}
            <div className="rounded-2xl bg-ivory border border-border-warm p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-ink">
                  Paket {selectedPlan.nama}
                </span>
                <span className="text-xs text-ink-muted">
                  Masa aktif {selectedPlan.batas.masaAktif}
                </span>
              </div>
              <ul className="space-y-1.5 text-xs text-ink-muted pt-1">
                {selectedPlan.fitur
                  .filter((f) => f.termasuk)
                  .slice(0, 5)
                  .map((f) => (
                    <li key={f.nama} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-sage shrink-0 mt-0.5" />
                      <span>{f.nama}</span>
                    </li>
                  ))}
              </ul>
            </div>

            {/* Promo Code Form */}
            <form onSubmit={handleApplyPromo} className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-ink inline-flex items-center gap-1">
                  <Tag className="w-3.5 h-3.5 text-rose-clay" />
                  Kode Promo
                </span>
                <button
                  type="button"
                  onClick={() => setPromoCodeInput('HEMAT10')}
                  className="text-rose-clay hover:underline font-medium cursor-pointer"
                >
                  Pakai contoh: HEMAT10
                </button>
              </div>
              <div className="flex items-center gap-2">
                <Input
                  value={promoCodeInput}
                  onChange={(e) => setPromoCodeInput(e.target.value)}
                  placeholder="Ketik HEMAT10"
                />
                <Button type="submit" variant="outline" size="md">
                  Pakai
                </Button>
              </div>
            </form>

            {/* Price Calculation Breakdown */}
            <div className="pt-4 border-t border-border-warm space-y-2 text-xs sm:text-sm">
              <div className="flex items-center justify-between text-ink-muted">
                <span>Harga Paket {selectedPlan.nama}</span>
                <span className="font-mono tabular-nums">
                  {formatRupiah(selectedPlan.harga)}
                </span>
              </div>
              {discountAmount > 0 && (
                <div className="flex items-center justify-between text-sage font-medium">
                  <span>Diskon Promo ({appliedPromo?.kode})</span>
                  <span className="font-mono tabular-nums">
                    -{formatRupiah(discountAmount)}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between text-base font-bold text-ink pt-2 border-t border-border-warm">
                <span>Total Tagihan</span>
                <span className="font-mono tabular-nums text-rose-clay">
                  {formatRupiah(finalAmount)}
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* ==================================================================== */
        /* STATE 2: LUNAS — INVOICE SEDERHANA SIAP CETAK (CSS @media print)     */
        /* ==================================================================== */
        <div className="space-y-6">
          {/* Action Banner (Hidden in Print) */}
          <div className="print:hidden rounded-3xl bg-sage/10 border border-sage/30 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-sage text-white flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-ink">
                  Pembayaran Lunas &amp; Paket {selectedPlan.nama} Telah Aktif!
                </p>
                <p className="text-xs text-ink-muted">
                  Anda dapat mencetak bukti pembayaran di bawah ini atau langsung kembali ke Editor.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Button
                type="button"
                variant="outline"
                size="sm"
                leftIcon={<Printer className="w-4 h-4" />}
                onClick={() => window.print()}
              >
                Cetak Invoice (Print / PDF)
              </Button>
              {invitation && (
                <Button
                  type="button"
                  size="sm"
                  leftIcon={<FileEdit className="w-4 h-4" />}
                  onClick={() => navigate(`/app/undangan/${invitation.id}/editor`)}
                >
                  Buka Editor Undangan
                </Button>
              )}
            </div>
          </div>

          {/* Printable Invoice Card */}
          <div className="rounded-3xl bg-surface border border-border-warm p-8 sm:p-10 space-y-8 shadow-[var(--shadow-soft)] print:shadow-none print:border print:border-black/20 print:p-6">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-border-warm">
              <div>
                <p className="font-['Cormorant_Garamond'] text-2xl font-bold text-[#850F37] tracking-tight">Undangin</p>
                <p className="text-xs text-[#784453] mt-0.5">
                  Platform Undangan Pernikahan Digital Indonesia
                </p>
              </div>

              <div className="sm:text-right space-y-1">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sage/15 text-sage text-xs font-bold uppercase tracking-wider">
                  LUNAS / PAID
                </div>
                <p className="text-xs font-mono text-ink-muted">
                  No. Invoice: INV/2026/{order.id.toUpperCase()}
                </p>
                <p className="text-xs text-ink-muted">
                  Tanggal: {formatTanggalLengkap(order.waktu.slice(0, 10), 'id')}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs sm:text-sm">
              <div className="space-y-1">
                <span className="text-xs uppercase tracking-wider text-ink-muted font-semibold">
                  Diterbitkan Untuk:
                </span>
                <p className="font-semibold text-ink">{user?.nama || coupleNames}</p>
                <p className="text-ink-muted">{user?.email || 'laras.bima@contoh.id'}</p>
              </div>

              <div className="sm:text-right space-y-1">
                <span className="text-xs uppercase tracking-wider text-ink-muted font-semibold">
                  Metode Pembayaran:
                </span>
                <p className="font-semibold text-ink">{order.metode}</p>
                <p className="text-ink-muted">
                  Undangan: <strong>{coupleNames}</strong> (<code>/u/{invitation?.slug || 'laras-bima'}</code>)
                </p>
              </div>
            </div>

            {/* Invoice Item Table */}
            <div className="rounded-2xl border border-border-warm overflow-hidden">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead className="bg-ivory border-b border-border-warm text-ink-muted">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Deskripsi Layanan</th>
                    <th className="py-3 px-4 font-semibold">Masa Aktif</th>
                    <th className="py-3 px-4 font-semibold text-right">Jumlah</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-warm">
                  <tr>
                    <td className="py-4 px-4">
                      <p className="font-semibold text-ink">
                        Paket Undangan Digital {selectedPlan.nama}
                      </p>
                      <p className="text-xs text-ink-muted mt-0.5">
                        Kuota hingga {selectedPlan.batas.tamu} tamu, {selectedPlan.batas.foto} foto galeri, &amp; akses penuh fitur paket.
                      </p>
                    </td>
                    <td className="py-4 px-4 text-ink-muted">{selectedPlan.batas.masaAktif}</td>
                    <td className="py-4 px-4 text-right font-mono tabular-nums font-semibold text-ink">
                      {formatRupiah(order.jumlah)}
                    </td>
                  </tr>
                </tbody>
                <tfoot className="bg-ivory border-t border-border-warm">
                  <tr>
                    <td colSpan={2} className="py-3.5 px-4 text-right font-bold text-ink">
                      Total Dibayar
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums font-bold text-base text-sage">
                      {formatRupiah(order.jumlah)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <div className="pt-4 border-t border-border-warm flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-ink-muted">
              <p>Terima kasih telah mempercayakan momen bahagia Anda bersama Undangin.</p>
              <p className="font-mono">Bukti pembayaran sah (Simulasi Frontend)</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
