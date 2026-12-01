import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Check, CheckCircle2, Clock, CreditCard, ExternalLink, FileEdit, Printer, RefreshCw, Sparkles, Tag } from 'lucide-react';
import { GatewayMethod, Invitation, Order, Plan, PlanTier, User } from '../types';
import { dataLayer, PaymentConfig } from '../lib/dataLayer';
import { PLAN_TIER_RANK, planTierOf } from '../data/plans';
import { formatRupiah, formatTanggalLengkap } from '../lib/date';
import { Badge, Button, Input, Skeleton, useToast } from '../components/ui';

export const CheckoutPage: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [order, setOrder] = useState<Order | null>(null);
  const [invitation, setInvitation] = useState<Invitation | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [payment, setPayment] = useState<PaymentConfig>({ paymentMode: 'manual', rekening: [] });
  /** Paket minimal yang dibutuhkan template undangan; paket di bawahnya tidak bisa dipilih. */
  const [minTier, setMinTier] = useState<PlanTier>('basic');

  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [busy, setBusy] = useState(false);

  // Pembayaran online (Kroomoney)
  const [searchParams] = useSearchParams();
  const kembaliDariGateway = searchParams.get('kembali') === '1';
  const [gwMethods, setGwMethods] = useState<GatewayMethod[]>([]);
  const [gwSandbox, setGwSandbox] = useState(false);
  const [gwLoading, setGwLoading] = useState(false);
  const [gwError, setGwError] = useState<string | null>(null);
  const [gwMetode, setGwMetode] = useState<string>('');
  const [gwBusy, setGwBusy] = useState(false);
  const [cekBusy, setCekBusy] = useState(false);
  const sudahCek = useRef(false);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    Promise.all([
      dataLayer.getOrder(orderId || ''),
      dataLayer.getPlans(),
      dataLayer.getCurrentUser(),
      dataLayer.listInvitations(),
      dataLayer.getPaymentConfig(),
      dataLayer.getTemplates().catch(() => []),
    ])
      .then(([ord, planList, currentUser, invList, payCfg, templateList]) => {
        if (!mounted) return;
        if (!ord) {
          setLoadError('Pesanan tidak ditemukan.');
          return;
        }
        setOrder(ord);
        setPlans(planList);
        setUser(currentUser);
        const inv = invList.find((i) => i.id === ord.invitationId) || null;
        setInvitation(inv);
        const tpl = inv ? templateList.find((t) => t.id === inv.templateId || t.slug === inv.templateId) : undefined;
        setMinTier(tpl?.paketMinimal || 'basic');
        setPayment(payCfg);
        setPromoCodeInput(ord.kodePromo || '');
      })
      .catch((err) => mounted && setLoadError(err instanceof Error ? err.message : 'Gagal memuat pesanan.'))
      .finally(() => mounted && setLoading(false));
    return () => {
      mounted = false;
    };
  }, [orderId]);

  const gatewayAktif =
    Boolean(payment.gatewayOnline) && order?.status === 'menunggu' && !order?.konfirmasiPada && (order?.jumlah || 0) > 0;

  // Daftar metode bayar online; dimuat ulang bila nominal pesanan berubah (paket/promo).
  useEffect(() => {
    if (!gatewayAktif || !order) return;
    let mounted = true;
    setGwLoading(true);
    setGwError(null);
    dataLayer
      .getGatewayMethods(order.id)
      .then((res) => {
        if (!mounted) return;
        setGwMethods(res.methods);
        setGwSandbox(res.sandbox);
        setGwMetode((cur) =>
          res.methods.some((m) => m.code === cur)
            ? cur
            : res.methods.find((m) => m.code === order.gateway?.metode)?.code || res.methods[0]?.code || ''
        );
      })
      .catch((err) => mounted && setGwError(err instanceof Error ? err.message : 'Gagal memuat metode pembayaran.'))
      .finally(() => mounted && setGwLoading(false));
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gatewayAktif, order?.id, order?.jumlah]);

  /** Tanyakan status tagihan online ke server (server yang mengecek ke Kroomoney). */
  const cekPembayaran = useCallback(
    async (orderId: string, diam = false): Promise<Order | null> => {
      setCekBusy(true);
      try {
        const updated = await dataLayer.checkGatewayPayment(orderId);
        setOrder(updated);
        if (updated.status === 'lunas') {
          showToast({ judul: 'Pembayaran diterima', deskripsi: 'Paket aktif. Sekarang Anda bisa menerbitkan undangan.', tipe: 'success' });
        } else if (!diam) {
          showToast({ judul: 'Pembayaran belum diterima', deskripsi: 'Bila sudah membayar, tunggu sebentar lalu cek lagi.', tipe: 'info' });
        }
        return updated;
      } catch (err) {
        if (!diam) showToast({ judul: err instanceof Error ? err.message : 'Gagal mengecek pembayaran', tipe: 'error' });
        return null;
      } finally {
        setCekBusy(false);
      }
    },
    [showToast]
  );

  // Saat halaman dibuka (mis. kembali dari halaman bayar) status lunas tetap ditentukan
  // server lewat webhook / cek status, bukan dari URL ini. Bila baru kembali, cek beberapa
  // kali karena notifikasi bisa datang sedikit terlambat.
  useEffect(() => {
    if (sudahCek.current || !order || order.status !== 'menunggu' || !order.gateway || !payment.gatewayOnline) return;
    sudahCek.current = true;
    const id = order.id;
    let percobaan = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let batal = false;
    const jalan = async () => {
      if (batal) return;
      const hasil = await cekPembayaran(id, true);
      percobaan += 1;
      if (!batal && kembaliDariGateway && hasil?.status === 'menunggu' && percobaan < 6) timer = setTimeout(jalan, 5000);
    };
    void jalan();
    return () => {
      batal = true;
      if (timer) clearTimeout(timer);
    };
    // Hanya sekali per kunjungan halaman.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order?.id, payment.gatewayOnline]);

  const handleBayarOnline = async () => {
    if (!order || !gwMetode) return;
    setGwBusy(true);
    try {
      const updated = await dataLayer.createGatewayPayment(order.id, gwMetode);
      setOrder(updated);
      if (updated.status === 'lunas') {
        showToast({ judul: 'Pesanan ini sudah lunas', tipe: 'success' });
      } else if (updated.gateway?.url && /^https:\/\//i.test(updated.gateway.url)) {
        window.location.href = updated.gateway.url;
        return; // tetap "sibuk" sampai halaman berpindah
      } else {
        showToast({ judul: 'Halaman pembayaran tidak tersedia. Coba lagi.', tipe: 'error' });
      }
    } catch (err) {
      showToast({ judul: err instanceof Error ? err.message : 'Gagal membuat tagihan', tipe: 'error' });
    }
    setGwBusy(false);
  };

  const selectedPlan = useMemo(() => plans.find((p) => p.id === order?.planId) || plans[0], [plans, order]);

  /** Semua perubahan pesanan dihitung ulang oleh server (harga, diskon). */
  const updateOrder = async (patch: { planId?: string; kodePromo?: string | null }, successMsg?: string) => {
    if (!order) return;
    setBusy(true);
    try {
      const updated = await dataLayer.updateOrder(order.id, patch);
      if (updated) setOrder(updated);
      if (successMsg) showToast({ judul: successMsg, tipe: 'success' });
    } catch (err) {
      showToast({ judul: err instanceof Error ? err.message : 'Gagal memperbarui pesanan', tipe: 'error' });
    } finally {
      setBusy(false);
    }
  };

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const kode = promoCodeInput.trim().toUpperCase();
    if (!kode) return;
    void updateOrder({ kodePromo: kode }, `Promo ${kode} diterapkan`);
  };

  const handlePay = async () => {
    if (!order) return;
    setBusy(true);
    try {
      const result = await dataLayer.markOrderPaid(order.id);
      if (result) setOrder(result);
      showToast(
        result?.status === 'lunas'
          ? { judul: 'Pembayaran berhasil', deskripsi: 'Paket aktif. Sekarang Anda bisa menerbitkan undangan.', tipe: 'success' }
          : { judul: 'Konfirmasi terkirim', deskripsi: 'Admin akan memverifikasi pembayaran Anda.', tipe: 'success' }
      );
    } catch (err) {
      showToast({ judul: err instanceof Error ? err.message : 'Pembayaran gagal', tipe: 'error' });
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <Skeleton className="h-14 w-64" />
        <Skeleton className="h-[480px] w-full" />
      </div>
    );
  }

  if (loadError || !order || !selectedPlan) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
        <p className="text-sm text-danger">{loadError || 'Pesanan tidak ditemukan.'}</p>
        <Button type="button" onClick={() => navigate('/app')}>
          Ke Dasbor
        </Button>
      </div>
    );
  }

  const coupleNames = invitation
    ? `${invitation.config.mempelai.wanita.namaPanggilan} & ${invitation.config.mempelai.pria.namaPanggilan}`
    : '-';
  const diskon = order.diskon || 0;
  const waitingVerification = payment.paymentMode === 'manual' && Boolean(order.konfirmasiPada);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <div className="print:hidden flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <Link
          to="/app"
          className="shrink-0 whitespace-nowrap text-xs sm:text-sm font-medium text-ink-muted hover:text-ink inline-flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Dasbor</span>
        </Link>
        {/* Di layar sempit badge boleh turun baris & terbungkus agar tidak meluber */}
        <Badge
          tone={order.status === 'lunas' ? 'sage' : 'gold'}
          className="min-w-0 shrink! whitespace-normal!"
        >
          Pesanan #{order.id.toUpperCase()} •{' '}
          {order.status === 'lunas' ? 'LUNAS' : waitingVerification ? 'MENUNGGU VERIFIKASI' : 'MENUNGGU PEMBAYARAN'}
        </Badge>
      </div>

      {order.status !== 'lunas' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Kiri: cara bayar */}
          <div className="lg:col-span-7 rounded-[1.75rem] bg-surface border border-border-warm p-6 space-y-5">
            <div>
              <h1 className="font-display text-2xl font-medium text-ink">Pembayaran Paket</h1>
              <p className="text-xs text-ink-muted mt-0.5">
                Setelah lunas, kembali ke editor untuk menerbitkan undangan {coupleNames}.
              </p>
            </div>

            {gatewayAktif && (
              <div className="rounded-2xl bg-ivory border border-border-warm p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-medium text-ink inline-flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-rose-clay" />
                    Bayar Online
                  </span>
                  {gwSandbox && <Badge tone="rose">Mode sandbox (uji)</Badge>}
                </div>
                <p className="text-xs text-ink-muted leading-relaxed">
                  Pilih metode, lalu selesaikan pembayaran di halaman Kroomoney. Status pesanan otomatis menjadi{' '}
                  <strong>Lunas</strong> setelah pembayaran terkonfirmasi.
                </p>

                {order.gateway?.status === 'pending' && order.gateway.jumlah === order.jumlah && (
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3 rounded-xl bg-warning/10 border border-warning/30 p-3.5">
                    <Clock className="w-4 h-4 text-warning shrink-0" />
                    <p className="text-xs text-ink flex-1">
                      Ada tagihan {order.gateway.metodeNama || 'online'} yang menunggu pembayaran
                      {order.gateway.total ? (
                        <>
                          {' '}sebesar <strong className="font-mono">{formatRupiah(order.gateway.total)}</strong>
                        </>
                      ) : null}
                      .
                    </p>
                    <div className="flex gap-2 shrink-0">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        loading={cekBusy}
                        leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
                        onClick={() => void cekPembayaran(order.id)}
                      >
                        Cek status
                      </Button>
                      {order.gateway.url && /^https:\/\//i.test(order.gateway.url) && (
                        <Button
                          type="button"
                          size="sm"
                          leftIcon={<ExternalLink className="w-3.5 h-3.5" />}
                          onClick={() => {
                            if (order.gateway?.url) window.location.href = order.gateway.url;
                          }}
                        >
                          Lanjut bayar
                        </Button>
                      )}
                    </div>
                  </div>
                )}

                {gwLoading ? (
                  <div className="space-y-2">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                  </div>
                ) : gwError ? (
                  <p className="text-xs text-danger">{gwError}</p>
                ) : gwMethods.length === 0 ? (
                  <p className="text-xs text-ink-muted">Belum ada metode pembayaran online untuk nominal ini.</p>
                ) : (
                  <div role="radiogroup" aria-label="Metode pembayaran online" className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {gwMethods.map((m) => {
                      const dipilih = gwMetode === m.code;
                      return (
                        <button
                          key={m.code}
                          type="button"
                          role="radio"
                          aria-checked={dipilih}
                          disabled={gwBusy}
                          onClick={() => setGwMetode(m.code)}
                          className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-colors cursor-pointer disabled:cursor-not-allowed ${
                            dipilih ? 'border-ink bg-surface ring-1 ring-ink' : 'border-border-warm bg-surface hover:border-ink-muted'
                          }`}
                        >
                          {m.image ? (
                            <img src={m.image} alt="" className="w-10 h-7 object-contain shrink-0" loading="lazy" referrerPolicy="no-referrer" />
                          ) : (
                            <CreditCard className="w-5 h-5 text-ink-muted shrink-0" />
                          )}
                          <span className="min-w-0 flex-1">
                            <span className="block text-xs font-medium text-ink truncate">{m.name}</span>
                            <span className="block text-[11px] text-ink-muted">
                              {m.fee > 0 ? `Biaya ${formatRupiah(m.fee)}` : 'Tanpa biaya'}
                            </span>
                          </span>
                          <span className="font-mono text-xs tabular-nums text-ink shrink-0">{formatRupiah(m.total)}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                <Button
                  type="button"
                  fullWidth
                  size="lg"
                  loading={gwBusy}
                  disabled={!gwMetode || gwLoading || busy}
                  leftIcon={<ExternalLink className="w-4 h-4" />}
                  onClick={handleBayarOnline}
                >
                  Bayar {formatRupiah(gwMethods.find((m) => m.code === gwMetode)?.total ?? order.jumlah)}
                </Button>
              </div>
            )}

            {gatewayAktif && payment.paymentMode === 'manual' && (
              <p className="text-[11px] uppercase tracking-wider text-ink-muted text-center">atau bayar manual</p>
            )}

            {payment.paymentMode === 'simulasi' ? (
              <div className="rounded-2xl bg-ivory border border-border-warm p-5 space-y-4">
                <Badge tone="rose">Mode uji coba</Badge>
                <p className="text-sm text-ink leading-relaxed">
                  Pembayaran online belum dihubungkan ke payment gateway. Tombol di bawah langsung menandai pesanan ini
                  lunas sehingga Anda bisa mencoba seluruh alur sampai undangan terbit.
                </p>
                <Button
                  type="button"
                  fullWidth
                  size="lg"
                  loading={busy}
                  leftIcon={<Sparkles className="w-4 h-4" />}
                  onClick={handlePay}
                >
                  Bayar {formatRupiah(order.jumlah)} (mode uji)
                </Button>
              </div>
            ) : (
              <div className="rounded-2xl bg-ivory border border-border-warm p-5 space-y-4">
                {payment.qris ? (
                  <>
                    <p className="text-sm text-ink leading-relaxed">
                      Pindai QRIS di bawah dengan aplikasi bank atau e-wallet, bayar tepat{' '}
                      <strong className="font-mono">{formatRupiah(order.jumlah)}</strong>, lalu tekan <strong>Saya sudah bayar</strong>.
                    </p>
                    <div className="flex flex-col items-center gap-2 rounded-xl bg-surface border border-border-warm p-4">
                      <img
                        src={payment.qris.gambarUrl}
                        alt={`QRIS ${payment.qris.namaMerchant || 'pembayaran'}`}
                        className="w-full max-w-[260px] aspect-square object-contain"
                      />
                      {payment.qris.namaMerchant && (
                        <span className="text-sm font-semibold text-ink">{payment.qris.namaMerchant}</span>
                      )}
                      <span className="font-mono text-lg font-semibold text-ink tabular-nums">{formatRupiah(order.jumlah)}</span>
                    </div>
                    {payment.qris.catatan && (
                      <p className="text-xs text-ink-muted whitespace-pre-line">{payment.qris.catatan}</p>
                    )}
                  </>
                ) : (
                  <p className="text-sm text-danger">
                    Metode pembayaran belum diatur admin. Silakan hubungi kami lewat menu Bantuan sebelum membayar.
                  </p>
                )}
                {waitingVerification ? (
                  <div className="flex items-start gap-3 rounded-xl bg-warning/10 border border-warning/30 p-3.5">
                    <Clock className="w-4 h-4 text-warning shrink-0 mt-0.5" />
                    <p className="text-xs text-ink">
                      Konfirmasi diterima. Admin akan memverifikasi pembayaran Anda (biasanya kurang dari 1×24 jam). Halaman
                      ini dan dasbor akan menampilkan status <strong>Lunas</strong> setelah diverifikasi.
                    </p>
                  </div>
                ) : (
                  <Button type="button" fullWidth size="lg" loading={busy} disabled={!payment.qris} onClick={handlePay}>
                    Saya sudah bayar
                  </Button>
                )}
              </div>
            )}
          </div>

          {/* Kanan: ringkasan paket & promo */}
          <div className="lg:col-span-5 rounded-[1.75rem] bg-surface border border-border-warm p-6 space-y-5">
            <div>
              <h2 className="font-display text-xl font-medium text-ink">Ringkasan Pesanan</h2>
              <p className="text-xs text-ink-muted mt-0.5">
                Undangan: <strong>{coupleNames}</strong>
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-ink">Pilihan Paket</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {plans.map((p) => {
                  const tooLow = PLAN_TIER_RANK[planTierOf(p)] < PLAN_TIER_RANK[minTier];
                  return (
                  <button
                    key={p.id}
                    type="button"
                    disabled={busy || gwBusy || waitingVerification || tooLow}
                    title={tooLow ? 'Template ini membutuhkan paket yang lebih tinggi' : undefined}
                    onClick={() => updateOrder({ planId: p.id })}
                    className={`py-2 px-2.5 rounded-xl text-xs font-medium uppercase border transition-colors cursor-pointer disabled:cursor-not-allowed ${
                      order.planId === p.id
                        ? 'bg-ink text-ivory border-ink'
                        : 'bg-ivory border-border-warm text-ink-muted hover:text-ink'
                    } ${tooLow ? 'opacity-40 line-through' : ''}`}
                  >
                    {p.id}
                  </button>
                  );
                })}
              </div>
              {minTier !== 'basic' && (
                <p className="text-[11px] text-ink-muted">
                  Template ini membutuhkan paket minimal {plans.find((p) => p.id === minTier)?.nama || minTier}.
                </p>
              )}
            </div>

            <div className="rounded-2xl bg-ivory border border-border-warm p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-ink">Paket {selectedPlan.nama}</span>
                <span className="text-xs text-ink-muted">Masa aktif {selectedPlan.batas.masaAktif}</span>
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

            {!waitingVerification && (
              <form onSubmit={handleApplyPromo} className="space-y-2">
                <span className="text-xs font-medium text-ink inline-flex items-center gap-1">
                  <Tag className="w-3.5 h-3.5 text-rose-clay" />
                  Kode Promo (opsional)
                </span>
                <div className="flex items-center gap-2">
                  <Input
                    value={promoCodeInput}
                    onChange={(e) => setPromoCodeInput(e.target.value)}
                    placeholder="Masukkan kode"
                  />
                  <Button type="submit" variant="outline" size="md" disabled={busy}>
                    Pakai
                  </Button>
                </div>
                {order.kodePromo && (
                  <button
                    type="button"
                    onClick={() => {
                      setPromoCodeInput('');
                      void updateOrder({ kodePromo: null }, 'Kode promo dihapus');
                    }}
                    className="text-xs text-rose-clay hover:underline cursor-pointer"
                  >
                    Hapus kode {order.kodePromo}
                  </button>
                )}
              </form>
            )}

            <div className="pt-4 border-t border-border-warm space-y-2 text-xs sm:text-sm">
              <div className="flex items-center justify-between text-ink-muted">
                <span>Harga Paket {selectedPlan.nama}</span>
                <span className="font-mono tabular-nums">{formatRupiah(order.jumlah + diskon)}</span>
              </div>
              {diskon > 0 && (
                <div className="flex items-center justify-between text-sage font-medium">
                  <span>Diskon ({order.kodePromo})</span>
                  <span className="font-mono tabular-nums">-{formatRupiah(diskon)}</span>
                </div>
              )}
              <div className="flex items-center justify-between text-base font-medium text-ink pt-2 border-t border-border-warm">
                <span>Total Tagihan</span>
                <span className="font-mono tabular-nums text-rose-clay">{formatRupiah(order.jumlah)}</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="print:hidden rounded-[1.75rem] bg-sage/10 border border-sage/30 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-sage text-white flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-medium text-ink">Pembayaran lunas — Paket {selectedPlan.nama} aktif</p>
                <p className="text-xs text-ink-muted">
                  Langkah terakhir: periksa isi undangan lalu tekan <strong>Terbitkan</strong> di editor.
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
                Cetak Invoice
              </Button>
              {invitation && (
                <Button
                  type="button"
                  size="sm"
                  leftIcon={<FileEdit className="w-4 h-4" />}
                  onClick={() => navigate(`/app/undangan/${invitation.id}/editor?terbitkan=1`)}
                >
                  Lanjut Terbitkan Undangan
                </Button>
              )}
            </div>
          </div>

          {/* Invoice: tampil di layar, dan salinannya dipasang langsung di <body>
              agar saat dicetak hanya lembar invoice yang ikut (tanpa sidebar/header aplikasi). */}
          {(() => {
            const sheet = (
          <div className="rounded-[1.75rem] bg-surface border border-border-warm p-8 sm:p-10 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-border-warm">
              <div>
                <p className="font-display text-2xl font-medium text-ink">Sakralin</p>
                <p className="text-xs text-ink-muted mt-0.5">Platform Undangan Pernikahan Digital Indonesia</p>
              </div>
              <div className="sm:text-right space-y-1">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sage/15 text-sage text-xs font-medium uppercase tracking-wider">
                  LUNAS / PAID
                </div>
                <p className="text-xs font-mono text-ink-muted">No. Invoice: {order.id.toUpperCase()}</p>
                <p className="text-xs text-ink-muted">
                  Tanggal: {formatTanggalLengkap((order.dibayarPada || order.waktu).slice(0, 10), 'id')}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs sm:text-sm">
              <div className="space-y-1">
                <span className="text-xs uppercase tracking-wider text-ink-muted font-medium">Diterbitkan Untuk:</span>
                <p className="font-medium text-ink">{user?.nama}</p>
                <p className="text-ink-muted">{user?.email}</p>
              </div>
              <div className="sm:text-right space-y-1">
                <span className="text-xs uppercase tracking-wider text-ink-muted font-medium">Metode Pembayaran:</span>
                <p className="font-medium text-ink">{order.metode}</p>
                <p className="text-ink-muted">
                  Undangan: <strong>{coupleNames}</strong>
                  {invitation && (
                    <>
                      {' '}
                      (<code>/u/{invitation.slug}</code>)
                    </>
                  )}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-border-warm overflow-hidden">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead className="bg-ivory border-b border-border-warm text-ink-muted">
                  <tr>
                    <th className="py-3 px-4 font-medium">Deskripsi Layanan</th>
                    <th className="py-3 px-4 font-medium">Masa Aktif</th>
                    <th className="py-3 px-4 font-medium text-right">Jumlah</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-warm">
                  <tr>
                    <td className="py-4 px-4">
                      <p className="font-medium text-ink">Paket Undangan Digital {selectedPlan.nama}</p>
                      <p className="text-xs text-ink-muted mt-0.5">
                        Kuota hingga {selectedPlan.batas.tamu} tamu, {selectedPlan.batas.foto} foto galeri.
                      </p>
                    </td>
                    <td className="py-4 px-4 text-ink-muted">{selectedPlan.batas.masaAktif}</td>
                    <td className="py-4 px-4 text-right font-mono tabular-nums font-medium text-ink">
                      {formatRupiah(order.jumlah + diskon)}
                    </td>
                  </tr>
                  {diskon > 0 && (
                    <tr>
                      <td colSpan={2} className="py-3 px-4 text-ink-muted">
                        Diskon {order.kodePromo}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-sage">-{formatRupiah(diskon)}</td>
                    </tr>
                  )}
                </tbody>
                <tfoot className="bg-ivory border-t border-border-warm">
                  <tr>
                    <td colSpan={2} className="py-3.5 px-4 text-right font-medium text-ink">
                      Total Dibayar
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums font-medium text-base text-sage">
                      {formatRupiah(order.jumlah)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <p className="pt-4 border-t border-border-warm text-xs text-ink-muted">
              Terima kasih telah mempercayakan momen bahagia Anda bersama Sakralin.
            </p>
          </div>
            );
            return (
              <>
                <div className="print:hidden">{sheet}</div>
                {createPortal(
                  <div className="print-sheet" aria-hidden="true">
                    {sheet}
                  </div>,
                  document.body
                )}
              </>
            );
          })()}
        </div>
      )}
    </div>
  );
};
