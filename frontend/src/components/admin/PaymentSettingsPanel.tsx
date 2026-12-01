import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, CreditCard, ImageUp, QrCode, Trash2 } from 'lucide-react';
import { Button, Input, Skeleton, useToast } from '../ui';
import { adminData } from '../../lib/adminApi';
import { dataLayer } from '../../lib/dataLayer';
import type { QrisSettings } from '../../types';
import { formatTanggalSingkat } from '../../lib/date';

const MAX_BYTES = 2 * 1024 * 1024;

const readAsDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Gagal membaca file.'));
    reader.readAsDataURL(file);
  });

/**
 * Menu Pembayaran admin. Saat ini hanya metode manual: admin mengunggah gambar
 * QRIS yang ditampilkan ke pengguna di halaman checkout, lalu memverifikasi
 * pembayaran di Kelola Transaksi.
 */
export const PaymentSettingsPanel: React.FC = () => {
  const { showToast } = useToast();
  const [qris, setQris] = useState<QrisSettings | null>(null);
  const [updatedAt, setUpdatedAt] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  /** null = sedang dicek. Aktif bila env KROOMONEY_* di server lengkap. */
  const [gatewayOnline, setGatewayOnline] = useState<boolean | null>(null);

  useEffect(() => {
    dataLayer
      .getPaymentConfig()
      .then((c) => setGatewayOnline(Boolean(c.gatewayOnline)))
      .catch(() => setGatewayOnline(false));
  }, []);

  useEffect(() => {
    adminData
      .getPaymentSettings()
      .then((s) => {
        setQris(s.qris);
        setUpdatedAt(s.diperbaruiPada);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Gagal memuat pengaturan pembayaran.'));
  }, []);

  const patch = (p: Partial<QrisSettings>) => setQris((q) => (q ? { ...q, ...p } : q));

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!/^image\/(png|jpe?g|webp)$/.test(file.type)) {
      showToast({ judul: 'Gunakan gambar PNG, JPG, atau WEBP.', tipe: 'error' });
      return;
    }
    if (file.size > MAX_BYTES) {
      showToast({ judul: 'Ukuran gambar maksimal 2 MB.', tipe: 'error' });
      return;
    }
    setUploading(true);
    try {
      const url = await adminData.uploadImage(await readAsDataUrl(file));
      patch({ gambarUrl: url });
    } catch (err) {
      showToast({ judul: err instanceof Error ? err.message : 'Gagal mengunggah gambar.', tipe: 'error' });
    } finally {
      setUploading(false);
    }
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!qris) return;
    if (qris.aktif && !qris.gambarUrl) {
      showToast({ judul: 'Unggah gambar QRIS dulu sebelum mengaktifkan.', tipe: 'error' });
      return;
    }
    setSaving(true);
    try {
      const saved = await adminData.savePaymentSettings({ metode: 'manual', qris });
      setQris(saved.qris);
      setUpdatedAt(saved.diperbaruiPada);
      showToast({ judul: 'Pengaturan pembayaran disimpan.', tipe: 'success' });
    } catch (err) {
      showToast({ judul: err instanceof Error ? err.message : 'Gagal menyimpan.', tipe: 'error' });
    } finally {
      setSaving(false);
    }
  };

  if (error) {
    return (
      <section className="bg-white rounded-[1.5rem] border border-[#EBE0D3]/80 p-6">
        <p className="text-sm text-danger">{error}</p>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      {/* Metode */}
      <section className="bg-white rounded-[1.5rem] border border-[#EBE0D3]/80 p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="type-section text-[#2B1A11]">Metode Pembayaran</h2>
          <p className="text-[12px] text-[#7A6455]">Metode yang dipakai pengguna saat membayar paket undangan.</p>
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <div className="rounded-2xl border-2 border-[#3B2418] bg-[#FCF6EE] p-4 flex items-start gap-3">
            <QrCode className="w-5 h-5 text-[#3B2418] mt-0.5" />
            <div className="flex-1">
              <p className="text-[13px] font-semibold text-[#2B1A11] flex items-center gap-1.5">
                Manual — QRIS <CheckCircle2 className="w-4 h-4 text-[#1E7145]" />
              </p>
              <p className="text-[12px] text-[#7A6455]">
                Pengguna memindai QRIS, membayar, lalu menekan "Saya sudah bayar". Admin memverifikasi di Kelola Transaksi.
              </p>
            </div>
          </div>
          {gatewayOnline ? (
            <div className="rounded-2xl border-2 border-[#3B2418] bg-[#FCF6EE] p-4 flex items-start gap-3">
              <CreditCard className="w-5 h-5 text-[#3B2418] mt-0.5" />
              <div className="flex-1">
                <p className="text-[13px] font-semibold text-[#2B1A11] flex items-center gap-1.5">
                  Online — Kroomoney <CheckCircle2 className="w-4 h-4 text-[#1E7145]" />
                </p>
                <p className="text-[12px] text-[#7A6455]">
                  Aktif. Pengguna memilih metode di checkout dan membayar di halaman Kroomoney; pesanan otomatis lunas
                  setelah pembayaran terkonfirmasi, tanpa verifikasi manual.
                </p>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-[#EBE0D3] p-4 flex items-start gap-3">
              <CreditCard className="w-5 h-5 text-[#A8968A] mt-0.5" />
              <div className="flex-1">
                <p className="text-[13px] font-semibold text-[#7A6455]">Online — Kroomoney</p>
                <p className="text-[12px] text-[#A8968A]">
                  {gatewayOnline === null
                    ? 'Memeriksa status…'
                    : 'Belum aktif. Isi KROOMONEY_BASE_URL, KROOMONEY_API_KEY, KROOMONEY_API_SECRET, dan KROOMONEY_CALLBACK_SECRET di env server, lalu restart aplikasi.'}
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* QRIS */}
      <section className="bg-white rounded-[1.5rem] border border-[#EBE0D3]/80 p-5 sm:p-6">
        {!qris ? (
          <div className="space-y-3">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-48 w-full" />
          </div>
        ) : (
          <form onSubmit={save} className="space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="type-section text-[#2B1A11]">QRIS</h2>
                <p className="text-[12px] text-[#7A6455]">
                  {updatedAt ? `Terakhir diperbarui ${formatTanggalSingkat(updatedAt)}` : 'Belum pernah disimpan'}
                </p>
              </div>
              <label className="flex items-center gap-2 text-[13px] font-semibold text-[#2B1A11] cursor-pointer">
                <input
                  type="checkbox"
                  checked={qris.aktif}
                  onChange={(e) => patch({ aktif: e.target.checked })}
                  className="h-4 w-4 accent-[#3B2418]"
                />
                Tampilkan QRIS di checkout
              </label>
            </div>

            <div className="grid md:grid-cols-[240px_1fr] gap-6">
              <div className="space-y-2">
                <div className="aspect-square rounded-2xl border border-[#EBE0D3] bg-[#FFFDF9] grid place-items-center overflow-hidden">
                  {qris.gambarUrl ? (
                    <img src={qris.gambarUrl} alt="Pratinjau QRIS" className="w-full h-full object-contain" />
                  ) : (
                    <div className="text-center px-4 space-y-1">
                      <QrCode className="w-10 h-10 mx-auto text-[#DCCFC2]" />
                      <p className="text-[12px] text-[#A8968A]">Belum ada gambar QRIS</p>
                    </div>
                  )}
                </div>
                <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={onFile} />
                <div className="flex gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    leftIcon={<ImageUp className="w-4 h-4" />}
                    onClick={() => fileRef.current?.click()}
                    disabled={uploading}
                  >
                    {uploading ? 'Mengunggah…' : qris.gambarUrl ? 'Ganti' : 'Unggah QRIS'}
                  </Button>
                  {qris.gambarUrl && (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      leftIcon={<Trash2 className="w-4 h-4" />}
                      onClick={() => patch({ gambarUrl: '', aktif: false })}
                    >
                      Hapus
                    </Button>
                  )}
                </div>
                <p className="text-[11px] text-[#A8968A]">PNG/JPG/WEBP, maks. 2 MB.</p>
              </div>

              <div className="space-y-4">
                <Input
                  label="Nama merchant (sesuai QRIS)"
                  value={qris.namaMerchant}
                  maxLength={80}
                  onChange={(e) => patch({ namaMerchant: e.target.value })}
                  placeholder="mis. Undangin Studio"
                />
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="qris-catatan" className="text-sm font-medium text-stone-800">
                    Catatan untuk pengguna
                  </label>
                  <textarea
                    id="qris-catatan"
                    value={qris.catatan}
                    maxLength={300}
                    rows={4}
                    onChange={(e) => patch({ catatan: e.target.value })}
                    placeholder="mis. Bayar sesuai nominal persis. Verifikasi maksimal 1×24 jam."
                    className="w-full rounded-2xl bg-white border border-stone-300 px-4 py-2.5 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-700"
                  />
                </div>
                <div className="flex justify-end">
                  <Button type="submit" variant="primary" disabled={saving || uploading}>
                    {saving ? 'Menyimpan…' : 'Simpan Pengaturan'}
                  </Button>
                </div>
              </div>
            </div>
          </form>
        )}
      </section>
    </div>
  );
};
