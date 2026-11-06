import React from 'react';
import { motion } from 'motion/react';
import { Copy, CreditCard, Gift, QrCode } from 'lucide-react';
import { getSectionMotionProps, SectionCommonProps } from './sectionMotion';
import { engineDictionaries } from '../i18n';
import { salinTeks } from '../../lib/clipboard';
import { useToast } from '../../components/ui';

export const GiftSection: React.FC<SectionCommonProps> = ({
  config,
  theme,
  reducedMotion,
}) => {
  const { rekening = [], qris, alamatKado } = config.amplopDigital || {};
  if (rekening.length === 0 && !qris && !alamatKado) return null;

  const dict = engineDictionaries[config.bahasa || 'id'];
  const accentColor = config.tampilan.warnaAksen || theme.colors.accent;
  const headingFont = config.tampilan.fontJudul || theme.fonts.heading;
  const motionProps = getSectionMotionProps(theme.animationPreset, reducedMotion);
  const { showToast } = useToast();

  const handleCopyAccount = async (nomor: string, bank: string) => {
    const ok = await salinTeks(nomor);
    if (ok) {
      showToast({
        judul: dict.rekeningTersalin,
        deskripsi: `${bank} · ${nomor}`,
        tipe: 'success',
      });
    }
  };

  const handleCopyAddress = async (alamat: string) => {
    const ok = await salinTeks(alamat);
    if (ok) {
      showToast({
        judul: dict.alamatTersalin,
        deskripsi: alamat,
        tipe: 'success',
      });
    }
  };

  return (
    <section
      id="section-gift"
      style={{
        backgroundColor: theme.colors.background,
        color: theme.colors.text,
      }}
      className="py-16 sm:py-24 px-4 sm:px-8"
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
            className="text-3xl sm:text-5xl lg:text-6xl font-semibold tracking-tight"
          >
            {dict.amplopDigitalJudul}
          </h2>
          <p
            style={{ color: theme.colors.textMuted }}
            className="text-sm sm:text-base leading-relaxed max-w-xl mx-auto"
          >
            {dict.amplopDigitalSubjudul}
          </p>
        </div>

        {/* Bank Accounts */}
        <div className="space-y-3">
          {rekening.map((rek) => (
            <div
              key={`${rek.bank}-${rek.nomor}`}
              style={{
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
                borderRadius: theme.radius.card,
                boxShadow: theme.shadow.card,
              }}
              className="p-4 sm:p-5 border flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1 min-w-0">
                <div
                  style={{ color: accentColor }}
                  className="flex items-center gap-1.5 text-xs font-semibold"
                >
                  <CreditCard className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{rek.bank}</span>
                </div>
                <p className="text-base sm:text-lg font-bold tabular-nums tracking-wide break-all">
                  {rek.nomor}
                </p>
                <p style={{ color: theme.colors.textMuted }} className="text-xs">
                  {dict.atasNama} {rek.atasNama}
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleCopyAccount(rek.nomor, rek.bank)}
                style={{
                  backgroundColor: accentColor,
                  color: theme.colors.accentContrast,
                  borderRadius: theme.radius.button,
                }}
                className="min-h-[44px] px-4 py-2.5 text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 hover:opacity-90 transition-opacity cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-current"
              >
                <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{dict.salinRekening}</span>
              </button>
            </div>
          ))}
        </div>

        {/* QRIS Placeholder */}
        {qris && (
          <div
            style={{
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              borderRadius: theme.radius.card,
              boxShadow: theme.shadow.card,
            }}
            className="p-5 border text-center space-y-3"
          >
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold" style={{ color: accentColor }}>
              <QrCode className="w-4 h-4" aria-hidden="true" />
              <span>{dict.qrisJudul}</span>
            </div>

            {/* Clean SVG QRIS Placeholder */}
            <div className="w-40 h-40 mx-auto p-3 rounded-2xl bg-white border border-neutral-200 flex items-center justify-center">
              <svg
                viewBox="0 0 120 120"
                className="w-full h-full text-neutral-900"
                fill="currentColor"
                aria-label="Kode QRIS Simulasi"
              >
                <rect x="8" y="8" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="6" />
                <rect x="18" y="18" width="12" height="12" />
                <rect x="80" y="8" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="6" />
                <rect x="90" y="18" width="12" height="12" />
                <rect x="8" y="80" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="6" />
                <rect x="18" y="90" width="12" height="12" />
                <rect x="50" y="12" width="8" height="8" />
                <rect x="62" y="20" width="8" height="16" />
                <rect x="48" y="48" width="24" height="24" rx="4" />
                <rect x="12" y="52" width="20" height="8" />
                <rect x="84" y="52" width="24" height="8" />
                <rect x="52" y="84" width="16" height="24" />
                <rect x="80" y="80" width="12" height="12" />
                <rect x="98" y="94" width="14" height="18" />
              </svg>
            </div>
          </div>
        )}

        {/* Physical Gift Address */}
        {alamatKado && (
          <div
            style={{
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              borderRadius: theme.radius.card,
              boxShadow: theme.shadow.card,
            }}
            className="p-4 sm:p-5 border space-y-3"
          >
            <div
              style={{ color: accentColor }}
              className="flex items-center gap-1.5 text-xs font-semibold"
            >
              <Gift className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{dict.kirimKadoFisik}</span>
            </div>
            <p
              style={{ color: theme.colors.textMuted }}
              className="text-xs sm:text-sm leading-relaxed break-words"
            >
              {alamatKado}
            </p>
            <button
              type="button"
              onClick={() => handleCopyAddress(alamatKado)}
              style={{
                borderColor: theme.colors.border,
                color: theme.colors.text,
                borderRadius: theme.radius.button,
              }}
              className="min-h-[44px] px-4 py-2.5 text-xs font-medium border inline-flex items-center gap-1.5 hover:opacity-80 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-current"
            >
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{dict.salinAlamat}</span>
            </button>
          </div>
        )}
      </motion.div>
    </section>
  );
};

export default GiftSection;
