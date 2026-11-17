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
      className="py-16 sm:py-28 px-4 sm:px-8 pb-32 text-center"
    >
      <motion.div {...motionProps} className="w-full max-w-2xl lg:max-w-3xl mx-auto space-y-6 sm:space-y-8">
        <div
          style={{ color: accentColor }}
          className="w-40 sm:w-52 h-6 mx-auto"
          dangerouslySetInnerHTML={{ __html: theme.assets.dividerSvg }}
        />

        {config.teksKustom.penutup && (
          <p
            style={{ color: theme.colors.textMuted }}
            className="text-sm sm:text-base leading-relaxed max-w-xl mx-auto"
          >
            {config.teksKustom.penutup}
          </p>
        )}

        <div className="pt-4 space-y-2">
          <p
            style={{ fontFamily: theme.fonts.script, color: accentColor }}
            className="text-4xl sm:text-6xl"
          >
            {config.mempelai.wanita.namaPanggilan} {dict.dan}{' '}
            {config.mempelai.pria.namaPanggilan}
          </p>
          <p
            style={{ fontFamily: headingFont, color: theme.colors.textMuted }}
            className="text-xs tracking-widest uppercase pt-2"
          >
            Sakralin Digital
          </p>
        </div>
      </motion.div>
    </section>
  );
};

export default ClosingSection;
