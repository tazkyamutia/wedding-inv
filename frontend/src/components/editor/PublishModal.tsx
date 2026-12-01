import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Download,
  ExternalLink,
  MessageCircle,
  QrCode,
  Sparkles,
} from 'lucide-react';
import { InvitationConfig, PlanTier } from '../../types';
import { ValidationIssue } from '../../engine/schema/validators';
import { OgPreviewCard } from '../../engine/OgPreviewCard';
import { salinTeks } from '../../lib/clipboard';
import { downloadQrCodePng, generateQrMatrix } from '../../lib/qrCode';
import { buatLinkWaMe, buatPesanWhatsApp } from '../../lib/whatsapp';
import { shareUrl } from '../../lib/shareLink';
import { formatTanggalLengkap } from '../../lib/date';
import { Badge, Button, Modal, useToast } from '../ui';

export interface PublishModalProps {
  open: boolean;
  onClose: () => void;
  invitationId: string;
  slug: string;
  status: 'draf' | 'terbit' | 'kedaluwarsa';
  config: InvitationConfig;
  validationIssues: ValidationIssue[];
  hasActivePaidPlan: boolean;
  activePlanTier: PlanTier;
  /** 'nonaktif': paket aktif akun dipakai undangan lain (bayar di sini akan ditolak); 'habis': masa aktif habis. */
  planInactive?: 'habis' | 'nonaktif' | null;
  /** Judul undangan yang memegang paket aktif akun. */
  activePlanElsewhere?: string | null;
  onJumpToIssue: (issue: ValidationIssue) => void;
  onPublishConfirm: () => Promise<void>;
  onActivateDemoPlan: () => void;
}

export const PublishModal: React.FC<PublishModalProps> = ({
  open,
  onClose,
  invitationId,
  slug,
  status,
  config,
  validationIssues,
  hasActivePaidPlan,
  activePlanTier,
  planInactive = null,
  activePlanElsewhere = null,
  onJumpToIssue,
  onPublishConfirm,
  onActivateDemoPlan,
}) => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [publishing, setPublishing] = useState(false);
  const [copied, setCopied] = useState(false);

  const isDataValid = validationIssues.length === 0;
  const isPublished = status === 'terbit' && isDataValid && hasActivePaidPlan;

  // Tautan yang dibagikan ke tamu memakai rute /s/:slug agar pratinjau
  // WhatsApp menampilkan nama pasangan (tag Open Graph dari backend).
  const publicUrl = useMemo(() => shareUrl(slug), [slug]);

  const qrMatrix = useMemo(() => generateQrMatrix(publicUrl, 25), [publicUrl]);

  const coupleNames = `${config.mempelai.wanita.namaPanggilan} & ${config.mempelai.pria.namaPanggilan}`;
  const eventDateFormatted = config.acara[0]
    ? formatTanggalLengkap(config.acara[0].tanggal, config.bahasa)
    : 'Segera';

  const whatsappUrl = useMemo(() => {
    const pesan = buatPesanWhatsApp({
      namaTamu: 'Bapak/Ibu/Saudara/i',
      namaPasangan: coupleNames,
      tanggalAcara: eventDateFormatted,
      linkUndangan: shareUrl(slug, 'Tamu Kehormatan'),
    });
    return buatLinkWaMe(undefined, pesan);
  }, [coupleNames, eventDateFormatted, slug]);

  const handleCopyUrl = async () => {
    const ok = await salinTeks(publicUrl);
    if (ok) {
      setCopied(true);
      showToast({
        judul: 'Tautan undangan disalin',
        deskripsi: publicUrl,
        tipe: 'success',
      });
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handlePublishNow = async () => {
    if (!isDataValid || !hasActivePaidPlan) return;
    setPublishing(true);
    await onPublishConfirm();
    setPublishing(false);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      judul={isPublished ? 'Undangan Anda Telah Terbit!' : 'Checklist Publikasi Undangan'}
      deskripsi={
        isPublished
          ? 'Tautan undangan sudah aktif dan siap dibagikan kepada keluarga serta sahabat.'
          : 'Pastikan seluruh data wajib telah lengkap dan paket undangan sudah aktif sebelum diterbitkan.'
      }
      ukuran="lg"
    >
      <div className="space-y-5">
        {/* 1. Checklist Status */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Data Wajib Check */}
          <div
            className={`rounded-2xl border p-4 space-y-2 ${
              isDataValid
                ? 'bg-sage/8 border-sage/30'
                : 'bg-danger/8 border-danger/30'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium uppercase tracking-wider text-ink">
                1. Kelengkapan Data Wajib
              </span>
              {isDataValid ? (
                <Badge variant="sage">Lengkap ✓</Badge>
              ) : (
                <Badge variant="rose">{validationIssues.length} Perlu Diisi</Badge>
              )}
            </div>
            {isDataValid ? (
              <p className="text-xs text-ink-muted">
                Data mempelai, jadwal acara, dan slug tautan unik sudah valid.
              </p>
            ) : (
              <div className="space-y-2">
                <p className="text-xs text-danger font-medium">
                  Mohon lengkapi data berikut sebelum menerbitkan:
                </p>
                <ul className="space-y-1 max-h-48 overflow-y-auto pr-1">
                  {validationIssues.map((iss, idx) => (
                    <li key={idx}>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onJumpToIssue(iss);
                        }}
                        className="text-xs text-left text-rose-clay hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{iss.pesan} (Klik untuk isi)</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Paket Aktif Check */}
          <div
            className={`rounded-2xl border p-4 space-y-2 ${
              hasActivePaidPlan
                ? 'bg-sage/8 border-sage/30'
                : 'bg-warning/10 border-warning/30'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium uppercase tracking-wider text-ink">
                2. Status Paket Undangan
              </span>
              {hasActivePaidPlan ? (
                <Badge variant="sage">Paket {activePlanTier.toUpperCase()} Aktif ✓</Badge>
              ) : (
                <Badge variant="gold">
                  {planInactive === 'nonaktif'
                    ? 'Paket Dipakai Undangan Lain'
                    : planInactive === 'habis'
                      ? 'Masa Aktif Habis'
                      : 'Belum Ada Paket Aktif'}
                </Badge>
              )}
            </div>

            {hasActivePaidPlan ? (
              <p className="text-xs text-ink-muted">
                Undangan ini telah memiliki paket aktif dan siap diakses publik tanpa batas draf.
              </p>
            ) : planInactive === 'nonaktif' ? (
              <div className="space-y-2.5">
                <p className="text-xs text-ink-muted">
                  Paket aktif akun Anda sedang dipakai undangan{' '}
                  <strong className="text-ink">{activePlanElsewhere || 'lain'}</strong>. Satu akun hanya bisa memiliki
                  satu paket aktif, jadi undangan ini belum bisa diterbitkan sampai masa aktif paket tersebut berakhir.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    navigate('/app/paket');
                  }}
                  className="text-xs font-semibold text-rose-clay hover:underline cursor-pointer"
                >
                  Lihat paket saya
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                <p className="text-xs text-ink-muted">
                  Draf bisa dipratinjau gratis. Agar tamu bisa membuka undangan, bayar paket terlebih dahulu —
                  setelah lunas Anda kembali ke sini untuk menerbitkan.
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    leftIcon={<CreditCard className="w-3.5 h-3.5" />}
                    onClick={onActivateDemoPlan}
                  >
                    Bayar Paket {activePlanTier.charAt(0).toUpperCase() + activePlanTier.slice(1)}
                  </Button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      navigate('/harga');
                    }}
                    className="text-xs font-semibold text-rose-clay hover:underline cursor-pointer"
                  >
                    Bandingkan paket
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 2. If Not Yet Published, Show Publish Action */}
        {!isPublished ? (
          <div className="rounded-2xl bg-ivory border border-border-warm p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-1 text-center sm:text-left">
              <p className="text-sm font-medium text-ink">
                Siap menerbitkan undangan {coupleNames}?
              </p>
              <p className="text-xs text-ink-muted">
                Tautan publik: <strong>sakralin.id/s/{slug}</strong>
              </p>
            </div>
            <Button
              type="button"
              size="lg"
              loading={publishing}
              disabled={!isDataValid || !hasActivePaidPlan}
              leftIcon={<Sparkles className="w-4 h-4" />}
              onClick={handlePublishNow}
            >
              Terbitkan Sekarang
            </Button>
          </div>
        ) : (
          /* 3. Published Success Panel: Unique Link, QR Code, WhatsApp Share, & OG Preview Card */
          <div className="space-y-5 pt-1">
            {/* Unique URL Bar */}
            <div className="rounded-2xl bg-sage/10 border border-sage/30 p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-sage inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  Tautan Undangan Publik Aktif
                </span>
                <a
                  href={`#/u/${encodeURIComponent(slug)}?to=Tamu+Kehormatan`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-medium text-rose-clay hover:underline inline-flex items-center gap-1"
                >
                  <span>Buka Halaman Publik</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={publicUrl}
                  className="flex-1 rounded-xl bg-surface border border-border-warm px-3.5 py-2 text-xs sm:text-sm font-mono text-ink focus:outline-none"
                />
                <Button
                  type="button"
                  size="sm"
                  variant={copied ? 'secondary' : 'primary'}
                  leftIcon={copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  onClick={handleCopyUrl}
                >
                  {copied ? 'Tersalin' : 'Salin Tautan'}
                </Button>
              </div>
            </div>

            {/* Two-Column: Client-Side QR Code + WhatsApp & OgPreviewCard */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
              {/* Client-side SVG QR Code */}
              <div className="md:col-span-5 rounded-2xl bg-surface border border-border-warm p-4 flex flex-col items-center text-center space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-medium text-ink">
                  <QrCode className="w-4 h-4 text-rose-clay" />
                  <span>Kode QR Undangan</span>
                </div>

                <div className="p-3 bg-white rounded-2xl border border-border-warm shadow-2xs">
                  <svg
                    viewBox={`0 0 ${qrMatrix.length} ${qrMatrix.length}`}
                    className="w-36 h-36"
                    shapeRendering="crispEdges"
                    role="img"
                    aria-label={`Kode QR untuk ${publicUrl}`}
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

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  fullWidth
                  leftIcon={<Download className="w-3.5 h-3.5" />}
                  onClick={() => downloadQrCodePng(publicUrl, `qr-${slug}.png`)}
                >
                  Unduh Kode QR (PNG)
                </Button>
              </div>

              {/* WhatsApp Share + Open Graph Preview */}
              <div className="md:col-span-7 space-y-3">
                <div className="space-y-1">
                  <p className="text-xs font-medium uppercase tracking-wider text-ink-muted">
                    Pratinjau Pesan &amp; Kartu Tautan (Open Graph)
                  </p>
                  <OgPreviewCard config={config} slug={slug} guestName="Tamu Kehormatan" />
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#25D366] text-white text-xs sm:text-sm font-medium hover:opacity-95 transition-opacity shadow-xs"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Bagikan ke WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};
