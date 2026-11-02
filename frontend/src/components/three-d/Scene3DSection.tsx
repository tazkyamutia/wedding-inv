import React from 'react';
import { useCapability3D } from '../../hooks/useCapability3D';

export interface Scene3DSectionProps {
  children: React.ReactNode;
  perspectivePx?: number;
  as?: 'section' | 'div';
  className?: string;
}

/**
 * <Scene3DSection>: Pembungkus section yang menyiapkan perspective CSS 3D
 * dan batas kedalaman (transform-style: preserve-3d).
 * Otomatis menjadi kontainer 2D biasa bila useCapability3D().css3d bernilai false.
 */
export const Scene3DSection: React.FC<Scene3DSectionProps> = ({
  children,
  perspectivePx = 1200,
  as: Tag = 'section',
  className = '',
}) => {
  const { css3d } = useCapability3D(true);

  return (
    <Tag
      style={
        css3d
          ? {
              perspective: `${perspectivePx}px`,
            }
          : undefined
      }
      className={`relative ${className}`}
    >
      <div
        style={
          css3d
            ? {
                transformStyle: 'preserve-3d',
              }
            : undefined
        }
        className="relative w-full h-full"
      >
        {children}
      </div>
    </Tag>
  );
};
