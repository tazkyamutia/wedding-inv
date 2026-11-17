/**
 * Jembatan antara engine undangan (InvitationRenderer) dan template khusus
 * yang dirender langsung (Pixel Quest, Meadow Diorama).
 *
 * Berbeda dengan Sekar Kencana yang memakai iframe, template ini bergulir di
 * dalam wadahnya sendiri, jadi cukup diberi tanda `embedded` ketika tampil di
 * panel pratinjau (editor, detail template, riwayat versi).
 */
import React, { useMemo } from 'react';
import { InvitationConfig, SectionId } from '../../types';
import { configToSKData } from '../sekar-kencana/adapter';
import type { SKData } from '../sekar-kencana/data';

export interface StoryTemplateProps {
  data: SKData;
  guest: string;
  autoPlayMusic?: boolean;
  embedded?: boolean;
  /** Dilaporkan setiap bagian yang terbuka berganti (dipakai panel samping pratinjau). */
  onSection?: (id: SectionId) => void;
  /** Permintaan membuka bagian tertentu dari luar (nonce baru = minta lagi). */
  sectionRequest?: { id: SectionId; nonce: number } | null;
}

export interface StoryHostProps {
  config: InvitationConfig;
  mode?: 'live' | 'preview';
  embedded?: boolean;
  guestName?: string;
  invitationId?: string;
  onSection?: StoryTemplateProps['onSection'];
  sectionRequest?: StoryTemplateProps['sectionRequest'];
  Template: React.ComponentType<StoryTemplateProps>;
}

export const StoryHost: React.FC<StoryHostProps> = ({
  config,
  mode = 'preview',
  embedded = false,
  guestName,
  invitationId,
  onSection,
  sectionRequest,
  Template,
}) => {
  const data = useMemo(() => configToSKData(config, { invitationId }), [config, invitationId]);
  const live = mode === 'live' && !embedded;
  return (
    <Template
      data={data}
      guest={guestName || 'Tamu Undangan'}
      autoPlayMusic={live ? (config.musik?.mulaiOtomatis ?? true) : false}
      embedded={!live}
      onSection={onSection}
      sectionRequest={sectionRequest}
    />
  );
};

export default StoryHost;
