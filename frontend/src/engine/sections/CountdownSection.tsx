import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Clock, Hourglass } from 'lucide-react';
import { getSectionMotionProps, SectionCommonProps } from './sectionMotion';
import { engineDictionaries } from '../i18n';
import { formatTanggalLengkap, hitungMundur } from '../../lib/date';
import { getAdatSubtype } from '../layoutVariants';

export const CountdownSection: React.FC<SectionCommonProps> = ({
  config,
  theme,
  reducedMotion,
}) => {
  const mainEvent = config.acara?.[0];
  if (!mainEvent?.tanggal) return null;

  const dict = engineDictionaries[config.bahasa || 'id'];
  const accentColor = config.tampilan.warnaAksen || theme.colors.accent;
  const headingFont = config.tampilan.fontJudul || theme.fonts.heading;
  const motionProps = getSectionMotionProps(theme.animationPreset, reducedMotion);

  const kat = theme.kategori;
  const isMinimal = kat === 'Minimalis';
  const isLuxury = kat === 'Luxury';
  const isVintage = kat === 'Vintage';
  const isAnimasi = kat === 'Animasi & Game';
  const isAdat = kat === 'Adat Nusantara';

  const [values, setValues] = useState(() =>
    hitungMundur(mainEvent.tanggal, mainEvent.jamMulai, config.zonaWaktu)
  );

  useEffect(() => {
    const timer = window.setInterval(() => {
      setValues(hitungMundur(mainEvent.tanggal, mainEvent.jamMulai, config.zonaWaktu));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [mainEvent.tanggal, mainEvent.jamMulai, config.zonaWaktu]);

  const boxes = [
    { label: dict.hari, val: values.hari },
    { label: dict.jam, val: values.jam },
    { label: dict.menit, val: values.menit },
    { label: dict.detik, val: values.detik },
  ];

  return (
    <section
      id="section-countdown"
      style={{
        backgroundColor: theme.colors.backgroundAlt,
        color: theme.colors.text,
      }}
      className="py-14 sm:py-20 px-4 sm:px-8 text-center"
    >
      <motion.div {...motionProps} className="w-full max-w-4xl lg:max-w-5xl mx-auto space-y-8 sm:space-y-10">
        <div className="space-y-3">
          <h2
            style={{ fontFamily: headingFont }}
            className="text-3xl sm:text-4xl lg:text-5xl font-medium"
          >
            {dict.hitungMundurJudul}
          </h2>
          <p
            style={{ color: theme.colors.textMuted }}
            className="text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 flex-wrap"
          >
            <Clock className="w-3.5 h-3.5 shrink-0" style={{ color: accentColor }} />
            <span>{formatTanggalLengkap(mainEvent.tanggal, config.bahasa)}</span>
            <span aria-hidden="true">·</span>
            <strong style={{ color: accentColor }}>
              {mainEvent.jamMulai} {config.zonaWaktu}
            </strong>
          </p>
        </div>

        {values.selesai ? (
          <div
            style={{
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              borderRadius: theme.radius.card,
            }}
            className="p-4 border text-sm font-medium"
          >
            {dict.acaraTelahBerlangsung}
          </div>
        ) : isMinimal ? (
          /* 1. MINIMALIS: Inline Numbers with Colons */
          <div className="flex items-center justify-center gap-3 sm:gap-6 py-2">
            {boxes.map((b, idx) => (
              <React.Fragment key={b.label}>
                <div className="flex flex-col items-center">
                  <span
                    style={{ fontFamily: headingFont }}
                    className="text-3xl sm:text-5xl font-light tabular-nums leading-none text-ink"
                  >
                    {String(b.val).padStart(2, '0')}
                  </span>
                  <span className="text-[10px] sm:text-xs font-mono uppercase tracking-widest text-ink-muted mt-2">
                    {b.label}
                  </span>
                </div>
                {idx < boxes.length - 1 && (
                  <span className="text-2xl sm:text-4xl text-ink-muted/40 font-light -mt-4">
                    :
                  </span>
                )}
              </React.Fragment>
            ))}
          </div>
        ) : isLuxury ? (
          /* 2. LUXURY: Circular Gilded Dials */
          <div className="grid grid-cols-4 gap-3 sm:gap-6 max-w-2xl sm:max-w-3xl mx-auto">
            {boxes.map((b) => (
              <div
                key={b.label}
                style={{
                  backgroundColor: theme.colors.surface,
                  borderColor: accentColor,
                  boxShadow: theme.shadow.floating,
                }}
                className="w-full aspect-square rounded-full border-2 p-3 sm:p-5 flex flex-col items-center justify-center outline outline-1 sm:outline-2 outline-offset-3 sm:outline-offset-4 outline-amber-500/30 shadow-xl"
              >
                <span
                  style={{ fontFamily: headingFont, color: accentColor }}
                  className="text-2xl sm:text-4xl lg:text-5xl font-medium tabular-nums leading-none"
                >
                  {String(b.val).padStart(2, '0')}
                </span>
                <span
                  style={{ color: theme.colors.textMuted }}
                  className="text-[10px] sm:text-xs uppercase tracking-widest mt-2 font-medium"
                >
                  {b.label}
                </span>
              </div>
            ))}
          </div>
        ) : isVintage ? (
          /* 3. VINTAGE: Stamped Flip Card Aesthetic */
          <div className="grid grid-cols-4 gap-2 sm:gap-3">
            {boxes.map((b) => (
              <div
                key={b.label}
                className="bg-white p-3 rounded border border-stone-300 shadow-sm flex flex-col items-center justify-center relative overflow-hidden"
              >
                <div className="absolute top-1/2 left-0 right-0 h-px bg-stone-300 pointer-events-none" />
                <span
                  style={{ fontFamily: headingFont }}
                  className="text-xl sm:text-3xl font-medium tabular-nums leading-none text-stone-800"
                >
                  {String(b.val).padStart(2, '0')}
                </span>
                <span className="text-[10px] font-mono uppercase tracking-wider text-stone-500 mt-2 z-10 bg-white px-1">
                  {b.label}
                </span>
              </div>
            ))}
          </div>
        ) : isAdat ? (
          /* 4. ADAT NUSANTARA: Traditional Arched Cultural Pods */
          <div className="grid grid-cols-4 gap-2 sm:gap-3">
            {boxes.map((b) => (
              <div
                key={b.label}
                style={{
                  backgroundColor: theme.colors.surface,
                  borderColor: accentColor,
                  boxShadow: theme.shadow.card,
                }}
                className="p-3 sm:p-4 border-2 rounded-t-full rounded-b-xl flex flex-col items-center justify-center relative"
              >
                <span
                  style={{ fontFamily: headingFont, color: accentColor }}
                  className="text-xl sm:text-3xl font-medium tabular-nums leading-none"
                >
                  {String(b.val).padStart(2, '0')}
                </span>
                <span
                  style={{ color: theme.colors.textMuted }}
                  className="text-[10px] sm:text-xs mt-1.5 font-medium tracking-wider uppercase"
                >
                  {b.label}
                </span>
              </div>
            ))}
          </div>
        ) : (
          /* 5. DEFAULT / FLORAL & ELEGAN */
          <div className="grid grid-cols-4 gap-2 sm:gap-3">
            {boxes.map((b) => (
              <div
                key={b.label}
                style={{
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                  borderRadius: theme.radius.card,
                  boxShadow: theme.shadow.card,
                }}
                className="p-3 sm:p-4 border flex flex-col items-center justify-center"
              >
                <span
                  style={{ fontFamily: headingFont, color: accentColor }}
                  className="text-xl sm:text-3xl font-medium tabular-nums leading-none"
                >
                  {String(b.val).padStart(2, '0')}
                </span>
                <span
                  style={{ color: theme.colors.textMuted }}
                  className="text-[11px] sm:text-xs mt-1.5 font-medium"
                >
                  {b.label}
                </span>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </section>
  );
};

export default CountdownSection;
