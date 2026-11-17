/**
 * Panel samping halaman pratinjau Meadow Diorama (desktop).
 *
 * Tampil sebagai halaman kiri dari buku yang terbuka: diorama yang sama
 * dengan undangan di kanan, nama pasangan, dan tanggal. Suasananya ikut buku
 * di kanan: berubah senja saat bab penutup dibuka.
 */
import React, { useMemo } from 'react';
import './meadow-diorama.css';
import type { InvitationConfig, SectionId } from '../../types';
import { configToSKData } from '../sekar-kencana/adapter';
import { tanggalPanjang, useGoogleFont } from '../shared/useStoryInvitation';
import { Diorama } from './diorama';

const FONT_HREF =
  'https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;1,9..144,400;1,9..144,500&family=Caveat:wght@500;600&display=swap';

export const MeadowSidePanel: React.FC<{
  config: InvitationConfig;
  active: SectionId;
  reducedMotion?: boolean;
}> = ({ config, active, reducedMotion }) => {
  useGoogleFont('md-fonts', FONT_HREF);
  const data = useMemo(() => configToSKData(config), [config]);
  const tone = active === 'closing' ? 'dusk' : 'day';
  const tanggal = tanggalPanjang(data.acara[0]?.tanggal || data.waktuUtama.slice(0, 10));

  return (
    <div className={`md-root md-side ${reducedMotion ? 'md-reduced' : ''}`}>
      <Diorama tone={tone} className="md-side-diorama" key={tone} />

      <div className="md-side-text">
        <h1 className="md-side-names">
          {data.wanita.namaPanggilan}
          <em>&amp;</em>
          {data.pria.namaPanggilan}
        </h1>
        <p className="md-ribbon">{tanggal}</p>
      </div>

      <div className="md-side-spine" aria-hidden="true" />
    </div>
  );
};

export default MeadowSidePanel;
