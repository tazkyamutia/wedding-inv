import React from 'react';
import { InvitationConfig } from '../types';
import { formatTanggalLengkap } from '../lib/date';
import { SafeImage } from '../components/ui';

export interface OgPreviewCardProps {
  config: InvitationConfig;
  slug: string;
  guestName?: string;
}

/**
 * Komponen simulasi pratinjau tautan WhatsApp (Open Graph Preview Card)
 * untuk ditampilkan di Editor atau Pengaturan Bagikan.
 *
 * CATATAN TEKNIS:
 * Tag meta Open Graph (<meta property="og:title">, <meta property="og:image">)
 * yang dibaca oleh crawler WhatsApp/Telegram membutuhkan Server-Side Rendering (SSR)
 * atau Edge Function pada tahap integrasi backend berikutnya.
 */
export const OgPreviewCard: React.FC<OgPreviewCardProps> = ({
  config,
  slug,
  guestName,
}) => {
  const coupleNames = `${config.mempelai.wanita.namaPanggilan} & ${config.mempelai.pria.namaPanggilan}`;
  const eventDate = config.acara[0]
    ? formatTanggalLengkap(config.acara[0].tanggal, config.bahasa)
    : '';
  const coverImage =
    config.galeri[0]?.url || config.mempelai.wanita.foto || config.mempelai.pria.foto;

  return (
    <div className="rounded-2xl bg-[#E7FFDB] border border-[#C8E6B8] p-3 max-w-sm shadow-xs text-left space-y-2">
      {/* Simulated Link Preview Box inside WhatsApp bubble */}
      <div className="rounded-xl bg-white/90 overflow-hidden border border-black/5 flex items-center gap-3 p-2">
        <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0 bg-ivory-dark">
          <SafeImage
            src={coverImage}
            alt={coupleNames}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-neutral-900 truncate">
            The Wedding of {coupleNames}
          </p>
          <p className="text-[11px] text-neutral-600 line-clamp-2 mt-0.5">
            {eventDate} · {config.acara[0]?.lokasi || 'Undangan Pernikahan Digital'}
          </p>
          <p className="text-[10px] text-neutral-400 truncate mt-0.5">
            undangin.id/#/u/{slug}
          </p>
        </div>
      </div>

      {/* Simulated WhatsApp message text */}
      <div className="text-xs text-neutral-800 space-y-1 px-1">
        <p>
          Kepada Yth. <strong>{guestName || 'Tamu Undangan'}</strong>,
        </p>
        <p className="text-[11px] text-neutral-600 line-clamp-2">
          {config.teksKustom.salamPembuka}
        </p>
      </div>
    </div>
  );
};
