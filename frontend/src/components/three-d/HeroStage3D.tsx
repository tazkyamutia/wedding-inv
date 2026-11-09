import React from 'react';
import { Invitation } from '../../types';
import { HERO_CONTENT } from '../../data/marketingContent';
import { useCapability3D } from '../../hooks/useCapability3D';
import { InvitationRenderer } from '../../engine/InvitationRenderer';
import { Skeleton } from '../ui';
import { Phone3D } from './Phone3D';
import { HeroScene3D } from './HeroScene3D';
import { FloatingObject } from './FloatingObject';

export interface HeroStage3DProps {
  sampleInvitation: Invitation | null;
}

/**
 * Panggung 3D Romantis pada Hero:
 * - Di sisi visual: <Phone3D> yang mengayun pelan dan mengikuti pointer, layarnya
 *   me-render undangan Laras & Bima asli via InvitationRenderer (mode 'preview', auto-scroll pelan).
 * - Di belakang/depannya <HeroScene3D> (cincin + kelopak melayang) bila webgl tersedia;
 *   jika tidak tersedia (mis. In-App Browser WhatsApp/Instagram, RAM hemat, atau 3D dimatikan),
 *   menampilkan <FloatingObject> SVG (bunga, daun, cincin, amplop).
 * - Dua kartu kaca mengambang kecil ("RSVP masuk", "Ucapan baru") dengan kedalaman Z berbeda
 *   dan panel latar berkontras >= 4.5:1 yang tetap tampil utuh di HP maupun saat 3D dimatikan.
 */
export const HeroStage3D: React.FC<HeroStage3DProps> = ({ sampleInvitation }) => {
  const { css3d, webgl } = useCapability3D(true);

  return (
    <div
      style={css3d ? { perspective: '1300px' } : undefined}
      className="relative flex flex-col items-center justify-center py-4 sm:py-6 px-2 select-none"
    >
      {/* Bila WebGL tersedia: tampilkan <HeroScene3D> (cincin + kelopak melayang + poster SVG statis).
          Bila WebGL tidak tersedia: tampilkan <FloatingObject> SVG di sekitar panggung. */}
      {webgl ? (
        <div className="pointer-events-none absolute inset-0 -m-6 z-0">
          <HeroScene3D />
        </div>
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -m-2 z-0 flex flex-col justify-between"
        >
          <div className="flex items-start justify-between px-2 sm:px-4 pt-2">
            <FloatingObject variant="cincin" size="md" depthZ={30} duration={5.8} />
            <FloatingObject variant="bunga" size="md" depthZ={24} duration={6.4} delay={0.6} />
          </div>
          <div className="flex items-end justify-between px-2 sm:px-4 pb-4">
            <FloatingObject variant="daun" size="sm" depthZ={20} duration={6.2} delay={0.3} />
            <FloatingObject variant="amplop" size="sm" depthZ={28} duration={5.5} delay={0.9} />
          </div>
        </div>
      )}

      {/* Panggung CSS 3D Preserve-3D */}
      <div
        style={css3d ? { transformStyle: 'preserve-3d' } : undefined}
        className="relative z-10 flex items-center justify-center w-full max-w-[360px]"
      >
        <Phone3D
          rotation={{ x: 4, y: -8, z: 0 }}
          autoRotate={true}
          followPointer={true}
          scrollLinked={false}
        >
          {sampleInvitation ? (
            <InvitationRenderer
              config={sampleInvitation.config}
              themeSlug="minimal-ivory"
              mode="preview"
              guestName="dr. Nadia Maharani"
              embedded={true}
              disableWebGL={true}
              autoScroll={true}
            />
          ) : (
            <div className="p-6 space-y-4">
              <Skeleton className="h-48 w-full" />
              <Skeleton className="h-6 w-2/3 mx-auto" />
              <Skeleton className="h-24 w-full" />
            </div>
          )}
        </Phone3D>

        {/* Kartu Kaca Mengambang 1 di Desktop/Tablet: RSVP masuk (translateZ +48px, kontras >= 4.5:1) */}
        <div
          style={
            css3d
              ? {
                  transform: 'translateZ(48px) translateX(-12px)',
                  boxShadow: '0 20px 38px -12px rgba(42, 33, 29, 0.18)',
                }
              : undefined
          }
          className="hidden sm:block absolute -left-6 lg:-left-12 top-12 z-30 max-w-[225px] rounded-2xl bg-surface/98 backdrop-blur-md border border-border-warm p-3.5 shadow-[var(--shadow-lifted)]"
        >
          <div className="flex items-center justify-between gap-2 text-[11px] text-[#3B5240] font-medium">
            <span>{HERO_CONTENT.floatingCards.rsvp.label}</span>
            <span className="text-ink-muted font-medium">
              {HERO_CONTENT.floatingCards.rsvp.waktu}
            </span>
          </div>
          <p className="text-xs font-medium text-ink mt-1">
            {HERO_CONTENT.floatingCards.rsvp.isi}
          </p>
        </div>

        {/* Kartu Kaca Mengambang 2 di Desktop/Tablet: Ucapan baru (translateZ +68px, kontras >= 4.5:1) */}
        <div
          style={
            css3d
              ? {
                  transform: 'translateZ(68px) translateX(10px)',
                  boxShadow: '0 24px 44px -12px rgba(42, 33, 29, 0.22)',
                }
              : undefined
          }
          className="hidden sm:block absolute -right-5 lg:-right-10 bottom-14 z-30 max-w-[240px] rounded-2xl bg-surface/98 backdrop-blur-md border border-border-warm p-3.5 shadow-[var(--shadow-lifted)]"
        >
          <div className="text-[11px] font-medium text-[#8A3E33]">
            {HERO_CONTENT.floatingCards.ucapan.label}
          </div>
          <p className="text-xs text-ink font-medium mt-1 italic line-clamp-2">
            {HERO_CONTENT.floatingCards.ucapan.isi}
          </p>
          <p className="text-[11px] text-ink-muted font-medium mt-1">
            — {HERO_CONTENT.floatingCards.ucapan.pengirim}
          </p>
        </div>
      </div>

      {/* Baris Kartu Notifikasi untuk Layar HP (< 640px) agar Konten Tetap Utuh di Semua Resolusi */}
      <div className="sm:hidden relative z-10 w-full max-w-[340px] grid grid-cols-1 gap-2.5 mt-3">
        <div className="rounded-2xl bg-surface/98 border border-border-warm p-3 shadow-xs">
          <div className="flex items-center justify-between gap-2 text-[11px] text-[#3B5240] font-medium">
            <span>{HERO_CONTENT.floatingCards.rsvp.label}</span>
            <span className="text-ink-muted font-medium">
              {HERO_CONTENT.floatingCards.rsvp.waktu}
            </span>
          </div>
          <p className="text-xs font-medium text-ink mt-0.5">
            {HERO_CONTENT.floatingCards.rsvp.isi}
          </p>
        </div>
        <div className="rounded-2xl bg-surface/98 border border-border-warm p-3 shadow-xs">
          <div className="text-[11px] font-medium text-[#8A3E33]">
            {HERO_CONTENT.floatingCards.ucapan.label}
          </div>
          <p className="text-xs text-ink font-medium mt-0.5 italic">
            {HERO_CONTENT.floatingCards.ucapan.isi}
          </p>
          <p className="text-[11px] text-ink-muted font-medium mt-0.5">
            — {HERO_CONTENT.floatingCards.ucapan.pengirim}
          </p>
        </div>
      </div>
    </div>
  );
};
