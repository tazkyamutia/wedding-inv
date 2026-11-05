import React from 'react';
import { motion } from 'motion/react';
import { getSectionMotionProps, SectionCommonProps } from './sectionMotion';
import { engineDictionaries } from '../i18n';

export const ClosingSection: React.FC<SectionCommonProps> = ({
  config,
  theme,
  reducedMotion,
}) => {
  const dict = engineDictionaries[config.bahasa || 'id'];
  const accentColor = config.tampilan.warnaAksen || theme.colors.accent;
  const headingFont = config.tampilan.fontJudul || theme.fonts.heading;
  const motionProps = getSectionMotionProps(theme.animationPreset, reducedMotion);

  return (
    <section
      id="section-closing"
      style={{
        backgroundColor: theme.colors.background,
        color: theme.colors.text,
      }}
      className="py-14 sm:py-20 px-4 sm:px-6 pb-28 text-center"
    >
      <motion.div {...motionProps} className="max-w-md mx-auto space-y-5">
        <div
          style={{ color: accentColor }}
          className="w-36 sm:w-44 h-6 mx-auto"
          dangerouslySetInnerHTML={{ __html: theme.assets.dividerSvg }}
        />

        {config.teksKustom.penutup && (
          <p
            style={{ color: theme.colors.textMuted }}
            className="text-xs sm:text-sm leading-relaxed"
          >
            {config.teksKustom.penutup}
          </p>
        )}

        <div className="pt-2 space-y-1">
          <p
            style={{ fontFamily: theme.fonts.script, color: accentColor }}
            className="text-3xl sm:text-4xl"
          >
            {config.mempelai.wanita.namaPanggilan} {dict.dan}{' '}
            {config.mempelai.pria.namaPanggilan}
          </p>
          <p
            style={{ fontFamily: headingFont, color: theme.colors.textMuted }}
            className="text-xs tracking-widest uppercase pt-2"
          >
            Undangin Digital
          </p>
        </div>
      </motion.div>
    </section>
  );
};

export default ClosingSection;
