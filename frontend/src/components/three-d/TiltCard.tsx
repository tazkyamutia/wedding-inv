import React, { useRef, useState } from 'react';
import { useCapability3D } from '../../hooks/useCapability3D';

export interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  /** Sudut kemiringan maksimum dalam derajat (default: 10 derajat sesuai spesifikasi) */
  maxTiltDeg?: number;
  perspectivePx?: number;
  glare?: boolean;
  liftOnHover?: boolean;
  disabled?: boolean;
}

/**
 * <TiltCard>: Kartu miring mengikuti kursor/sentuhan dengan kilau (glare) yang bergerak,
 * maksimum 10 derajat, kembali halus saat dilepas. Dipakai untuk kartu template dan harga.
 * Otomatis jatuh ke tampilan 2D statis bila useCapability3D().css3d bernilai false.
 */
export const TiltCard: React.FC<TiltCardProps> = ({
  children,
  className = '',
  maxTiltDeg = 10,
  perspectivePx = 1100,
  glare = true,
  liftOnHover = true,
  disabled = false,
}) => {
  const { css3d } = useCapability3D(true);
  const active3D = css3d && !disabled;

  const cardRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({
    rotateX: 0,
    rotateY: 0,
    glareX: 50,
    glareY: 30,
    hovered: false,
  });

  const clampedMax = Math.min(10, Math.max(1, maxTiltDeg));

  const updateFromClientXY = (clientX: number, clientY: number) => {
    if (!active3D || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (clientX - rect.left) / Math.max(1, rect.width)));
    const y = Math.min(1, Math.max(0, (clientY - rect.top) / Math.max(1, rect.height)));

    const rotateY = (x - 0.5) * clampedMax * 2;
    const rotateX = (0.5 - y) * clampedMax * 2;

    setTilt({
      rotateX: Number(rotateX.toFixed(2)),
      rotateY: Number(rotateY.toFixed(2)),
      glareX: Math.round(x * 100),
      glareY: Math.round(y * 100),
      hovered: true,
    });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    updateFromClientXY(e.clientX, e.clientY);
  };

  const handlePointerLeave = () => {
    if (!active3D) return;
    setTilt({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 30, hovered: false });
  };

  if (!active3D) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div style={{ perspective: `${perspectivePx}px` }} className="w-full h-full">
      <div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerDown={(e) => updateFromClientXY(e.clientX, e.clientY)}
        onPointerUp={handlePointerLeave}
        onPointerCancel={handlePointerLeave}
        onPointerLeave={handlePointerLeave}
        style={{
          transformStyle: 'preserve-3d',
          transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg) translateZ(${
            tilt.hovered && liftOnHover ? '6px' : '0px'
          })`,
          transition: tilt.hovered
            ? 'transform 130ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 220ms ease'
            : 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 520ms ease',
        }}
        className={`relative will-change-transform ${className}`}
      >
        {children}

        {glare && (
          <div
            aria-hidden="true"
            style={{
              background: `radial-gradient(circle at ${tilt.glareX}% ${tilt.glareY}%, rgba(255, 250, 244, 0.48), rgba(184, 102, 90, 0.06) 45%, transparent 72%)`,
              opacity: tilt.hovered ? 1 : 0,
              transform: 'translateZ(1px)',
            }}
            className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
          />
        )}
      </div>
    </div>
  );
};

// Alias untuk kompatibilitas
export const TiltCard3D = TiltCard;

export interface DepthLayer3DProps {
  children: React.ReactNode;
  depthZ?: number;
  className?: string;
}

export const DepthLayer3D: React.FC<DepthLayer3DProps> = ({
  children,
  depthZ = 18,
  className = '',
}) => {
  const { css3d } = useCapability3D(true);

  return (
    <div
      style={
        css3d
          ? {
              transform: `translateZ(${depthZ}px)`,
              transformStyle: 'preserve-3d',
            }
          : undefined
      }
      className={className}
    >
      {children}
    </div>
  );
};
