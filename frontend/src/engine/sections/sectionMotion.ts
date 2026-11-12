import { InvitationConfig } from '../../types';
import { AnimationPreset, ThemeDefinition } from '../../themes/types';

export interface SectionCommonProps {
  config: InvitationConfig;
  theme: ThemeDefinition;
  reducedMotion: boolean;
  invitationId?: string;
  guestName?: string;
  mode?: 'live' | 'preview';
  embedded?: boolean;
}

export function getSectionMotionProps(preset: AnimationPreset, reducedMotion: boolean) {
  if (reducedMotion) return {};

  switch (preset) {
    case 'cinematic-scale':
      return {
        initial: { opacity: 0, scale: 0.96, y: 16 },
        whileInView: { opacity: 1, scale: 1, y: 0 },
        viewport: { once: true, margin: '-40px' },
        transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
      };
    case 'minimal-slide':
      return {
        initial: { opacity: 0, y: 20 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, margin: '-40px' },
        transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
      };
    case 'gentle-fade':
    default:
      return {
        initial: { opacity: 0, y: 12 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, margin: '-40px' },
        transition: { duration: 0.5, ease: 'easeOut' as const },
      };
  }
}
