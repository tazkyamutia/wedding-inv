import React from 'react';
import {
  BookHeart,
  Calendar,
  CheckSquare,
  Gift,
  Heart,
  Home,
  Image as ImageIcon,
  MessageSquareHeart,
} from 'lucide-react';
import { InvitationConfig, SectionId } from '../types';
import { ThemeDefinition } from '../themes/types';
import { engineDictionaries } from './i18n';

export interface FloatingNavProps {
  config: InvitationConfig;
  theme: ThemeDefinition;
  activeSection: SectionId;
  onSelectSection: (id: SectionId) => void;
  embedded?: boolean;
  className?: string;
  /** 'glass': pil putih semi-transparan untuk diletakkan di atas foto (panel hero pratinjau). */
  variant?: 'solid' | 'glass';
}

export const FloatingNav: React.FC<FloatingNavProps> = ({
  config,
  theme,
  activeSection,
  onSelectSection,
  embedded = false,
  className = '',
  variant = 'solid',
}) => {
  const glass = variant === 'glass';
  const dict = engineDictionaries[config.bahasa || 'id'];
  const accentColor = config.tampilan.warnaAksen || theme.colors.accent;

  const navMap: Partial<
    Record<SectionId, { label: string; Icon: React.ComponentType<{ className?: string }> }>
  > = {
    cover: { label: dict.navSampul, Icon: Home },
    couple: { label: dict.navMempelai, Icon: Heart },
    events: { label: dict.navAcara, Icon: Calendar },
    loveStory: { label: dict.navKisah, Icon: BookHeart },
    gallery: { label: dict.navGaleri, Icon: ImageIcon },
    rsvp: { label: dict.navRsvp, Icon: CheckSquare },
    gift: { label: dict.navAmplop, Icon: Gift },
    wishes: { label: dict.navUcapan, Icon: MessageSquareHeart },
  };

  const activeItems = config.sections
    .filter((s) => s.aktif && navMap[s.id])
    .map((s) => ({
      id: s.id,
      ...navMap[s.id]!,
    }));

  if (activeItems.length === 0) return null;

  const navPositionClass =
    className ||
    (embedded
      ? 'relative z-30 w-fit max-w-[94vw]'
      : 'fixed bottom-4 left-1/2 -translate-x-1/2 z-30 w-fit max-w-[94vw] px-2');

  return (
    <nav aria-label="Navigasi Seksi Undangan" className={navPositionClass}>
      <div
        style={
          glass
            ? {
                backgroundColor: 'rgba(255, 255, 255, 0.78)',
                scrollbarWidth: 'none',
                borderColor: 'rgba(255, 255, 255, 0.7)',
                boxShadow: '0 12px 32px -14px rgba(20, 12, 10, 0.45)',
              }
            : {
                backgroundColor: theme.colors.surfaceElevated,
                borderColor: theme.colors.border,
                boxShadow: theme.shadow.floating,
              }
        }
        className={`flex items-center gap-1 p-1.5 rounded-full border overflow-x-auto max-w-full ${
          glass ? 'backdrop-blur-md' : ''
        }`}
      >
        {activeItems.map(({ id, label, Icon }) => {
          const isCurrent = activeSection === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectSection(id)}
              aria-label={label}
              aria-current={isCurrent ? 'true' : undefined}
              style={{
                backgroundColor: isCurrent ? accentColor : 'transparent',
                color: isCurrent
                  ? theme.colors.accentContrast
                  : glass
                  ? '#4A3B36'
                  : theme.colors.textMuted,
              }}
              className="min-w-[44px] min-h-[44px] px-3 py-2 rounded-full flex items-center justify-center gap-1.5 text-xs font-medium transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-current"
            >
              <Icon className="w-4 h-4 shrink-0" />
              {isCurrent && (
                <span className={`${glass ? 'hidden lg:inline' : 'hidden sm:inline'} whitespace-nowrap`}>
                  {label}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
