import React from 'react';
import { ThemeDefinition } from '../themes/types';

/**
 * Ornamen tema untuk sampul undangan.
 *
 * Dipakai bersama oleh seluruh varian sampul supaya penambahan ornamen tidak
 * menimbulkan percabangan tema di dalam engine: komponen hanya membaca aset dari
 * `ThemeDefinition` dan diam bila tema tidak menyediakannya.
 */

export interface ThemeOrnamentProps {
  theme: ThemeDefinition;
  color: string;
  className?: string;
}

/**
 * Bingkai ornamen penuh yang melingkupi sampul.
 * Digambar di atas bidang warna sampul agar tidak terpotong blok warna seksi.
 */
export const ThemeBorder: React.FC<ThemeOrnamentProps> = ({ theme, color, className = '' }) =>
  theme.assets.borderSvg ? (
    <div
      aria-hidden="true"
      style={{ color }}
      className={`pointer-events-none absolute inset-0 z-20 [&>svg]:w-full [&>svg]:h-full ${className}`}
      dangerouslySetInnerHTML={{ __html: theme.assets.borderSvg }}
    />
  ) : null;

/** Siluet rumah adat / landmark daerah — penanda identitas tema paling cepat terbaca. */
export const ThemeLandmark: React.FC<ThemeOrnamentProps> = ({ theme, color, className = '' }) =>
  theme.assets.landmarkSvg ? (
    <div
      aria-hidden="true"
      style={{ color }}
      className={`pointer-events-none [&>svg]:w-full [&>svg]:h-full ${className}`}
      dangerouslySetInnerHTML={{ __html: theme.assets.landmarkSvg }}
    />
  ) : null;
