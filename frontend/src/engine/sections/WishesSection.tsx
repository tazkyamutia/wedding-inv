import React, { useEffect, useState } from 'react';
import { usePrefilledGuestName } from '../../hooks/usePrefilledGuestName';
import { motion } from 'motion/react';
import { MessageSquareHeart, Send } from 'lucide-react';
import { getSectionMotionProps, SectionCommonProps } from './sectionMotion';
import { engineDictionaries } from '../i18n';
import { ApiError, dataLayer } from '../../lib/dataLayer';
import { escapeHtmlText, formatTanggalSingkat } from '../../lib/date';
import { Wish } from '../../types';
import { useToast } from '../../components/ui';

const PAGE_SIZE = 5;

export const WishesSection: React.FC<SectionCommonProps> = ({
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

  const [wishes, setWishes] = useState<Wish[]>([]);
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);
  const [nama, setNama] = usePrefilledGuestName(guestName, [dict.tamuDefault]);
  const [isi, setIsi] = useState('');
  const [honeypot, setHoneypot] = useState(''); // kolom anti-spam tersembunyi
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let mounted = true;
    dataLayer.listWishes(invitationId, false).then((list) => {
      if (mounted) setWishes(list);
    });
    return () => {
      mounted = false;
    };
  }, [invitationId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanNama = escapeHtmlText(nama);
    const cleanIsi = escapeHtmlText(isi);
    if (!cleanNama || !cleanIsi) return;

    setSubmitting(true);
    setErrorMsg(null);
    try {
      const created = await dataLayer.submitWish({
        invitationId,
        nama: cleanNama,
        isi: cleanIsi.slice(0, 400),
        website: honeypot,
      });
      // Server bisa menjawab sukses tanpa data (honeypot terisi): jangan tambahkan ke daftar.
      if (created && created.id) setWishes((prev) => [created, ...prev]);
      setIsi('');
      showToast({
        judul: config.bahasa === 'en' ? 'Wish submitted' : 'Ucapan berhasil dikirim',
        tipe: 'success',
      });
    } catch (err) {
      // 403 (kata sandi), 410 (undangan berakhir), 429 (terlalu banyak percobaan): tampilkan pesan server.
      setErrorMsg(
        err instanceof ApiError && err.status !== 0 && err.status < 500
          ? err.message
          : config.bahasa === 'en'
          ? 'Failed to send your wish. Please try again.'
          : 'Gagal mengirim ucapan. Silakan coba lagi.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const displayedWishes = wishes.slice(0, visibleCount);

  return (
    <section
      id="section-wishes"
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
            {dict.ucapanDoaJudul}
          </h2>
          <p
            style={{ color: theme.colors.textMuted }}
            className="text-xs sm:text-sm md:text-base leading-relaxed max-w-sm sm:max-w-xl mx-auto text-balance"
          >
            {dict.ucapanDoaSubjudul}
          </p>
        </div>

        {/* Wish Form */}
        <form
          onSubmit={handleSubmit}
          style={{
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
            borderRadius: theme.radius.card,
            boxShadow: theme.shadow.card,
          }}
          className="p-4 sm:p-5 border space-y-4"
        >
          {/* Honeypot: tersembunyi dari pengguna & pembaca layar, hanya diisi bot */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor="wish-website-hp">Website</label>
            <input
              id="wish-website-hp"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="wish-nama" className="block text-xs font-medium">
              {dict.namaAnda} *
            </label>
            <input
              id="wish-nama"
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
            <label htmlFor="wish-isi" className="block text-xs font-medium">
              {dict.tulisUcapanLabel} *
            </label>
            <textarea
              id="wish-isi"
              rows={3}
              required
              value={isi}
              onChange={(e) => setIsi(e.target.value)}
              placeholder={dict.tulisUcapanPlaceholder}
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
            className="w-full min-h-[44px] px-5 py-2.5 text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-current"
          >
            <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{dict.kirimUcapan}</span>
          </button>
        </form>

        {/* Wishes Feed */}
        {displayedWishes.length === 0 ? (
          <div
            style={{
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              borderRadius: theme.radius.card,
            }}
            className="p-6 border text-center text-xs sm:text-sm"
          >
            {dict.belumAdaUcapan}
          </div>
        ) : (
          <div className="space-y-3">
            {displayedWishes.map((w) => (
              <div
                key={w.id}
                style={{
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                  borderRadius: theme.radius.card,
                }}
                className="p-4 border space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs sm:text-sm font-medium flex items-center gap-1.5 break-words">
                    <MessageSquareHeart
                      className="w-3.5 h-3.5 shrink-0"
                      style={{ color: accentColor }}
                      aria-hidden="true"
                    />
                    <span>{w.nama}</span>
                  </span>
                  <span
                    style={{ color: theme.colors.textMuted }}
                    className="text-[11px] shrink-0 tabular-nums"
                  >
                    {formatTanggalSingkat(w.waktu)}
                  </span>
                </div>
                <p
                  style={{ color: theme.colors.textMuted }}
                  className="text-xs sm:text-sm leading-relaxed break-words"
                >
                  {w.isi}
                </p>
              </div>
            ))}

            {visibleCount < wishes.length && (
              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                  style={{
                    borderColor: theme.colors.border,
                    color: theme.colors.text,
                    borderRadius: theme.radius.button,
                  }}
                  className="min-h-[42px] px-5 py-2 text-xs font-medium border hover:opacity-80 transition-opacity cursor-pointer"
                >
                  {dict.muatLebihBanyak} ({wishes.length - visibleCount})
                </button>
              </div>
            )}
          </div>
        )}
      </motion.div>
    </section>
  );
};

export default WishesSection;
