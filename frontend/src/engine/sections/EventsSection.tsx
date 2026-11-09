import React from 'react';
import { motion } from 'motion/react';
import { Calendar, CalendarPlus, Clock, ExternalLink, MapPin, Ticket } from 'lucide-react';
import { getSectionMotionProps, SectionCommonProps } from './sectionMotion';
import { engineDictionaries } from '../i18n';
import { formatTanggalLengkap } from '../../lib/date';
import { buatFileIcs, unduhIcs } from '../../lib/ics';
import { AcaraItem } from '../../types';
import { getEventCulturalLabels } from '../layoutVariants';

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

  const kat = theme.kategori;
  const labels = getEventCulturalLabels(theme);

  const isAdat = kat === 'Adat Nusantara';
  const isMinimal = kat === 'Minimalis';
  const isLuxury = kat === 'Luxury';
  const isVintage = kat === 'Vintage';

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
      className="py-14 sm:py-20 px-4 sm:px-8"
    >
      <motion.div {...motionProps} className="w-full max-w-5xl lg:max-w-6xl mx-auto space-y-10 sm:space-y-14">
        <div className="text-center space-y-3">
          <div
            style={{ color: accentColor }}
            className="w-40 sm:w-52 h-6 mx-auto"
            dangerouslySetInnerHTML={{ __html: theme.assets.dividerSvg }}
          />
          {labels.badge && (
            <span
              style={{ color: accentColor }}
              className="text-xs sm:text-sm font-semibold tracking-[0.25em] uppercase"
            >
              {labels.badge}
            </span>
          )}
          <h2
            style={{ fontFamily: headingFont }}
            className="text-2xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-balance"
          >
            {dict.rangkaianAcara}
          </h2>
        </div>

        {/* ============================================================== */}
        {/* 5 ARSITEKTUR LAYOUT RANGKAIAN ACARA SESUAI KATEGORI & ADAT     */}
        {/* ============================================================== */}

        {isMinimal ? (
          /* 1. MINIMALIS: Split Horizontal Cards with Bold Dates */
          <div className="space-y-6 max-w-2xl mx-auto">
            {config.acara.map((acara, idx) => {
              const [, , tgl] = (acara.tanggal || '2026-12-12').split('-');
              return (
                <div
                  key={acara.id}
                  className="border-t-2 pt-6 grid grid-cols-1 sm:grid-cols-12 gap-4 items-start"
                  style={{ borderColor: accentColor }}
                >
                  {/* Left Column: Big Date */}
                  <div className="sm:col-span-4 space-y-0.5">
                    <span className="text-4xl sm:text-5xl font-light tabular-nums leading-none text-ink">
                      {tgl}
                    </span>
                    <p className="text-xs font-mono uppercase tracking-widest text-ink-muted pt-1">
                      {formatTanggalLengkap(acara.tanggal, config.bahasa).split(' ').slice(1).join(' ')}
                    </p>
                    <p style={{ color: accentColor }} className="text-xs font-semibold">
                      {acara.jamMulai} - {acara.jamSelesai || 'Selesai'} {config.zonaWaktu}
                    </p>
                  </div>

                  {/* Right Column: Event Details */}
                  <div className="sm:col-span-8 space-y-2">
                    <span className="text-[10px] font-mono tracking-widest text-ink-muted">
                      0{idx + 1} / EVENT
                    </span>
                    <h3 style={{ fontFamily: headingFont }} className="text-xl font-semibold text-ink">
                      {acara.nama}
                    </h3>
                    <p style={{ color: theme.colors.textMuted }} className="text-xs leading-relaxed">
                      {acara.lokasi} — {acara.alamat}
                    </p>
                    <div className="flex items-center gap-3 pt-2">
                      {acara.linkPeta && (
                        <a
                          href={acara.linkPeta}
                          target="_blank"
                          rel="noreferrer"
                          style={{ color: accentColor }}
                          className="text-xs font-semibold inline-flex items-center gap-1 hover:underline"
                        >
                          <MapPin className="w-3.5 h-3.5" />
                          <span>Google Maps</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => handleSaveCalendar(acara)}
                        className="text-xs text-ink-muted hover:text-ink inline-flex items-center gap-1 cursor-pointer font-medium"
                      >
                        <CalendarPlus className="w-3.5 h-3.5" />
                        <span>Simpan Kalender</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : isVintage ? (
          /* 2. VINTAGE: Boarding Pass / Ticket Stub Layout with Dashed Dividers */
          <div className="space-y-6 max-w-xl mx-auto">
            {config.acara.map((acara, idx) => (
              <div
                key={acara.id}
                style={{
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                }}
                className="border-2 border-dashed p-6 rounded-lg relative overflow-hidden space-y-4 shadow-sm"
              >
                {/* Vintage Ticket Notches */}
                <div className="w-6 h-6 rounded-full bg-ivory border-r-2 border-dashed absolute -left-3 top-1/2 -translate-y-1/2" style={{ borderColor: theme.colors.border }} />
                <div className="w-6 h-6 rounded-full bg-ivory border-l-2 border-dashed absolute -right-3 top-1/2 -translate-y-1/2" style={{ borderColor: theme.colors.border }} />

                <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: theme.colors.border }}>
                  <div className="inline-flex items-center gap-2">
                    <Ticket className="w-4 h-4 text-amber-700" />
                    <span className="text-[11px] font-mono uppercase tracking-widest text-stone-600">
                      OFFICIAL ADMISSION #{idx + 1}
                    </span>
                  </div>
                  <span className="text-xs font-mono font-bold text-amber-800">
                    {formatTanggalLengkap(acara.tanggal, config.bahasa)}
                  </span>
                </div>

                <div className="space-y-1">
                  <h3 style={{ fontFamily: headingFont }} className="text-xl font-bold text-stone-800">
                    {acara.nama}
                  </h3>
                  <p className="text-xs text-stone-600">
                    Waktu: {acara.jamMulai} - {acara.jamSelesai || 'Selesai'} {config.zonaWaktu}
                  </p>
                  <p className="text-xs text-stone-500 pt-1">
                    Lokasi: <strong>{acara.lokasi}</strong> ({acara.alamat})
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 pt-2">
                  {acara.linkPeta && (
                    <a
                      href={acara.linkPeta}
                      target="_blank"
                      rel="noreferrer"
                      style={{ backgroundColor: accentColor, color: theme.colors.accentContrast }}
                      className="px-4 py-2 rounded text-xs font-semibold inline-flex items-center gap-1.5 hover:opacity-90 transition-opacity"
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      <span>Petunjuk Arah</span>
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => handleSaveCalendar(acara)}
                    className="px-3.5 py-2 rounded border text-xs font-medium inline-flex items-center gap-1.5 bg-white text-stone-700 hover:bg-stone-50 cursor-pointer"
                  >
                    <CalendarPlus className="w-3.5 h-3.5" />
                    <span>Kalender</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : isLuxury ? (
          /* 3. LUXURY: Gala Invitation Cards with Gold Foil Borders */
          <div className="space-y-8 w-full max-w-3xl lg:max-w-4xl mx-auto">
            {config.acara.map((acara, idx) => (
              <div
                key={acara.id}
                style={{
                  backgroundColor: theme.colors.surface,
                  borderColor: accentColor,
                  borderRadius: '24px',
                  boxShadow: theme.shadow.floating,
                }}
                className="p-8 sm:p-12 border-2 outline outline-1 sm:outline-2 outline-offset-4 sm:outline-offset-6 outline-amber-500/30 text-center space-y-6 rounded-3xl"
              >
                <div className="inline-block px-4 py-1.5 rounded-full border border-amber-500/40 text-xs tracking-[0.25em] uppercase text-amber-500 font-semibold">
                  CEREMONIAL PART 0{idx + 1}
                </div>
                <h3 style={{ fontFamily: headingFont }} className="text-2xl sm:text-4xl font-bold tracking-wide">
                  {acara.nama}
                </h3>
                <div className="h-0.5 w-16 mx-auto rounded-full" style={{ backgroundColor: accentColor }} />
                <div className="space-y-1 text-xs sm:text-sm">
                  <p className="font-semibold text-ink">
                    {formatTanggalLengkap(acara.tanggal, config.bahasa)}
                  </p>
                  <p style={{ color: accentColor }} className="font-mono text-xs">
                    {acara.jamMulai} - {acara.jamSelesai || 'Selesai'} {config.zonaWaktu}
                  </p>
                  <p style={{ color: theme.colors.textMuted }} className="pt-2 max-w-md mx-auto">
                    {acara.lokasi} — {acara.alamat}
                  </p>
                </div>
                <div className="flex justify-center flex-wrap gap-3 pt-3">
                  {acara.linkPeta && (
                    <a
                      href={acara.linkPeta}
                      target="_blank"
                      rel="noreferrer"
                      style={{ backgroundColor: accentColor, color: theme.colors.accentContrast }}
                      className="px-5 py-2.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 shadow-md hover:opacity-90 cursor-pointer"
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{dict.bukaPeta}</span>
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => handleSaveCalendar(acara)}
                    className="px-4 py-2.5 rounded-full border text-xs font-medium inline-flex items-center gap-1.5 bg-surface text-ink hover:bg-ivory cursor-pointer"
                  >
                    <CalendarPlus className="w-3.5 h-3.5" />
                    <span>Ingatkan Saya</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : isAdat ? (
          /* 4. ADAT NUSANTARA: Vertical Sacred Timeline with Cultural Thread */
          <div className="relative max-w-xl mx-auto pl-6 sm:pl-8 border-l-2 border-dashed space-y-8" style={{ borderColor: accentColor }}>
            {config.acara.map((acara, idx) => (
              <div key={acara.id} className="relative space-y-3">
                {/* Traditional Cultural Milestone Node */}
                <span
                  style={{ backgroundColor: accentColor }}
                  className="absolute -left-[31px] sm:-left-[39px] top-1.5 w-5 h-5 rounded-full border-4 border-ivory shadow-sm"
                />

                <div
                  style={{
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.border,
                    borderRadius: theme.radius.card,
                    boxShadow: theme.shadow.card,
                  }}
                  className="p-5 sm:p-6 border space-y-4"
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span
                      style={{ backgroundColor: theme.colors.accentSoft, color: accentColor }}
                      className="px-3 py-0.5 rounded-full text-[11px] font-semibold tracking-wider uppercase border border-current/20"
                    >
                      {idx === 0 ? labels.primaryTitle : labels.secondaryTitle}
                    </span>
                    <span className="text-xs font-medium text-ink-muted">
                      {formatTanggalLengkap(acara.tanggal, config.bahasa)}
                    </span>
                  </div>

                  <h3 style={{ fontFamily: headingFont }} className="text-xl sm:text-2xl font-semibold">
                    {acara.nama}
                  </h3>

                  <div className="space-y-1.5 text-xs sm:text-sm" style={{ color: theme.colors.textMuted }}>
                    <p className="flex items-center gap-2">
                      <Clock className="w-4 h-4 shrink-0" style={{ color: accentColor }} />
                      <span>
                        Pukul {acara.jamMulai} - {acara.jamSelesai || 'Selesai'} {config.zonaWaktu}
                      </span>
                    </p>
                    <p className="flex items-start gap-2 pt-1">
                      <MapPin className="w-4 h-4 shrink-0 mt-0.5" style={{ color: accentColor }} />
                      <span>
                        <strong>{acara.lokasi}</strong> — {acara.alamat}
                      </span>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 pt-2">
                    {acara.linkPeta && (
                      <a
                        href={acara.linkPeta}
                        target="_blank"
                        rel="noreferrer"
                        style={{
                          backgroundColor: accentColor,
                          color: theme.colors.accentContrast,
                          borderRadius: theme.radius.button,
                        }}
                        className="px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5 transition-opacity hover:opacity-90"
                      >
                        <MapPin className="w-3.5 h-3.5" />
                        <span>{dict.bukaPeta}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => handleSaveCalendar(acara)}
                      style={{
                        borderColor: theme.colors.border,
                        borderRadius: theme.radius.button,
                      }}
                      className="px-3.5 py-2 border text-xs font-medium inline-flex items-center gap-1.5 bg-surface hover:bg-ivory transition-colors cursor-pointer"
                    >
                      <CalendarPlus className="w-3.5 h-3.5" style={{ color: accentColor }} />
                      <span>{dict.simpanKalender}</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* 5. FLORAL & ELEGAN / DEFAULT: Dual Side-by-Side Cards on Desktop */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl lg:max-w-5xl mx-auto">
            {config.acara.map((acara) => (
              <div
                key={acara.id}
                style={{
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                  borderRadius: theme.radius.card,
                  boxShadow: theme.shadow.card,
                }}
                className="p-6 sm:p-8 border space-y-5 flex flex-col justify-between rounded-3xl"
              >
                <div className="space-y-2">
                  <div className="w-8 h-8 rounded-full bg-rose-50 flex items-center justify-center text-rose-700">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <h3 style={{ fontFamily: headingFont }} className="text-xl font-semibold">
                    {acara.nama}
                  </h3>
                  <div style={{ color: theme.colors.textMuted }} className="space-y-1 text-xs">
                    <p className="font-medium text-ink">
                      {formatTanggalLengkap(acara.tanggal, config.bahasa)}
                    </p>
                    <p>
                      {acara.jamMulai} - {acara.jamSelesai || 'Selesai'} {config.zonaWaktu}
                    </p>
                    <p className="pt-1">
                      <strong>{acara.lokasi}</strong> — {acara.alamat}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2">
                  {acara.linkPeta && (
                    <a
                      href={acara.linkPeta}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        backgroundColor: accentColor,
                        color: theme.colors.accentContrast,
                        borderRadius: theme.radius.button,
                      }}
                      className="px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5 transition-opacity hover:opacity-90"
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{dict.bukaPeta}</span>
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => handleSaveCalendar(acara)}
                    style={{
                      borderColor: theme.colors.border,
                      borderRadius: theme.radius.button,
                    }}
                    className="px-3 py-2 border text-xs font-medium inline-flex items-center gap-1.5 bg-surface hover:bg-ivory transition-colors cursor-pointer"
                  >
                    <CalendarPlus className="w-3.5 h-3.5" />
                    <span>Kalender</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </section>
  );
};

export default EventsSection;
