import React from 'react';
import { Wifi, Battery } from 'lucide-react';

interface PhoneMockupProps {
  children: React.ReactNode;
  deviceMode?: 'mobile' | 'desktop';
  className?: string;
  urlBarText?: string;
  /** Ukuran bebas: lebar/tinggi diatur pemanggil lewat `className`/`style`. */
  fluid?: boolean;
  style?: React.CSSProperties;
  /** Warna latar & teks layar (status bar ikut warna tema undangan). */
  screenStyle?: React.CSSProperties;
}

/**
 * Bingkai HP standar untuk seluruh aplikasi (bentuk iPhone X: rangka logam tipis,
 * bezel hitam, notch, tombol samping). Dipakai di landing, editor, workspace,
 * dan halaman undangan publik agar tampilannya seragam.
 */
export const PhoneMockup: React.FC<PhoneMockupProps> = ({
  children,
  deviceMode = 'mobile',
  className = '',
  urlBarText = 'undangin.id/laras-bima',
  fluid = false,
  style,
  screenStyle,
}) => {
  if (deviceMode === 'desktop') {
    return (
      <div className={`w-full max-w-4xl mx-auto rounded-3xl border border-[#F5D9E5] bg-[#2B0512] shadow-2xl overflow-hidden ${className}`}>
        {/* Browser Top Bar */}
        <div className="bg-[#2B0512] px-4 py-3 flex items-center justify-between text-xs text-stone-300 border-b border-[#5E0824]">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-[#E7627D]" />
            <div className="w-3 h-3 rounded-full bg-[#FDBEC0]" />
            <div className="w-3 h-3 rounded-full bg-emerald-400" />
          </div>
          <div className="bg-[#5E0824]/90 px-6 py-1.5 rounded-full text-[#FFF9E8] text-[11px] font-mono tracking-tight flex items-center gap-2 border border-[#850F37]/50">
            <span className="text-[#FDBEC0]">🔒</span>
            <span>https://{urlBarText}</span>
          </div>
          <div className="w-12 text-right">
            <span className="text-[10px] text-[#FDBEC0]/80 font-mono">LIVE PREVIEW</span>
          </div>
        </div>

        {/* Browser Content */}
        <div className="h-[640px] overflow-y-auto bg-[#FFFDF9] text-[#300715] scrollbar-thin">
          {children}
        </div>
      </div>
    );
  }

  // Bentuk mengikuti iPhone X: rasio ±1:2,03, rangka logam tipis, bezel hitam, dan notch.
  const metal = 'bg-[linear-gradient(90deg,#71717a,#e4e4e7_45%,#a1a1aa_70%,#52525b)]';

  return (
    <div
      style={style}
      className={`relative mx-auto shrink-0 ${fluid ? '' : 'w-[266px] sm:w-[284px] lg:w-[300px] aspect-[1/2.03]'} ${className}`}
    >
      {/* Tombol samping: senyap + volume (kiri), daya (kanan) */}
      <span aria-hidden className={`absolute -left-[3px] top-[15%] w-[3px] h-[4%] rounded-l-sm ${metal}`} />
      <span aria-hidden className={`absolute -left-[3px] top-[22%] w-[3px] h-[8%] rounded-l-sm ${metal}`} />
      <span aria-hidden className={`absolute -left-[3px] top-[32%] w-[3px] h-[8%] rounded-l-sm ${metal}`} />
      <span aria-hidden className={`absolute -right-[3px] top-[25%] w-[3px] h-[12%] rounded-r-sm ${metal}`} />

      {/* Rangka logam */}
      <div className={`absolute inset-0 rounded-[44px] p-[3px] shadow-[0_30px_60px_-20px_rgba(48,7,21,0.35)] ${metal}`}>
        {/* Bezel hitam */}
        <div className="w-full h-full rounded-[41px] bg-[#0b0b0c] p-[7px]">
          {/* Layar */}
          <div
            style={screenStyle}
            className="relative w-full h-full rounded-[35px] overflow-hidden bg-[#FFFDF9] text-[#300715] flex flex-col"
          >
            {/* Status bar di kiri-kanan notch */}
            <div className="shrink-0 h-[26px] px-5 flex items-center justify-between text-[10px] font-medium select-none">
              <span>9:41</span>
              <span className="flex items-center gap-1">
                <Wifi className="w-3 h-3" />
                <Battery className="w-3.5 h-3.5" />
              </span>
            </div>

            {/* Notch dengan speaker & kamera */}
            <div aria-hidden className="absolute top-0 left-1/2 -translate-x-1/2 w-[48%] h-[24px] bg-[#0b0b0c] rounded-b-[14px] z-30 flex items-center justify-center gap-2">
              <span className="w-9 h-[4px] rounded-full bg-[#27272a]" />
              <span className="w-[7px] h-[7px] rounded-full bg-[#1e293b] ring-1 ring-[#334155]" />
            </div>

            {/* Konten web */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden scrollbar-none relative flex flex-col min-h-0">
              {children}
            </div>

            {/* Home indicator melayang di atas konten */}
            <div aria-hidden className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-[38%] h-[4px] rounded-full bg-white mix-blend-difference z-30 pointer-events-none" />
          </div>
        </div>
      </div>
    </div>
  );
};
