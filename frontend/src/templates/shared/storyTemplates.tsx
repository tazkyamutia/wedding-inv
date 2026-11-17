/**
 * Titik masuk (dimuat lazy) untuk template khusus yang dirender langsung.
 * Menerima slug tema dan meneruskan data editor ke template yang cocok.
 */
import React from 'react';
import { InvitationConfig, SectionId } from '../../types';
import { StoryHost, StoryTemplateProps } from './StoryHost';
import { PixelQuestInvitation } from '../pixel-quest/PixelQuestInvitation';
import { MeadowDioramaInvitation } from '../meadow-diorama/MeadowDioramaInvitation';

const TEMPLATES: Record<string, React.ComponentType<StoryTemplateProps>> = {
  'pixel-quest': PixelQuestInvitation,
  'storybook-meadow': MeadowDioramaInvitation,
};

const StoryTemplateHost: React.FC<{
  slug: string;
  config: InvitationConfig;
  mode?: 'live' | 'preview';
  embedded?: boolean;
  guestName?: string;
  invitationId?: string;
  onSection?: (id: SectionId) => void;
  sectionRequest?: { id: SectionId; nonce: number } | null;
}> = ({ slug, ...rest }) => {
  const Template = TEMPLATES[slug];
  if (!Template) return null;
  return <StoryHost {...rest} Template={Template} />;
};

export default StoryTemplateHost;
