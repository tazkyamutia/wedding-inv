import React from 'react';
import { motion } from 'motion/react';
import { Heart } from 'lucide-react';
import { getSectionMotionProps, SectionCommonProps } from './sectionMotion';
import { engineDictionaries } from '../i18n';
import { SafeImage } from '../../components/ui';

export const CoupleSection: React.FC<SectionCommonProps> = ({
  config,
  theme,
  reducedMotion,
}) => {
  const { wanita, pria } = config.mempelai;
  if (!wanita?.namaLengkap && !pria?.namaLengkap) return null;

  const dict = engineDictionaries[config.bahasa || 'id'];
  const accentColor = config.tampilan.warnaAksen || theme.colors.accent;
  const headingFont = config.tampilan.fontJudul || theme.fonts.heading;
  const motionProps = getSectionMotionProps(theme.animationPreset, reducedMotion);

  const profiles = [wanita, pria].filter((p) => p && p.namaLengkap);

  return (
    <section
      id="section-couple"
      style={{
        backgroundColor: theme.colors.background,
        color: theme.colors.text,
      }}
      className="py-14 sm:py-20 px-4 sm:px-8 text-center"
    >
      <motion.div {...motionProps} className="max-w-xl mx-auto space-y-8">
        {/* Quote / Ayat if provided */}
        {config.teksKustom.kutipan && (
          <blockquote
            style={{
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              borderRadius: theme.radius.card,
              boxShadow: theme.shadow.card,
            }}
            className="p-5 sm:p-6 border space-y-2"
          >
            <p
              style={{ color: theme.colors.textMuted }}
              className="text-xs sm:text-sm italic leading-relaxed"
            >
              &ldquo;{config.teksKustom.kutipan}&rdquo;
            </p>
            {config.teksKustom.sumberKutipan && (
              <footer
                style={{ color: accentColor }}
                className="text-xs font-semibold tracking-wide"
              >
                {config.teksKustom.sumberKutipan}
              </footer>
            )}
          </blockquote>
        )}

        {/* Heading & Opening Greeting */}
        <div className="space-y-3">
          <div
            style={{ color: accentColor }}
            className="w-36 sm:w-44 h-6 mx-auto"
            dangerouslySetInnerHTML={{ __html: theme.assets.dividerSvg }}
          />
          <h2
            style={{ fontFamily: headingFont }}
            className="text-2xl sm:text-3xl font-semibold"
          >
            {dict.mempelaiJudul}
          </h2>
          {config.teksKustom.salamPembuka && (
            <p
              style={{ color: theme.colors.textMuted }}
              className="text-xs sm:text-sm leading-relaxed max-w-md mx-auto"
            >
              {config.teksKustom.salamPembuka}
            </p>
          )}
        </div>

        {/* Bride & Groom Cards */}
        <div className="grid grid-cols-1 gap-6 items-center">
          {profiles.map((person, index) => (
            <React.Fragment key={person.namaLengkap}>
              {index === 1 && (
                <div className="flex items-center justify-center py-1">
                  <span
                    style={{
                      backgroundColor: theme.colors.accentSoft,
                      color: accentColor,
                    }}
                    className="w-10 h-10 rounded-full flex items-center justify-center"
                  >
                    <Heart className="w-4 h-4" aria-hidden="true" />
                  </span>
                </div>
              )}

              <div
                style={{
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                  borderRadius: theme.radius.card,
                  boxShadow: theme.shadow.card,
                }}
                className="p-6 border space-y-3"
              >
                <div
                  style={{ borderColor: accentColor }}
                  className="w-28 h-28 sm:w-32 sm:h-32 mx-auto rounded-full overflow-hidden border-2 p-1"
                >
                  <SafeImage
                    src={person.foto}
                    alt={person.namaLengkap}
                    loading="lazy"
                    fallbackColors={[theme.colors.background, accentColor, theme.colors.text]}
                    className="w-full h-full object-cover rounded-full"
                  />
                </div>

                <div className="space-y-1">
                  <p
                    style={{ fontFamily: theme.fonts.script, color: accentColor }}
                    className="text-2xl sm:text-3xl"
                  >
                    {person.namaPanggilan}
                  </p>
                  <h3
                    style={{ fontFamily: headingFont }}
                    className="text-lg sm:text-xl font-semibold break-words"
                  >
                    {person.namaLengkap}
                  </h3>
                  <p
                    style={{ color: theme.colors.textMuted }}
                    className="text-xs sm:text-sm leading-relaxed max-w-sm mx-auto"
                  >
                    {person.orangTua}
                  </p>
                </div>

                {person.instagram && (
                  <p
                    style={{ color: accentColor }}
                    className="text-xs font-medium pt-1 break-all"
                  >
                    {person.instagram}
                  </p>
                )}
              </div>
            </React.Fragment>
          ))}
        </div>
      </motion.div>
    </section>
  );
};

export default CoupleSection;
