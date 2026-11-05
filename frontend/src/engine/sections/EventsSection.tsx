import React from 'react';
import { motion } from 'motion/react';
import { Calendar,CalendarPlus, Clock, ExternalLink, MapPin } from 'lucide-react';
import { getSectionMotionProps, SectionCommonProps } from './sectionMotion';
import { engineDictionaries } from '../i18n';
import { formatTanggalLengkap } from '../../lib/date';
import { buatFileIcs, unduhIcs } from '../../lib/ics';
import { AcaraItem } from '../../types';

export const EventsSection: React.FC<SectionCommonProps> = ({
  config,
  theme,
  reducedMotion,
}) => {
  if (!config.acara || config.acara.length === 0) return null;

  const dict = engineDictionaries[config.bahasa || 'id'];
  const accentColor = config.tampilan.warnaAksen || theme.colors.accent;
  const headingFont = config.tampilan.fontJudul || theme.fonts.heading;
  const motionProps = getSectionMotionProps(theme.animationPreset, reducedMotion);

  const handleSaveCalendar = (acara: AcaraItem) => {
    const coupleTitle = `${config.mempelai.wanita.namaPanggilan} & ${config.mempelai.pria.namaPanggilan}`;
    const icsContent = buatFileIcs(coupleTitle, acara, config.teksKustom.salamPembuka);
    const safeFileName = `undangan-${coupleTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${acara.nama
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')}.ics`;
    unduhIcs(safeFileName, icsContent);
  };

  return (
    <section
      id="section-events"
      style={{
        backgroundColor: theme.colors.background,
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
            {dict.rangkaianAcara}
          </h2>
        </div>

        <div className="space-y-4">
          {config.acara.map((acara) => (
            <div
              key={acara.id}
              style={{
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
                borderRadius: theme.radius.card,
                boxShadow: theme.shadow.card,
              }}
              className="p-4 sm:p-5 border space-y-3.5"
            >
              <div className="space-y-1">
                <h3
                  style={{ fontFamily: headingFont }}
                  className="text-xl sm:text-2xl font-semibold"
                >
                  {acara.nama}
                </h3>
                <div
                  style={{ color: theme.colors.textMuted }}
                  className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm pt-1"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar
                      className="w-4 h-4 shrink-0"
                      style={{ color: accentColor }}
                      aria-hidden="true"
                    />
                    <span>{formatTanggalLengkap(acara.tanggal, config.bahasa)}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <Clock
                      className="w-4 h-4 shrink-0"
                      style={{ color: accentColor }}
                      aria-hidden="true"
                    />
                    <span>
                      {acara.jamMulai} – {acara.jamSelesai} {config.zonaWaktu}
                    </span>
                  </span>
                </div>
              </div>

              <div
                style={{ borderColor: theme.colors.border }}
                className="pt-3 border-t flex items-start gap-2.5 text-xs sm:text-sm"
              >
                <MapPin
                  className="w-4 h-4 shrink-0 mt-0.5"
                  style={{ color: accentColor }}
                  aria-hidden="true"
                />
                <div className="space-y-0.5 min-w-0">
                  <p className="font-semibold break-words">{acara.lokasi}</p>
                  <p
                    style={{ color: theme.colors.textMuted }}
                    className="leading-relaxed break-words"
                  >
                    {acara.alamat}
                  </p>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-2.5">
                {acara.linkPeta && (
                  <a
                    href={acara.linkPeta}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      backgroundColor: accentColor,
                      color: theme.colors.accentContrast,
                      borderRadius: theme.radius.button,
                    }}
                    className="min-h-[44px] px-4 py-2.5 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-current"
                  >
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{dict.bukaPeta}</span>
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => handleSaveCalendar(acara)}
                  style={{
                    borderColor: theme.colors.border,
                    color: theme.colors.text,
                    borderRadius: theme.radius.button,
                  }}
                  className="min-h-[44px] px-4 py-2.5 text-xs font-medium border inline-flex items-center justify-center gap-1.5 hover:opacity-80 transition-opacity cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-current"
                >
                  <CalendarPlus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{dict.simpanKalender}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  );
};

export default EventsSection;
