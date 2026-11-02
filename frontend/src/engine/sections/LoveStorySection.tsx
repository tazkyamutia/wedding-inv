import React from 'react';
import { motion } from 'motion/react';
import { getSectionMotionProps, SectionCommonProps } from './sectionMotion';
import { engineDictionaries } from '../i18n';
import { SafeImage } from '../../components/ui';

export const LoveStorySection: React.FC<SectionCommonProps> = ({
  config,
  theme,
  reducedMotion,
}) => {
  if (!config.kisahCinta || config.kisahCinta.length === 0) return null;

  const dict = engineDictionaries[config.bahasa || 'id'];
  const accentColor = config.tampilan.warnaAksen || theme.colors.accent;
  const headingFont = config.tampilan.fontJudul || theme.fonts.heading;
  const motionProps = getSectionMotionProps(theme.animationPreset, reducedMotion);

  return (
    <section
      id="section-loveStory"
      style={{
        backgroundColor: theme.colors.backgroundAlt,
        color: theme.colors.text,
      }}
      className="py-14 sm:py-20 px-4 sm:px-8"
    >
      <motion.div {...motionProps} className="max-w-xl mx-auto space-y-8">
        <div className="text-center space-y-2">
          <div
            style={{ color: accentColor }}
            className="w-36 sm:w-44 h-6 mx-auto"
            dangerouslySetInnerHTML={{ __html: theme.assets.dividerSvg }}
          />
          <h2
            style={{ fontFamily: headingFont }}
            className="text-2xl sm:text-3xl font-semibold"
          >
            {dict.kisahCintaJudul}
          </h2>
        </div>

        <div className="space-y-5">
          {config.kisahCinta.map((item, idx) => (
            <article
              key={`${item.tahun}-${idx}`}
              style={{
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
                borderRadius: theme.radius.card,
                boxShadow: theme.shadow.card,
              }}
              className="p-4 sm:p-5 border flex flex-col sm:flex-row gap-4 items-start"
            >
              {item.foto && (
                <div className="w-full sm:w-28 h-40 sm:h-28 rounded-xl overflow-hidden shrink-0">
                  <SafeImage
                    src={item.foto}
                    alt={item.judul}
                    loading="lazy"
                    fallbackColors={[theme.colors.background, accentColor, theme.colors.text]}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="space-y-1.5 min-w-0">
                <span
                  style={{ color: accentColor }}
                  className="text-xs font-semibold tracking-wider uppercase tabular-nums"
                >
                  {item.tahun}
                </span>
                <h3
                  style={{ fontFamily: headingFont }}
                  className="text-lg font-semibold break-words"
                >
                  {item.judul}
                </h3>
                <p
                  style={{ color: theme.colors.textMuted }}
                  className="text-xs sm:text-sm leading-relaxed break-words"
                >
                  {item.cerita}
                </p>
              </div>
            </article>
          ))}
        </div>
      </motion.div>
    </section>
  );
};

export default LoveStorySection;
