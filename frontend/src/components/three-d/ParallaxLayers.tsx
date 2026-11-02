import React, { useRef, useState } from 'react';
import { useScroll, useMotionValueEvent } from 'motion/react';
import { useCapability3D } from '../../hooks/useCapability3D';

export interface ParallaxLayerItem {
  id: string;
  /** Kedalaman Z dalam piksel (mis. -40, 0, 25, 50) */
  depth: number;
  content: React.ReactNode;
  className?: string;
}

export interface ParallaxLayersProps {
  layers?: ParallaxLayerItem[];
  children?: React.ReactNode;
  perspectivePx?: number;
  maxPointerOffsetPx?: number;
  maxScrollOffsetPx?: number;
  className?: string;
}

/**
 * <ParallaxLayers>: Kontainer berlapis dengan kedalaman (translateZ) yang bergerak
 * berbeda saat scroll (useScroll dari motion) dan gerakan kursor/pointer.
 * Dipakai untuk section ilustrasi dan CTA. Jatuh ke tampilan 2D statis bila css3d=false.
 */
export const ParallaxLayers: React.FC<ParallaxLayersProps> = ({
  layers,
  children,
  perspectivePx = 1000,
  maxPointerOffsetPx = 18,
  maxScrollOffsetPx = 28,
  className = '',
}) => {
  const { css3d } = useCapability3D(true);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [pointerNorm, setPointerNorm] = useState({ x: 0, y: 0 });
  const [scrollFactor, setScrollFactor] = useState(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    if (!css3d) return;
    setScrollFactor(Number(((latest - 0.5) * 2).toFixed(3)));
  });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!css3d || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    setPointerNorm({
      x: Number(nx.toFixed(3)),
      y: Number(ny.toFixed(3)),
    });
  };

  const handlePointerLeave = () => {
    if (!css3d) return;
    setPointerNorm({ x: 0, y: 0 });
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={css3d ? { perspective: `${perspectivePx}px` } : undefined}
      className={`relative overflow-hidden ${className}`}
    >
      <div
        style={
          css3d
            ? {
                transformStyle: 'preserve-3d',
                transform: `rotateX(${(pointerNorm.y * -4).toFixed(2)}deg) rotateY(${(
                  pointerNorm.x * 5
                ).toFixed(2)}deg)`,
                transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
              }
            : undefined
        }
        className="relative w-full h-full"
      >
        {layers &&
          layers.map((layer) => {
            const depthRatio = layer.depth / 50; // normalized depth multiplier
            const tx = css3d ? pointerNorm.x * maxPointerOffsetPx * depthRatio : 0;
            const ty = css3d
              ? pointerNorm.y * maxPointerOffsetPx * depthRatio +
                scrollFactor * maxScrollOffsetPx * depthRatio
              : 0;
            const tz = css3d ? layer.depth : 0;

            return (
              <div
                key={layer.id}
                style={{
                  transform: css3d
                    ? `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, ${tz}px)`
                    : undefined,
                  transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                className={layer.className || ''}
              >
                {layer.content}
              </div>
            );
          })}

        {children}
      </div>
    </div>
  );
};
