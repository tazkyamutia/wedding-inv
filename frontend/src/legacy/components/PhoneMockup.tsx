import React from 'react';
import { Wifi, Battery } from 'lucide-react';

interface PhoneMockupProps {
  children: React.ReactNode;
  deviceMode?: 'mobile' | 'desktop';
  className?: string;
  urlBarText?: string;
}

export const PhoneMockup: React.FC<PhoneMockupProps> = ({
  children,
  deviceMode = 'mobile',
  className = '',
  urlBarText = 'undangin.id/laras-bima',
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

  return (
    <div className={`relative mx-auto w-[270px] sm:w-[295px] lg:w-[305px] h-[490px] sm:h-[520px] lg:h-[540px] max-h-[calc(100vh-210px)] bg-[#1C1917] rounded-[40px] p-2 sm:p-2.5 shadow-xl border border-stone-800 flex flex-col ${className}`}>
      {/* Side Hardware Buttons */}
      <div className="absolute -left-1 top-16 w-0.5 h-5 bg-stone-700 rounded-l-xs" />
      <div className="absolute -left-1 top-24 w-0.5 h-8 bg-stone-700 rounded-l-xs" />
      <div className="absolute -left-1 top-35 w-0.5 h-8 bg-stone-700 rounded-l-xs" />
      <div className="absolute -right-1 top-22 w-0.5 h-10 bg-stone-700 rounded-r-xs" />

      {/* Screen Container */}
      <div className="relative w-full h-full bg-[#FFFDF9] rounded-[32px] overflow-hidden flex flex-col shadow-inner">
        {/* iOS / Mobile Status Bar with Dynamic Island */}
        <div className="shrink-0 bg-[#FFFDF9]/95 backdrop-blur-md px-4 pt-2 pb-1 flex items-center justify-between text-[10px] font-semibold text-[#300715] select-none border-b border-stone-100/60 z-30">
          <span>09:41</span>
          
          {/* Dynamic Island pill */}
          <div className="w-16 h-3 bg-[#1C1917] rounded-full flex items-center justify-end px-1.5 border border-stone-700/40">
            <div className="w-1 h-1 rounded-full bg-[#E7627D]" />
          </div>

          <div className="flex items-center gap-1 text-[#784453]">
            <Wifi className="w-2.5 h-2.5 text-[#850F37]" />
            <Battery className="w-3 h-3 text-[#850F37]" />
          </div>
        </div>

        {/* Scrollable Mobile Web Content */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden scrollbar-none relative flex flex-col min-h-0">
          {children}
        </div>

        {/* Bottom Home Indicator Bar */}
        <div className="shrink-0 h-3 bg-[#FFFDF9] flex items-center justify-center relative pointer-events-none z-30">
          <div className="w-24 h-1 bg-[#300715]/25 rounded-full" />
        </div>
      </div>
    </div>
  );
};
