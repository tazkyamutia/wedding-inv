import React, { useEffect, useState } from 'react';
import { Mail } from 'lucide-react';
import { dataLayer } from '../../lib/dataLayer';
import { Button, Input, Modal, useToast } from '../ui';

export interface ProfileModalProps {
  open: boolean;
  onClose: () => void;
}

/** Tampilkan +628… sebagai 08… agar mudah dibaca & diketik ulang. */
const toLocal = (wa?: string) => (wa ? wa.replace(/^\+62/, '0') : '');

/**
 * Edit profil sendiri: nama tampilan dan nomor WhatsApp.
 * Email hanya ditampilkan (dipakai untuk masuk & reset sandi, tidak diubah di sini).
 */
export const ProfileModal: React.FC<ProfileModalProps> = ({ open, onClose }) => {
  const { showToast } = useToast();
  const [nama, setNama] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  // Isi ulang dari sesi setiap kali modal dibuka.
  useEffect(() => {
    if (!open) return;
    const user = dataLayer.getSessionSync();
    setNama(user?.nama || '');
    setWhatsapp(toLocal(user?.whatsapp));
    setEmail(user?.email || '');
    setErrors({});
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    const namaBersih = nama.trim();
    if (!namaBersih) errs.nama = 'Nama wajib diisi.';
    else if (namaBersih.length > 80) errs.nama = 'Nama maksimal 80 karakter.';
    const wa = whatsapp.replace(/[\s-]/g, '');
    if (wa && !/^(?:\+?62|0)8\d{7,11}$/.test(wa)) errs.whatsapp = 'Nomor WhatsApp tidak valid. Contoh: 0812xxxxxxx';
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    try {
      await dataLayer.updateProfile({ nama: namaBersih, whatsapp: wa });
      showToast({ judul: 'Profil berhasil diperbarui', tipe: 'success' });
      onClose();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal menyimpan profil.';
      setErrors(/whatsapp/i.test(msg) ? { whatsapp: msg } : { nama: msg });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} judul="Edit Profil" deskripsi="Perbarui nama dan nomor WhatsApp akun Anda." ukuran="sm">
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input
          id="profil-nama"
          label="Nama"
          autoComplete="name"
          maxLength={80}
          helperText="Ditampilkan di dasbor, misalnya “Laras & Bima”."
          value={nama}
          onChange={(e) => setNama(e.target.value)}
          error={errors.nama}
        />
        <Input
          id="profil-whatsapp"
          label="Nomor WhatsApp (opsional)"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="0812xxxxxxx"
          helperText="Untuk dihubungi tim kami soal pembayaran atau bantuan. Kosongkan untuk menghapus."
          value={whatsapp}
          onChange={(e) => setWhatsapp(e.target.value)}
          error={errors.whatsapp}
        />
        <div>
          <p className="text-sm font-medium text-ink mb-1.5">Email</p>
          <div className="flex items-center gap-2 rounded-xl border border-[#EBE0D3] bg-[#FCF6EE] px-3.5 py-2.5 text-[13px] text-[#7A6455]">
            <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{email}</span>
          </div>
          <p className="mt-1.5 text-xs text-[#7A6455]">Email dipakai untuk masuk dan tidak bisa diubah di sini.</p>
        </div>
        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" size="sm" loading={saving}>
            Simpan profil
          </Button>
        </div>
      </form>
    </Modal>
  );
};
