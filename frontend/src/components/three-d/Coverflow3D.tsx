import React, { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useCapability3D } from '../../hooks/useCapability3D';

export interface Coverflow3DProps {
  children: React.ReactNode;
  initialIndex?: number;
  onChangeIndex?: (index: number) => void;
  ariaLabel?: string;
  stageHeightClass?: string;
  className?: string;
}

/**
 * <Coverflow3D>: Carousel coverflow dengan item tengah menghadap depan dan sisi berputar 3D,
 * mendukung swipe sentuhan/pointer, panah keyboard (ArrowLeft/ArrowRight), dan indikator.
 * Otomatis jatuh ke carousel 2D rapi bila useCapability3D().css3d bernilai false.
 */
export const Coverflow3D: React.FC<Coverflow3DProps> = ({
  children,
  initialIndex = 0,
  onChangeIndex,
  ariaLabel = 'Galeri Coverflow 3D',
  stageHeightClass = 'min-h-[550px] sm:min-h-[590px]',
  className = '',
}) => {
  const { css3d } = useCapability3D(true);
  const items = React.Children.toArray(children);
  const count = items.length;

  const [activeIndex, setActiveIndex] = useState(() =>
    Math.min(Math.max(0, initialIndex), Math.max(0, count - 1))
  );
  const pointerStartX = useRef<number | null>(null);

  if (count === 0) return null;

  const goTo = (index: number) => {
    const clamped = (index + count) % count;
    setActiveIndex(clamped);
    onChangeIndex?.(clamped);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goTo(activeIndex - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goTo(activeIndex + 1);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    pointerStartX.current = e.clientX;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerStartX.current === null) return;
    const deltaX = e.clientX - pointerStartX.current;
    pointerStartX.current = null;
    if (Math.abs(deltaX) > 36) {
      if (deltaX < 0) goTo(activeIndex + 1);
      else goTo(activeIndex - 1);
    }
  };

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      className={`relative focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-clay rounded-3xl p-2 select-none ${className}`}
    >
      {/* Stage */}
      <div
        style={css3d ? { perspective: '1200px', transformStyle: 'preserve-3d' } : undefined}
        className={`relative ${stageHeightClass} w-full flex items-center justify-center overflow-hidden py-4`}
      >
        {items.map((child, idx) => {
          const offset = idx - activeIndex;
          const absOffset = Math.abs(offset);
          const isVisible = absOffset <= 2;

          if (!isVisible) return null;

          // 3D vs 2D transform math
          const translateX = offset * (css3d ? 175 : 240);
          const translateZ = css3d ? (offset === 0 ? 45 : -absOffset * 85) : 0;
          const rotateY = css3d ? offset * -34 : 0;
          const scale = css3d ? 1 : offset === 0 ? 1 : 0.92;
          const opacity = offset === 0 ? 1 : absOffset === 1 ? 0.8 : 0.45;
          const zIndex = 20 - absOffset * 5;

          return (
            <div
              key={idx}
              role="group"
              aria-roledescription="slide"
              aria-label={`Item ${idx + 1} dari ${count}`}
              aria-hidden={offset !== 0}
              onClick={() => {
                if (offset !== 0) goTo(idx);
              }}
              style={{
                zIndex,
                opacity,
                transform: css3d
                  ? `translateX(${translateX}px) translateZ(${translateZ}px) rotateY(${rotateY}deg)`
                  : `translateX(${translateX}px) scale(${scale})`,
                transition: css3d
                  ? 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1), opacity 360ms ease'
                  : 'opacity 200ms ease',
              }}
              className={`absolute w-[238px] sm:w-[272px] ${
                offset !== 0 ? 'cursor-pointer' : ''
              }`}
            >
              {child}
            </div>
          );
        })}
      </div>

      {/* Controls & Indicators */}
      <div className="mt-3 flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => goTo(activeIndex - 1)}
          aria-label="Slide sebelumnya"
          className="min-w-[44px] min-h-[44px] rounded-full bg-surface border border-border-warm text-ink hover:border-rose-clay flex items-center justify-center shadow-xs transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2" role="tablist" aria-label="Pilih slide">
          {items.map((_, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={idx}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Tampilkan item ${idx + 1}`}
                onClick={() => goTo(idx)}
                className={`h-2.5 rounded-full transition-all cursor-pointer ${
                  active ? 'w-7 bg-rose-clay' : 'w-2.5 bg-border-warm hover:bg-ink-subtle'
                }`}
              />
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => goTo(activeIndex + 1)}
          aria-label="Slide berikutnya"
          className="min-w-[44px] min-h-[44px] rounded-full bg-surface border border-border-warm text-ink hover:border-rose-clay flex items-center justify-center shadow-xs transition-colors cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
