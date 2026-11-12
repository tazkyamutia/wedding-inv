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
      <div className={`w-full max-w-4xl mx-auto rounded-3xl border border-[#EBE0D3] bg-[#1A0F09] shadow-2xl overflow-hidden ${className}`}>
        {/* Browser Top Bar */}
        <div className="bg-[#1A0F09] px-4 py-3 flex items-center justify-between text-xs text-stone-300 border-b border-[#24150D]">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-[#D9773A]" />
            <div className="w-3 h-3 rounded-full bg-[#F7C9A3]" />
            <div className="w-3 h-3 rounded-full bg-emerald-400" />
          </div>
          <div className="bg-[#24150D]/90 px-6 py-1.5 rounded-full text-[#FCF6EE] text-[11px] font-mono tracking-tight flex items-center gap-2 border border-[#3B2418]/50">
            <span className="text-[#F7C9A3]">🔒</span>
            <span>https://{urlBarText}</span>
          </div>
          <div className="w-12 text-right">
            <span className="text-[10px] text-[#F7C9A3]/80 font-mono">LIVE PREVIEW</span>
          </div>
        </div>

        {/* Browser Content */}
        <div className="h-[640px] overflow-y-auto bg-[#FFFDF9] text-[#2B1A11] scrollbar-thin">
          {children}
        </div>
      </div>
    );
  }

  // Bentuk mengikuti iPhone X: rasio ±1:2,03, rangka baja grafit + garis perak tipis, bezel hitam, notch.
  const btn = 'bg-[linear-gradient(90deg,#1c1c1f,#6b6b72_50%,#2a2a2e)]';

  return (
    <div
      style={style}
      className={`relative mx-auto shrink-0 ${fluid ? '' : 'w-[266px] sm:w-[284px] lg:w-[300px] aspect-[1/2.03]'} ${className}`}
    >
      {/* Tombol samping: senyap + volume (kiri), daya (kanan) */}
      <span aria-hidden className={`absolute -left-[2px] top-[14%] w-[3px] h-[4%] rounded-l-[2px] ${btn}`} />
      <span aria-hidden className={`absolute -left-[2px] top-[21%] w-[3px] h-[7.5%] rounded-l-[2px] ${btn}`} />
      <span aria-hidden className={`absolute -left-[2px] top-[30.5%] w-[3px] h-[7.5%] rounded-l-[2px] ${btn}`} />
      <span aria-hidden className={`absolute -right-[2px] top-[24%] w-[3px] h-[11%] rounded-r-[2px] ${btn}`} />

      {/* Rangka baja grafit (luar) */}
      <div className="absolute inset-0 rounded-[50px] p-[2px] bg-[linear-gradient(135deg,#3a3a3f,#1a1a1d_30%,#55555c_55%,#1a1a1d_80%,#3a3a3f)] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.45)]">
        {/* Garis perak (dalam) */}
        <div className="w-full h-full rounded-[48px] p-[2px] bg-[linear-gradient(135deg,#d4d4d8,#8e8e94_40%,#e4e4e7_60%,#8e8e94)]">
          {/* Bezel hitam */}
          <div className="w-full h-full rounded-[46px] bg-black p-[10px]">
            {/* Layar */}
            <div
              style={screenStyle}
              className="phone-screen relative w-full h-full rounded-[36px] overflow-hidden bg-[#FFFDF9] text-[#2B1A11] flex flex-col"
            >
              {/* Status bar di kiri-kanan notch */}
              <div className="shrink-0 h-[28px] px-6 flex items-center justify-between text-[11px] font-medium select-none">
                <span>9:41</span>
                <span className="flex items-center gap-1">
                  <Wifi className="w-3 h-3" />
                  <Battery className="w-3.5 h-3.5" />
                </span>
              </div>

              {/* Notch dengan bahu melengkung, speaker & kamera */}
              <div aria-hidden className="absolute top-0 left-1/2 -translate-x-1/2 w-[52%] h-[26px] z-30">
                <span className="absolute -left-[8px] top-0 w-[8px] h-[8px] bg-[radial-gradient(circle_at_0_100%,transparent_7.5px,#000_8px)]" />
                <span className="absolute -right-[8px] top-0 w-[8px] h-[8px] bg-[radial-gradient(circle_at_100%_100%,transparent_7.5px,#000_8px)]" />
                <div className="w-full h-full bg-black rounded-b-[18px] flex items-center justify-center gap-2.5">
                  <span className="w-10 h-[5px] rounded-full bg-[#1f1f22]" />
                  <span className="w-[8px] h-[8px] rounded-full bg-[radial-gradient(circle_at_35%_35%,#3b4a6b,#0b1020_70%)]" />
                </div>
              </div>

              {/* Konten web */}
              <div className="flex-1 overflow-y-auto overflow-x-hidden scrollbar-none relative flex flex-col min-h-0">
                {children}
              </div>

              {/* Home indicator melayang di atas konten */}
              <div aria-hidden className="absolute bottom-2 left-1/2 -translate-x-1/2 w-[36%] h-[5px] rounded-full bg-white mix-blend-difference z-30 pointer-events-none" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
