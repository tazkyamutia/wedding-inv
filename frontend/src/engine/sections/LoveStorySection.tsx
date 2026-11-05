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
      className="py-12 sm:py-16 px-4 sm:px-6"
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
            className="text-2xl sm:text-3xl font-semibold tracking-tight text-balance"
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
              className="p-4 sm:p-5 border space-y-3.5 overflow-hidden"
            >
              {item.foto && (
                <div className="w-full aspect-[16/10] sm:aspect-[16/9] rounded-xl overflow-hidden bg-black/5">
                  <SafeImage
                    src={item.foto}
                    alt={item.judul}
                    loading="lazy"
                    fallbackColors={[theme.colors.background, accentColor, theme.colors.text]}
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-102"
                  />
                </div>
              )}

              <div className="space-y-1.5 min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    style={{
                      backgroundColor: `${accentColor}18`,
                      color: accentColor,
                      borderColor: `${accentColor}40`,
                    }}
                    className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-wider uppercase tabular-nums border"
                  >
                    {item.tahun}
                  </span>
                </div>

                <h3
                  style={{ fontFamily: headingFont }}
                  className="text-lg sm:text-xl font-semibold leading-snug tracking-tight text-balance"
                >
                  {item.judul}
                </h3>

                <p
                  style={{ color: theme.colors.textMuted }}
                  className="text-xs sm:text-sm leading-relaxed text-pretty pt-0.5"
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
