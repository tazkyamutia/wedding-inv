import React, { useState } from 'react';
import { dataLayer } from '../../lib/dataLayer';
import { Button, Input, Modal, useToast } from '../ui';

export interface AccountSecurityModalProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Keamanan akun ringkas di dasbor: ganti kata sandi dan keluar dari semua perangkat lain.
 * Keduanya mencabut sesi lain; token baru untuk perangkat ini disimpan oleh dataLayer.
 */
export const AccountSecurityModal: React.FC<AccountSecurityModalProps> = ({ open, onClose }) => {
  const { showToast } = useToast();
  const [sandiLama, setSandiLama] = useState('');
  const [sandiBaru, setSandiBaru] = useState('');
  const [ulangiSandi, setUlangiSandi] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const reset = () => {
    setSandiLama('');
    setSandiBaru('');
    setUlangiSandi('');
    setErrors({});
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!sandiLama) errs.sandiLama = 'Masukkan kata sandi saat ini.';
    if (sandiBaru.length < 8) errs.sandiBaru = 'Kata sandi baru minimal 8 karakter.';
    else if (sandiBaru === sandiLama) errs.sandiBaru = 'Kata sandi baru harus berbeda dari yang lama.';
    if (ulangiSandi !== sandiBaru) errs.ulangiSandi = 'Konfirmasi kata sandi tidak sama.';
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    try {
      await dataLayer.changePassword(sandiLama, sandiBaru);
      showToast({
        judul: 'Kata sandi berhasil diganti',
        deskripsi: 'Perangkat lain telah dikeluarkan dari akun Anda.',
        tipe: 'success',
      });
      handleClose();
    } catch (err) {
      setErrors({ sandiLama: err instanceof Error ? err.message : 'Gagal mengganti kata sandi.' });
    } finally {
      setSaving(false);
    }
  };

  const handleLogoutOthers = async () => {
    setSigningOut(true);
    try {
      await dataLayer.logoutOtherDevices();
      showToast({
        judul: 'Berhasil keluar dari perangkat lain',
        deskripsi: 'Hanya perangkat ini yang masih masuk ke akun Anda.',
        tipe: 'success',
      });
    } catch (err) {
      showToast({
        judul: 'Gagal keluar dari perangkat lain',
        deskripsi: err instanceof Error ? err.message : 'Silakan coba lagi.',
        tipe: 'error',
      });
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      judul="Keamanan Akun"
      deskripsi="Ganti kata sandi atau keluarkan akun Anda dari perangkat lain."
      ukuran="sm"
    >
      <div className="space-y-6">
        <form onSubmit={handleChangePassword} className="space-y-3" noValidate>
          <h3 className="text-sm font-medium text-ink">Ganti kata sandi</h3>
          <Input
            id="akun-sandi-lama"
            label="Kata sandi saat ini"
            type="password"
            autoComplete="current-password"
            value={sandiLama}
            onChange={(e) => setSandiLama(e.target.value)}
            error={errors.sandiLama}
          />
          <Input
            id="akun-sandi-baru"
            label="Kata sandi baru"
            type="password"
            autoComplete="new-password"
            helperText="Minimal 8 karakter."
            value={sandiBaru}
            onChange={(e) => setSandiBaru(e.target.value)}
            error={errors.sandiBaru}
          />
          <Input
            id="akun-sandi-ulangi"
            label="Ulangi kata sandi baru"
            type="password"
            autoComplete="new-password"
            value={ulangiSandi}
            onChange={(e) => setUlangiSandi(e.target.value)}
            error={errors.ulangiSandi}
          />
          <div className="flex justify-end">
            <Button type="submit" size="sm" loading={saving}>
              Simpan kata sandi
            </Button>
          </div>
        </form>

        <div className="pt-4 border-t border-border-warm space-y-2">
          <h3 className="text-sm font-medium text-ink">Keluar dari semua perangkat</h3>
          <p className="text-xs text-ink-muted">
            Akun Anda akan dikeluarkan dari semua perangkat lain (HP, laptop, browser lain). Perangkat ini
            tetap masuk.
          </p>
          <div className="flex justify-end">
            <Button type="button" size="sm" variant="outline" loading={signingOut} onClick={handleLogoutOthers}>
              Keluar dari perangkat lain
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
};
