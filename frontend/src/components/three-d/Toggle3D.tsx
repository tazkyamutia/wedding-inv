import React from 'react';
import { Box } from 'lucide-react';
import { useCapability3D } from '../../hooks/useCapability3D';

export interface Toggle3DProps {
  className?: string;
}

/**
 * Tombol kecil untuk menyalakan/mematikan efek 3D di seluruh platform ("Efek 3D: Aktif/Mati").
 * Menyimpan preferensi pengguna di localStorage lewat useCapability3D.
 */
export const Toggle3D: React.FC<Toggle3DProps> = ({ className = '' }) => {
  const { css3d, report, toggleUser3D } = useCapability3D(true);

  const handleToggle = () => {
    toggleUser3D(report.userDisabled3D);
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-pressed={css3d}
      title={
        report.reason
          ? `Status 3D: ${report.reason}`
          : 'Klik untuk mematikan atau mengaktifkan efek 3D'
      }
      className={`min-h-[36px] px-3 py-1.5 rounded-xl border border-border-warm bg-surface hover:border-rose-clay/60 text-xs font-medium text-ink inline-flex items-center gap-1.5 transition-colors cursor-pointer ${className}`}
    >
      <Box
        className={`w-3.5 h-3.5 ${css3d ? 'text-rose-clay' : 'text-ink-subtle'}`}
        aria-hidden="true"
      />
      <span>Efek 3D: {css3d ? 'Aktif' : 'Mati'}</span>
    </button>
  );
};
