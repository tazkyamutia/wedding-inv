import React from 'react';
import { InvitationConfig } from '../../types';
import { ThemeDefinition } from '../../themes/types';
import { ClassicCover } from './ClassicCover';
import { Parallax3DCover } from './Parallax3DCover';
import { Gate3DCover } from './Gate3DCover';
import { Envelope3DCover } from './Envelope3DCover';

export interface CoverProps {
  config: InvitationConfig;
  theme: ThemeDefinition;
  guestName: string;
  onOpen: () => void;
  opened: boolean;
  reducedMotion: boolean;
  disableWebGL?: boolean;
  embedded?: boolean;
}

export interface CoverVariant {
  id: 'classic' | 'parallax3d' | 'gate3d' | 'envelope3d' | string;
  nama: string;
  is3D: boolean;
  Component: React.ComponentType<CoverProps>;
}

const coverVariantsMap: Record<string, CoverVariant> = {
  classic: {
    id: 'classic',
    nama: 'Sampul Klasik 2D',
    is3D: false,
    Component: ClassicCover,
  },
  parallax3d: {
    id: 'parallax3d',
    nama: 'Ilustrasi Berlapis Parallax 3D',
    is3D: true,
    Component: Parallax3DCover,
  },
  gate3d: {
    id: 'gate3d',
    nama: 'Gerbang Pelaminan 3D',
    is3D: true,
    Component: Gate3DCover,
  },
  envelope3d: {
    id: 'envelope3d',
    nama: 'Amplop Segel Lilin 3D',
    is3D: true,
    Component: Envelope3DCover,
  },
};

export function registerCoverVariant(variant: CoverVariant): void {
  coverVariantsMap[variant.id] = variant;
}

/**
 * Mengambil varian sampul berdasarkan ID.
 * Apabila efek 3D tidak diizinkan (canUse3D === false) dan varian yang diminta
 * adalah varian 3D, otomatis jatuh ke varian 2D "classic" tanpa error.
 */
export function getCoverVariant(id?: string, canUse3D = true): CoverVariant {
  const requested = id && coverVariantsMap[id] ? coverVariantsMap[id] : coverVariantsMap.classic;
  if (requested.is3D && !canUse3D) {
    return coverVariantsMap.classic;
  }
  return requested;
}

export function listRegisteredCoverVariants(): CoverVariant[] {
  return Object.values(coverVariantsMap);
}
