import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Clock } from 'lucide-react';
import { getSectionMotionProps, SectionCommonProps } from './sectionMotion';
import { engineDictionaries } from '../i18n';
import { formatTanggalLengkap, hitungMundur } from '../../lib/date';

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
      className="py-12 sm:py-16 px-4 sm:px-8 text-center"
    >
      <motion.div {...motionProps} className="max-w-lg mx-auto space-y-6">
        <div className="space-y-2">
          <h2
            style={{ fontFamily: headingFont }}
            className="text-2xl sm:text-3xl font-semibold"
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
        ) : (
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
                  className="text-xl sm:text-3xl font-bold tabular-nums leading-none"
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
