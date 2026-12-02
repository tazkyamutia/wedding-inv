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

  // Di layar lebar undangan terbagi dua (foto 6/12, 5/12 di xl; isi di kanan): tengahkan menu di kolom isi.
  const navPositionClass =
    className ||
    (embedded
      ? 'sticky bottom-3 z-30 mx-auto w-fit max-w-[calc(100%-12px)] px-1 pointer-events-auto'
      : 'fixed bottom-4 left-1/2 lg:left-3/4 xl:left-[70.8333%] -translate-x-1/2 z-30 mx-auto w-fit max-w-[94vw] lg:max-w-[48vw] xl:max-w-[56vw] px-2 pointer-events-auto');

  return (
    <nav aria-label="Navigasi Seksi Undangan" className={navPositionClass}>
      <div
        style={
          glass
            ? {
                backgroundColor: 'rgba(255, 255, 255, 0.78)',
                borderColor: 'rgba(255, 255, 255, 0.7)',
                boxShadow: '0 12px 32px -14px rgba(20, 12, 10, 0.45)',
              }
            : {
                backgroundColor: theme.colors.surfaceElevated,
                borderColor: theme.colors.border,
                boxShadow: theme.shadow.floating,
              }
        }
        className={`flex items-center justify-center flex-nowrap ${
          embedded ? 'gap-1 p-1' : 'gap-1 sm:gap-1.5 p-1.5 sm:p-2'
        } rounded-full border backdrop-blur-md no-scrollbar scrollbar-none`}
      >
        {activeItems.map(({ id, label, Icon }) => {
          const isCurrent = activeSection === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectSection(id)}
              aria-label={label}
              title={label}
              aria-current={isCurrent ? 'true' : undefined}
              style={{
                backgroundColor: isCurrent ? accentColor : 'transparent',
                color: isCurrent
                  ? theme.colors.accentContrast
                  : glass
                  ? '#4A3B36'
                  : theme.colors.textMuted,
              }}
              className={`${
                embedded ? 'w-8 h-8' : 'w-10 h-10 sm:w-11 sm:h-11'
              } rounded-full flex items-center justify-center transition-all shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-current ${
                isCurrent ? 'scale-105 shadow-xs font-medium' : 'hover:opacity-85'
              }`}
            >
              <Icon className={`${embedded ? 'w-3.5 h-3.5' : 'w-[18px] h-[18px] sm:w-5 sm:h-5'} shrink-0`} />
            </button>
          );
        })}
      </div>
    </nav>
  );
};
