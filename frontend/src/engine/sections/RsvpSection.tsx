import React, { useState } from 'react';
import { guestNamePrefill, usePrefilledGuestName } from '../../hooks/usePrefilledGuestName';
import { motion } from 'motion/react';
import { CheckCircle2, Send } from 'lucide-react';
import { getSectionMotionProps, SectionCommonProps } from './sectionMotion';
import { engineDictionaries } from '../i18n';
import { ApiError, dataLayer } from '../../lib/dataLayer';
import { storage } from '../../lib/storage';
import { escapeHtmlText } from '../../lib/date';
import { RsvpAttendance } from '../../types';
import { useToast } from '../../components/ui';

export const RsvpSection: React.FC<SectionCommonProps> = ({
  config,
  theme,
  reducedMotion,
  invitationId = 'inv-laras-bima',
  guestName = '',
}) => {
  const dict = engineDictionaries[config.bahasa || 'id'];
  const accentColor = config.tampilan.warnaAksen || theme.colors.accent;
  const headingFont = config.tampilan.fontJudul || theme.fonts.heading;
  const motionProps = getSectionMotionProps(theme.animationPreset, reducedMotion);
  const { showToast } = useToast();

  const deviceKey = `rsvp_submitted_${invitationId}`;

  const [nama, setNama] = usePrefilledGuestName(guestName, [dict.tamuDefault]);
  const prefillNama = guestNamePrefill(guestName, [dict.tamuDefault]);
  const [hadir, setHadir] = useState<RsvpAttendance>('hadir');
  const [jumlah, setJumlah] = useState<number>(1);
  const [catatan, setCatatan] = useState<string>('');
  const [honeypot, setHoneypot] = useState<string>(''); // anti-spam hidden field
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [submittedRecord, setSubmittedRecord] = useState<{
    nama: string;
    hadir: RsvpAttendance;
    jumlah: number;
  } | null>(() => {
    const saved = storage.get<{ nama: string; hadir: RsvpAttendance; jumlah: number } | null>(deviceKey, null);
    // Perangkat yang sama dipakai membuka tautan tamu lain (atau undangan contoh
    // yang id-nya sama di semua template): jangan tampilkan konfirmasi orang lain,
    // tampilkan form dengan nama tamu dari tautan.
    if (saved && prefillNama && saved.nama !== escapeHtmlText(prefillNama)) return null;
    return saved;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    // Honeypot: isinya dikirim sebagai `website`; server pura-pura berhasil
    // tanpa menyimpan bila terisi (bot), jadi tidak ditolak di sisi klien.
    const cleanNama = escapeHtmlText(nama);
    if (cleanNama.length < 2) {
      setErrorMsg(
        config.bahasa === 'en'
          ? 'Please enter your valid full name.'
          : 'Mohon isi nama lengkap Anda (minimal 2 karakter).'
      );
      return;
    }

    setSubmitting(true);
    try {
      const finalJumlah = hadir === 'hadir' ? Math.max(1, Math.min(10, jumlah)) : 0;
      await dataLayer.submitRsvp({
        invitationId,
        nama: cleanNama,
        hadir,
        jumlah: finalJumlah,
        catatan: escapeHtmlText(catatan).slice(0, 250),
        website: honeypot,
      });

      const saved = { nama: cleanNama, hadir, jumlah: finalJumlah };
      storage.set(deviceKey, saved);
      setSubmittedRecord(saved);
      showToast({
        judul: dict.rsvpTerkirimJudul,
        deskripsi: dict.rsvpTerkirimPesan,
        tipe: 'success',
      });
    } catch (err) {
      // 403 (kata sandi), 410 (undangan berakhir), 429 (terlalu banyak percobaan): tampilkan pesan server.
      setErrorMsg(
        err instanceof ApiError && err.status !== 0 && err.status < 500
          ? err.message
          : 'Gagal mengirim konfirmasi. Silakan coba lagi.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="section-rsvp"
      style={{
        backgroundColor: theme.colors.backgroundAlt,
        color: theme.colors.text,
      }}
      className="py-14 sm:py-20 px-4 sm:px-8"
    >
      <motion.div {...motionProps} className="w-full max-w-3xl lg:max-w-4xl mx-auto space-y-8 sm:space-y-10">
        <div className="text-center space-y-3">
          <div
            style={{ color: accentColor }}
            className="w-40 sm:w-52 h-6 mx-auto"
            dangerouslySetInnerHTML={{ __html: theme.assets.dividerSvg }}
          />
          <h2
            style={{ fontFamily: headingFont }}
            className="text-2xl sm:text-4xl lg:text-5xl font-medium tracking-tight text-balance"
          >
            {dict.rsvpJudul}
          </h2>
          <p
            style={{ color: theme.colors.textMuted }}
            className="text-xs sm:text-sm leading-relaxed max-w-sm mx-auto text-balance"
          >
            {dict.rsvpSubjudul}
          </p>
        </div>

        <div
          style={{
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
            borderRadius: theme.radius.card,
            boxShadow: theme.shadow.card,
          }}
          className="p-4 sm:p-6 border"
        >
          {submittedRecord ? (
            <div className="text-center py-6 space-y-4">
              <div
                style={{
                  backgroundColor: theme.colors.accentSoft,
                  color: accentColor,
                }}
                className="w-12 h-12 rounded-full mx-auto flex items-center justify-center"
              >
                <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
              </div>
              <h3
                style={{ fontFamily: headingFont }}
                className="text-xl font-medium"
              >
                {dict.rsvpTerkirimJudul}
              </h3>
              <p
                style={{ color: theme.colors.textMuted }}
                className="text-xs sm:text-sm leading-relaxed"
              >
                {dict.rsvpTerkirimPesan}
              </p>
              <div
                style={{
                  backgroundColor: theme.colors.background,
                  borderColor: theme.colors.border,
                  borderRadius: theme.radius.button,
                }}
                className="p-3 border text-xs inline-block"
              >
                <strong>{submittedRecord.nama}</strong> ·{' '}
                {submittedRecord.hadir === 'hadir'
                  ? `${dict.hadir} (${submittedRecord.jumlah} ${dict.orang})`
                  : submittedRecord.hadir === 'ragu'
                  ? dict.ragu
                  : dict.tidakHadir}
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => setSubmittedRecord(null)}
                  style={{ color: accentColor }}
                  className="text-xs font-medium underline cursor-pointer pt-2"
                >
                  {dict.ubahKonfirmasi}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Honeypot field hidden from screen readers and real users */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="rsvp-website-hp">Website</label>
                <input
                  id="rsvp-website-hp"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="rsvp-nama" className="block text-xs font-medium">
                  {dict.namaAnda} *
                </label>
                <input
                  id="rsvp-nama"
                  type="text"
                  required
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  style={{
                    backgroundColor: theme.colors.background,
                    borderColor: theme.colors.border,
                    color: theme.colors.text,
                  }}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border text-xs sm:text-sm transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-current"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="rsvp-hadir" className="block text-xs font-medium">
                  {dict.statusKehadiran}
                </label>
                <select
                  id="rsvp-hadir"
                  value={hadir}
                  onChange={(e) => setHadir(e.target.value as RsvpAttendance)}
                  style={{
                    backgroundColor: theme.colors.background,
                    borderColor: theme.colors.border,
                    color: theme.colors.text,
                  }}
                  className="w-full min-h-[44px] px-3.5 pr-8 py-2 rounded-xl border text-xs sm:text-sm transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-current cursor-pointer truncate"
                >
                  <option value="hadir">{dict.hadir}</option>
                  <option value="ragu">{dict.ragu}</option>
                  <option value="tidak">{dict.tidakHadir}</option>
                </select>
              </div>

              {hadir === 'hadir' && (
                <div className="space-y-1.5">
                  <label htmlFor="rsvp-jumlah" className="block text-xs font-medium">
                    {dict.jumlahTamu}
                  </label>
                  <select
                    id="rsvp-jumlah"
                    value={jumlah}
                    onChange={(e) => setJumlah(Number(e.target.value))}
                    style={{
                      backgroundColor: theme.colors.background,
                      borderColor: theme.colors.border,
                      color: theme.colors.text,
                    }}
                    className="w-full min-h-[44px] px-3.5 pr-8 py-2 rounded-xl border text-xs sm:text-sm transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-current cursor-pointer"
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <option key={n} value={n}>
                        {n} {dict.orang}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="rsvp-catatan" className="block text-xs font-medium">
                  {dict.catatanTambahan}
                </label>
                <textarea
                  id="rsvp-catatan"
                  rows={3}
                  value={catatan}
                  onChange={(e) => setCatatan(e.target.value)}
                  placeholder={dict.catatanPlaceholder}
                  style={{
                    backgroundColor: theme.colors.background,
                    borderColor: theme.colors.border,
                    color: theme.colors.text,
                  }}
                  className="w-full p-3.5 rounded-xl border text-sm transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-current"
                />
              </div>

              {errorMsg && (
                <p className="text-xs text-red-600 font-medium" role="alert">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                style={{
                  backgroundColor: accentColor,
                  color: theme.colors.accentContrast,
                  borderRadius: theme.radius.button,
                }}
                className="w-full min-h-[44px] px-5 py-2.5 text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-2 transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-current"
              >
                <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{dict.kirimRsvp}</span>
              </button>
            </form>
          )}
        </div>
      </motion.div>
    </section>
  );
};

export default RsvpSection;
