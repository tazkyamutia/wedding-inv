import React, { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { getSectionMotionProps, SectionCommonProps } from './sectionMotion';
import { engineDictionaries } from '../i18n';
import { SafeImage } from '../../components/ui';

export const GallerySection: React.FC<SectionCommonProps> = ({
  config,
  theme,
  reducedMotion,
}) => {
  const photos = config.galeri || [];
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const total = photos.length;

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev === null ? null : (prev - 1 + total) % total));
  }, [total]);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev === null ? null : (prev + 1) % total));
  }, [total]);

  useEffect(() => {
    if (activeIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'ArrowRight') goNext();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, goPrev, goNext]);

  if (total === 0) return null;

  const dict = engineDictionaries[config.bahasa || 'id'];
  const accentColor = config.tampilan.warnaAksen || theme.colors.accent;
  const headingFont = config.tampilan.fontJudul || theme.fonts.heading;
  const motionProps = getSectionMotionProps(theme.animationPreset, reducedMotion);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.touches[0]?.clientX ?? null);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX;
    const delta = endX - touchStartX;
    if (delta > 45) goPrev();
    if (delta < -45) goNext();
    setTouchStartX(null);
  };

  const activePhoto = activeIndex !== null ? photos[activeIndex] : null;

  return (
    <section
      id="section-gallery"
      style={{
        backgroundColor: theme.colors.background,
        color: theme.colors.text,
      }}
      className="py-12 sm:py-16 px-4 sm:px-6"
    >
      <motion.div {...motionProps} className="max-w-xl mx-auto space-y-6">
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
            {dict.galeriJudul}
          </h2>
          <p style={{ color: theme.colors.textMuted }} className="text-xs sm:text-sm text-balance max-w-sm mx-auto">
            {dict.galeriSubjudul}
          </p>
        </div>

        {/* 2-Column Responsive Photo Grid */}
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
          {photos.map((photo, index) => (
            <button
              key={`${photo.url}-${index}`}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={photo.caption || `Foto galeri ${index + 1}`}
              style={{
                borderRadius: theme.radius.badge === '9999px' ? '16px' : theme.radius.card,
                borderColor: theme.colors.border,
              }}
              className="group relative aspect-[4/5] w-full overflow-hidden border cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-current"
            >
              <SafeImage
                src={photo.url}
                alt={photo.caption || `Momen ${index + 1}`}
                loading="lazy"
                fallbackColors={[theme.colors.background, accentColor, theme.colors.text]}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </button>
          ))}
        </div>
      </motion.div>

      {/* Lightbox Modal with Keyboard & Touch Swipe */}
      {activeIndex !== null && activePhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Lightbox Galeri Foto"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="fixed inset-0 z-50 bg-black/90 flex flex-col items-center justify-between p-4 select-none"
        >
          <div className="w-full flex items-center justify-between text-white text-xs">
            <span className="tabular-nums">
              {activeIndex + 1} / {total}
            </span>
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              aria-label="Tutup foto"
              className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="relative flex-1 w-full max-w-2xl flex items-center justify-center my-2 overflow-hidden">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Foto sebelumnya"
              className="absolute left-2 z-10 min-w-[44px] min-h-[44px] rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            <SafeImage
              src={activePhoto.url}
              alt={activePhoto.caption || ''}
              className="max-h-[75vh] max-w-full object-contain rounded-xl"
            />

            <button
              type="button"
              onClick={goNext}
              aria-label="Foto berikutnya"
              className="absolute right-2 z-10 min-w-[44px] min-h-[44px] rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>

          <div className="text-center text-white/90 text-xs sm:text-sm pb-2 min-h-[28px]">
            {activePhoto.caption}
          </div>
        </div>
      )}
    </section>
  );
};

export default GallerySection;
