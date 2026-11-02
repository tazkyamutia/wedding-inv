import React, { useState } from 'react';
import { Clock, Eye, Plus, RotateCcw } from 'lucide-react';
import { InvitationConfig, InvitationVersion } from '../../types';
import { ThemeDefinition } from '../../themes/types';
import { InvitationRenderer } from '../../engine/InvitationRenderer';
import { Badge, Button, Modal } from '../ui';

export interface VersionHistoryModalProps {
  open: boolean;
  onClose: () => void;
  versions: InvitationVersion[];
  currentConfig: InvitationConfig;
  activeTheme: ThemeDefinition;
  onCreateSnapshot: () => void;
  onRestoreVersion: (version: InvitationVersion) => void;
}

export const VersionHistoryModal: React.FC<VersionHistoryModalProps> = ({
  open,
  onClose,
  versions,
  activeTheme,
  onCreateSnapshot,
  onRestoreVersion,
}) => {
  const [previewingVersion, setPreviewingVersion] = useState<InvitationVersion | null>(null);

  const formatVersionTime = (iso: string) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(d);
  };

  return (
    <Modal
      open={open}
      onClose={() => {
        setPreviewingVersion(null);
        onClose();
      }}
      judul="Riwayat Versi Undangan"
      deskripsi="Maksimal 20 titik simpan terakhir disimpan secara lokal. Anda dapat melihat pratinjau atau memulihkan versi sebelumnya kapan saja."
      ukuran="lg"
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-border-warm">
          <div className="flex items-center gap-2">
            <Badge variant="neutral">{versions.length} / 20 Versi Tersimpan</Badge>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            leftIcon={<Plus className="w-4 h-4" />}
            onClick={onCreateSnapshot}
          >
            Simpan Versi Sekarang
          </Button>
        </div>

        {previewingVersion ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 bg-ivory p-3 rounded-xl border border-border-warm">
              <div>
                <p className="text-xs font-semibold text-ink">
                  Pratinjau Versi: {formatVersionTime(previewingVersion.waktu)}
                </p>
                <p className="text-[11px] text-ink-muted">
                  Mempelai: {previewingVersion.config.mempelai.wanita.namaPanggilan} &amp;{' '}
                  {previewingVersion.config.mempelai.pria.namaPanggilan}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setPreviewingVersion(null)}
                >
                  Kembali ke Daftar
                </Button>
                <Button
                  type="button"
                  size="sm"
                  leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
                  onClick={() => {
                    onRestoreVersion(previewingVersion);
                    setPreviewingVersion(null);
                    onClose();
                  }}
                >
                  Pulihkan Versi Ini
                </Button>
              </div>
            </div>

            <div className="h-[440px] rounded-2xl border border-border-warm overflow-hidden bg-ivory">
              <InvitationRenderer
                config={previewingVersion.config}
                theme={activeTheme}
                mode="preview"
                embedded={true}
                disableWebGL={true}
              />
            </div>
          </div>
        ) : versions.length === 0 ? (
          <div className="py-10 text-center space-y-2">
            <Clock className="w-8 h-8 text-ink-muted mx-auto" />
            <p className="text-sm font-medium text-ink">Belum ada riwayat versi</p>
            <p className="text-xs text-ink-muted">
              Klik tombol &ldquo;Simpan Versi Sekarang&rdquo; atau lakukan perubahan untuk menyimpan riwayat.
            </p>
          </div>
        ) : (
          <div className="max-h-[420px] overflow-y-auto space-y-2.5 pr-1">
            {versions.map((ver, idx) => (
              <div
                key={ver.id}
                className="rounded-2xl bg-ivory border border-border-warm p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs sm:text-sm font-semibold text-ink">
                      {formatVersionTime(ver.waktu)}
                    </span>
                    {idx === 0 && <Badge variant="sage">Terbaru</Badge>}
                  </div>
                  <p className="text-xs text-ink-muted">
                    {ver.config.mempelai.wanita.namaPanggilan} &amp;{' '}
                    {ver.config.mempelai.pria.namaPanggilan} • {ver.config.acara.length} acara •{' '}
                    {ver.config.galeri.length} foto • Sampul: {ver.config.tampilan.jenisSampul}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    leftIcon={<Eye className="w-3.5 h-3.5" />}
                    onClick={() => setPreviewingVersion(ver)}
                  >
                    Lihat
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
                    onClick={() => {
                      onRestoreVersion(ver);
                      onClose();
                    }}
                  >
                    Pulihkan
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
};
