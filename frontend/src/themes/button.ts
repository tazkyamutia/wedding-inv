import type { CSSProperties } from 'react';
import { ThemeDefinition } from './types';

/**
 * Gaya tombol utama (mis. "Buka Undangan") menurut token `finish` tema.
 * Semua sampul memakai helper ini supaya tidak ada percabangan per tema.
 */
export function primaryButtonStyle(theme: ThemeDefinition, accent: string): CSSProperties {
  if (theme.finish === 'hairline') {
    return {
      backgroundColor: theme.colors.accentSoft,
      color: theme.colors.text,
      border: `1px solid ${accent}`,
      borderRadius: theme.radius.button,
      textTransform: 'uppercase',
      letterSpacing: '0.28em',
      fontWeight: 500,
      backdropFilter: 'blur(6px)',
    };
  }
  return {
    backgroundColor: accent,
    color: theme.colors.accentContrast,
    borderRadius: theme.radius.button,
  };
}
