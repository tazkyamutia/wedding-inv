/**
 * Panel samping halaman pratinjau Pixel Quest (desktop).
 *
 * Melanjutkan dunia pixel undangan di kanan sebagai satu panorama: skala pixel
 * dan garis rumput sama dengan kolom undangan, langit malam berbintang, dan
 * kapel kecil (pengantin & bulan sudah ada di kanan, jadi tidak diulang).
 */
import React, { useMemo } from 'react';
import './pixel-quest.css';
import type { InvitationConfig } from '../../types';
import { configToSKData } from '../sekar-kencana/adapter';
import { tanggalPanjang, useGoogleFont } from '../shared/useStoryInvitation';
import { PixelHeart, PixelScene } from './pixels';

const FONT_HREF = 'https://fonts.googleapis.com/css2?family=Pixelify+Sans:wght@400;500;600;700&family=Press+Start+2P&display=swap';

export const PixelSidePanel: React.FC<{ config: InvitationConfig; reducedMotion?: boolean }> = ({ config, reducedMotion }) => {
  useGoogleFont('pq-fonts', FONT_HREF);
  const data = useMemo(() => configToSKData(config), [config]);
  const tanggal = tanggalPanjang(data.acara[0]?.tanggal || data.waktuUtama.slice(0, 10));

  return (
    <div className={`pq-root pq-side ${reducedMotion ? 'pq-reduced' : ''}`}>
      {/* skala pixel 3 = sama dengan kolom undangan, jadi kiri & kanan satu panorama */}
      <PixelScene className="pq-side-scene" scale={3} moon={false} chapel />
      <div className="pq-side-text">
        <h1 className="pq-side-names">
          <span>{data.wanita.namaPanggilan}</span>
          <PixelHeart className="pq-side-heart" />
          <span>{data.pria.namaPanggilan}</span>
        </h1>
        <p className="pq-side-sub">A Love Quest</p>
        <p className="pq-hero-date">{tanggal}</p>
      </div>
      <div className="pq-side-edge" aria-hidden="true" />
    </div>
  );
};

export default PixelSidePanel;
