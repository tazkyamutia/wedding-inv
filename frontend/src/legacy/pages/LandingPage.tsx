import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  ArrowRight, Sparkles, CheckCircle2, Heart, Smartphone, Gift, 
  Music2, CalendarCheck, Share2, ShieldCheck, Star, Users, MessageSquareHeart,
  ChevronRight, Play, Eye, Palette, Check, Layers, ArrowUpRight, Compass,
  Sliders, MessageCircle, Send, QrCode, Disc3, Copy, ExternalLink, Zap, X,
  Mail
} from 'lucide-react';
import { motion } from 'motion/react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { PhoneMockup } from '../components/PhoneMockup';
import { PricingCard } from '../components/PricingCard';
import { Accordion, AccordionItem } from '../components/Accordion';
import { InvitationLiveRenderer } from '../components/InvitationLiveRenderer';
import { TEMPLATES } from '../data/templates';
import { PRICING_PACKAGES } from '../data/packages';
import { APP_CONFIG } from '../data/constants';
import { useToast } from '../components/Toast';
import { AmoresaLockup } from '../components/AmoresaLockup';
import { legacyTemplateLink } from '../links';
import { TiltCard3D } from '../../components/three-d';

type PreviewTab = 'sampul' | 'mempelai' | 'acara' | 'amplop';

export const LandingPage: React.FC = () => {
  const [activePreviewTab, setActivePreviewTab] = useState<PreviewTab>('sampul');
  const [demoGuestName, setDemoGuestName] = useState('Bpk. Prof. Hendra & Istri');
  const [simulatedWaNumber, setSimulatedWaNumber] = useState('081234567890');
  const [copiedWaMessage, setCopiedWaMessage] = useState(false);
  const [deviceMode, setDeviceMode] = useState<'mobile' | 'desktop'>('mobile');
  const [selectedPackageId, setSelectedPackageId] = useState<string | null>(null);
  const { showToast } = useToast();

  const handleCopyWaText = () => {
    const message = `Kepada Yth. ${demoGuestName},\n\nTanpa mengurangi rasa hormat, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk menghadiri perayaan pernikahan kami:\n\nLaras & Bima\nSabtu, 20 Desember 2026\nBandung, Jawa Barat\n\nUntuk info lengkap agenda acara & konfirmasi kehadiran, silakan buka tautan undangan resmi berikut:\nhttps://undangin.id/laras-bima?to=${encodeURIComponent(demoGuestName)}\n\nMerupakan suatu kehormatan dan kebahagiaan bagi kami atas kehadiran dan doa restu Anda.\n\nSalam hangat,\nLaras & Bima`;
    navigator.clipboard?.writeText(message);
    setCopiedWaMessage(true);
    showToast('Teks undangan WhatsApp berhasil disalin!', 'success');
    setTimeout(() => setCopiedWaMessage(false), 2500);
  };

  const faqItems: AccordionItem[] = [
    {
      id: 'faq-1',
      title: 'Apa kelebihan Undangin dibanding undangan online biasa?',
      content: 'Undangin dirancang agar website undangan Anda tampil rapi, cepat dibuka, dan 100% bebas dari iklan komersial yang mengganggu. Selain itu, amplop digital ditransfer langsung ke rekening atau QRIS pribadi Anda tanpa potongan sepeser pun, serta dilengkapi generator pesan WhatsApp otomatis dengan nama tamu.',
    },
    {
      id: 'faq-2',
      title: 'Apakah saya bisa mengganti lagu latar atau mengunggah musik sendiri?',
      content: 'Tentu. Anda dapat memilih dari katalog melodi piano akustik berlisensi kami atau memasukkan lagu favorit Anda agar suasana saat tamu membuka undangan terasa sangat personal dan mengharukan.',
    },
    {
      id: 'faq-3',
      title: 'Bagaimana cara kerja link personal per tamu?',
      content: 'Cukup masukkan daftar nama tamu di dasbor kami. Sistem Undangin secara instan membuat ribuan tautan personal unik (contoh: undangin.id/laras-bima?to=Nama+Tamu). Saat dibuka, sampul, salam pembuka, dan RSVP otomatis menyapa nama tamu secara eksklusif.',
    },
    {
      id: 'faq-4',
      title: 'Apakah ada potongan untuk amplop digital atau QRIS?',
      content: 'Sama sekali TIDAK ADA biaya potongan sepeser pun. 100% amplop digital dan transfer dari para tamu langsung masuk ke rekening bank (BCA, Mandiri, BRI) atau QRIS pribadi yang Anda daftarkan.',
    },
    {
      id: 'faq-5',
      title: 'Bagaimana jika ada perubahan waktu atau tempat di menit-menit terakhir?',
      content: 'Semua perubahan data dapat Anda edit secara seketika melalui dasbor kami dan langsung terbarui di seluruh tautan undangan yang sudah tersebar secara otomatis tanpa perlu mengirim ulang link.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#FFFDF9] text-[#300715] flex flex-col font-sans selection:bg-[#F5D9E5] selection:text-[#850F37]">
      <Navbar />

      {/* ========================================================
          HERO SECTION: THE EDITORIAL WEDDING ATELIER
          (Asymmetric, high-fashion layout with live interactive studio)
         ======================================================== */}
      <section className="relative pt-5 pb-8 lg:pt-7 lg:pb-10 border-b border-[#F5D9E5]/60 overflow-hidden bg-gradient-to-b from-[#FFF9E8]/30 via-[#FFFDF9] to-[#FFFDF9]">
        {/* Soft luxury ambient aura glow - subdued and restrained */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_50%_-10%,#F5D9E5_0%,transparent_70%)] opacity-35 pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-12 items-center">
            
            {/* Left Column: Headline & Value Proposition */}
            <div className="lg:col-span-7 space-y-4 text-center lg:text-left">
              {/* Headline: Compact, Neat, Haute-Couture Serif */}
              <h1 className="font-['Cormorant_Garamond'] text-2xl sm:text-3xl lg:text-[2.2rem] font-semibold tracking-[-0.015em] text-[#300715] leading-[1.2] text-balance">
                Undangan pernikahan digital berestetika editorial yang{' '}
                <span className="italic font-normal text-[#850F37]">anggun</span> dan personal.
              </h1>

              <p className="text-xs sm:text-[13px] text-[#784453] max-w-xl mx-auto lg:mx-0 leading-relaxed font-normal">
                Hadirkan kesan pertama yang berharga bagi keluarga dan sahabat. Website undangan tanpa iklan komersial, amplop digital langsung ke rekening pribadi, dan tautan unik terpersonalisasi via WhatsApp.
              </p>

              {/* Main Action CTAs */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-2.5 pt-0.5">
                <Link
                  to="/template"
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#850F37] hover:bg-[#700C2E] text-[#FFF9E8] font-medium text-xs sm:text-[13px] shadow-2xs flex items-center justify-center gap-2 transition-colors min-h-[40px]"
                >
                  <span>Jelajahi Katalog Desain</span>
                  <ArrowRight className="w-4 h-4 text-[#FFF9E8]" />
                </Link>

                <Link
                  to="/u/laras-bima?tema=jawa-watercolor"
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#FFFFFF] hover:bg-[#FFF5F0] text-[#850F37] border border-[#F5D9E5]/90 font-medium text-xs sm:text-[13px] shadow-2xs flex items-center justify-center gap-2 transition-colors min-h-[40px]"
                >
                  <Eye className="w-4 h-4 text-[#850F37]" />
                  <span>Lihat Contoh Undangan</span>
                </Link>
              </div>

              {/* Refined Atelier Guarantee Strip - Quiet, Neat & Editorial */}
              <div className="pt-3.5 border-t border-[#F5D9E5]/70 flex flex-wrap items-center justify-center lg:justify-start gap-y-2 gap-x-5 text-xs text-[#784453]">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#850F37]" />
                  <span className="font-medium text-[#300715]">100% Bebas Iklan</span>
                </div>
                <span className="text-[#F5D9E5] hidden sm:inline">•</span>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#850F37]" />
                  <span className="font-medium text-[#300715]">0% Potongan Hadiah</span>
                </div>
                <span className="text-[#F5D9E5] hidden sm:inline">•</span>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#850F37]" />
                  <span className="font-medium text-[#300715]">Sampul Interaktif 3D &amp; 2D</span>
                </div>
              </div>
            </div>

            {/* Right Column: Interactive Studio Device Workbench */}
            <div className="lg:col-span-5 flex flex-col items-center">
              {/* Studio View Mode Selector - Ultra-Responsive Atelier Segmented Control */}
              <div className="mb-2.5 flex items-center p-1 rounded-2xl bg-[#FFFFFF] border border-[#F5D9E5] shadow-xs">
                <span className="text-[10px] uppercase tracking-wider text-[#784453] font-semibold px-2.5 hidden sm:inline">
                  Pratinjau:
                </span>
                <div className="flex items-center gap-1 relative">
                  <button
                    type="button"
                    onClick={() => setActivePreviewTab('sampul')}
                    className={`relative z-10 px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all duration-200 cursor-pointer ${
                      activePreviewTab === 'sampul'
                        ? 'text-[#FFF9E8]'
                        : 'text-[#784453] hover:text-[#850F37] hover:bg-[#F5D9E5]/30'
                    }`}
                    aria-pressed={activePreviewTab === 'sampul'}
                  >
                    {activePreviewTab === 'sampul' && (
                      <motion.div
                        layoutId="activePreviewTabPill"
                        className="absolute inset-0 bg-[#850F37] rounded-xl shadow-xs shadow-[#850F37]/35"
                        transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                      />
                    )}
                    <Mail className="w-3.5 h-3.5 relative z-10" />
                    <span className="relative z-10">Sampul</span>
                    {activePreviewTab === 'sampul' && (
                      <span className="relative z-10 w-1.5 h-1.5 rounded-full bg-[#FDBEC0] animate-pulse" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setActivePreviewTab('mempelai')}
                    className={`relative z-10 px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all duration-200 cursor-pointer ${
                      activePreviewTab === 'mempelai'
                        ? 'text-[#FFF9E8]'
                        : 'text-[#784453] hover:text-[#850F37] hover:bg-[#F5D9E5]/30'
                    }`}
                    aria-pressed={activePreviewTab === 'mempelai'}
                  >
                    {activePreviewTab === 'mempelai' && (
                      <motion.div
                        layoutId="activePreviewTabPill"
                        className="absolute inset-0 bg-[#850F37] rounded-xl shadow-xs shadow-[#850F37]/35"
                        transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                      />
                    )}
                    <Sparkles className="w-3.5 h-3.5 relative z-10 text-amber-200" />
                    <span className="relative z-10">Isi Undangan</span>
                    {activePreviewTab === 'mempelai' && (
                      <span className="relative z-10 w-1.5 h-1.5 rounded-full bg-[#FDBEC0] animate-pulse" />
                    )}
                  </button>
                </div>
              </div>

              {/* Phone Mockup Housing Live Invitation with subtle 3D Perspective Tilt */}
              <TiltCard3D maxTiltDeg={2.5} className="w-full flex justify-center">
                <PhoneMockup 
                  deviceMode={deviceMode}
                  urlBarText={`undangin.id/laras-bima?to=${encodeURIComponent(demoGuestName)}`}
                >
                  <InvitationLiveRenderer 
                    data={{ guestName: demoGuestName }}
                    isOpened={activePreviewTab !== 'sampul'}
                    onOpenChange={(open) => setActivePreviewTab(open ? 'mempelai' : 'sampul')}
                  />
                </PhoneMockup>
              </TiltCard3D>
            </div>

          </div>
        </div>
      </section>

      {/* ========================================================
          STANDAR KENYAMANAN & KUALITAS ATELIER
         ======================================================== */}
      {/* ========================================================
          STANDAR KENYAMANAN & KUALITAS ATELIER
         ======================================================== */}
      <section className="relative py-12 lg:py-16 bg-gradient-to-b from-[#FFFFFF] via-[#FFFDF9] to-[#FFFFFF] border-b border-[#F5D9E5]/60 overflow-hidden">
        {/* Soft centered ambient luxury glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-48 bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,#F5D9E5_0%,transparent_75%)] opacity-40 pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto space-y-2 mb-10">
            <h2 className="font-['Cormorant_Garamond'] text-2xl sm:text-3xl lg:text-[2.1rem] font-semibold text-[#300715] tracking-tight leading-snug">
              Kenyamanan Tamu &amp; Kualitas Atelier
            </h2>
            <p className="text-xs sm:text-[13px] text-[#784453] max-w-lg mx-auto leading-relaxed">
              Standar privasi, transparansi finansial, dan estetika tanpa kompromi untuk menjaga kekhidmatan hari bahagia Anda.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-5xl mx-auto items-stretch">
            {/* Pillar 1: Privasi Murni & Bebas Iklan */}
            <TiltCard3D maxTiltDeg={1.5} className="h-full">
              <div className="group relative rounded-2xl bg-[#FFFDF9] border border-[#F5D9E5]/90 p-5 sm:p-6 flex flex-col justify-between h-full shadow-2xs hover:shadow-md hover:border-[#850F37]/40 hover:-translate-y-1 transition-all duration-300">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-[#FFF9E8] border border-[#F5D9E5] text-[#850F37] flex items-center justify-center shrink-0 transition-all duration-300 group-hover:scale-110 group-hover:bg-[#850F37] group-hover:text-[#FFF9E8] group-hover:border-[#850F37] group-hover:shadow-xs group-hover:shadow-[#850F37]/25">
                      <ShieldCheck className="w-5 h-5 transition-transform duration-300 group-hover:scale-105" />
                    </div>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#FFF9E8] text-[#850F37] border border-[#F5D9E5]">
                      100% Khidmat
                    </span>
                  </div>

                  <div>
                    <h3 className="font-['Cormorant_Garamond'] text-lg sm:text-xl font-bold text-[#300715] tracking-tight group-hover:text-[#850F37] transition-colors">
                      Bebas Iklan Komersial
                    </h3>
                    <p className="text-xs text-[#784453] leading-relaxed mt-1">
                      Undangan Anda bersih tanpa banner promosi pihak ketiga, pop-up, atau video sponsor yang mengganggu kekhidmatan.
                    </p>
                  </div>
                </div>

                {/* Proof Artifact: Performance & Sanctity Metrics */}
                <div className="mt-5 pt-3.5 border-t border-[#F5D9E5]/70 space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-[#784453] flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#1E7145]" />
                      Kecepatan Buka Halaman
                    </span>
                    <span className="font-semibold text-[#300715] tabular-nums">&lt; 1 Detik</span>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-[#784453] flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#850F37]" />
                      Iklan Pihak Ketiga
                    </span>
                    <span className="font-semibold text-[#850F37]">0 (Nol) Iklan</span>
                  </div>
                  <div className="p-2 rounded-xl bg-[#FFF9E8]/80 border border-[#F5D9E5]/80 flex items-center gap-2 text-[10.5px] text-[#784453]">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#850F37] shrink-0" />
                    <span className="font-medium text-[#300715]">Privasi data tamu terjaga tanpa pelacak iklan</span>
                  </div>
                </div>
              </div>
            </TiltCard3D>

            {/* Pillar 2: 0% Potongan Hadiah & Amplop Digital */}
            <TiltCard3D maxTiltDeg={1.5} className="h-full">
              <div className="group relative rounded-2xl bg-[#FFFDF9] border border-[#F5D9E5]/90 p-5 sm:p-6 flex flex-col justify-between h-full shadow-2xs hover:shadow-md hover:border-[#E7627D]/50 hover:-translate-y-1 transition-all duration-300">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-[#FFF9E8] border border-[#F5D9E5] text-[#850F37] flex items-center justify-center shrink-0 transition-all duration-300 group-hover:scale-110 group-hover:-rotate-6 group-hover:bg-[#E7627D] group-hover:text-[#FFF9E8] group-hover:border-[#E7627D] group-hover:shadow-xs group-hover:shadow-[#E7627D]/25">
                      <Gift className="w-5 h-5 transition-transform duration-300 group-hover:scale-105" />
                    </div>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#EBF7F0] text-[#1E7145] border border-[#1E7145]/30">
                      Transparan 100%
                    </span>
                  </div>

                  <div>
                    <h3 className="font-['Cormorant_Garamond'] text-lg sm:text-xl font-bold text-[#300715] tracking-tight group-hover:text-[#850F37] transition-colors">
                      0% Potongan Hadiah
                    </h3>
                    <p className="text-xs text-[#784453] leading-relaxed mt-1">
                      Amplop digital dan transfer hadiah masuk utuh tanpa potongan biaya perantara. Langsung ke rekening bank atau QRIS Anda.
                    </p>
                  </div>
                </div>

                {/* Proof Artifact: Direct Receipt & Supported Banks */}
                <div className="mt-5 pt-3.5 border-t border-[#F5D9E5]/70 space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-[#784453]">Biaya Admin / Platform</span>
                    <span className="font-bold text-[#1E7145] bg-[#EBF7F0] px-2 py-0.5 rounded text-[10px]">
                      Rp 0 (Gratis)
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-[#784453]">Kado Tamu Rp 500.000</span>
                    <span className="font-semibold text-[#300715] tabular-nums">Diterima Utuh Rp 500.000</span>
                  </div>
                  <div className="p-2 rounded-xl bg-[#FFF9E8]/80 border border-[#F5D9E5]/80 flex items-center justify-between text-[10px] text-[#784453]">
                    <span className="font-medium text-[#300715]">Mendukung Langsung:</span>
                    <span className="font-semibold text-[#850F37] tracking-tight">
                      BCA • Mandiri • BRI • QRIS
                    </span>
                  </div>
                </div>
              </div>
            </TiltCard3D>

            {/* Pillar 3: Sentuhan Personal Tamu WhatsApp */}
            <TiltCard3D maxTiltDeg={1.5} className="h-full">
              <div className="group relative rounded-2xl bg-[#FFFDF9] border border-[#F5D9E5]/90 p-5 sm:p-6 flex flex-col justify-between h-full shadow-2xs hover:shadow-md hover:border-[#1E7145]/40 hover:-translate-y-1 transition-all duration-300">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-[#FFF9E8] border border-[#F5D9E5] text-[#850F37] flex items-center justify-center shrink-0 transition-all duration-300 group-hover:scale-110 group-hover:bg-[#1E7145] group-hover:text-[#FFF9E8] group-hover:border-[#1E7145] group-hover:shadow-xs group-hover:shadow-[#1E7145]/25">
                      <MessageSquareHeart className="w-5 h-5 transition-transform duration-300 group-hover:scale-105" />
                    </div>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#FFF9E8] text-[#850F37] border border-[#F5D9E5]">
                      Sentuhan Hangat
                    </span>
                  </div>

                  <div>
                    <h3 className="font-['Cormorant_Garamond'] text-lg sm:text-xl font-bold text-[#300715] tracking-tight group-hover:text-[#850F37] transition-colors">
                      Tautan WhatsApp Personal
                    </h3>
                    <p className="text-xs text-[#784453] leading-relaxed mt-1">
                      Sapa setiap tamu dengan nama dan gelar mereka. Teks ucapan dan tautan resmi siap dikirim dalam satu sentuhan langsung.
                    </p>
                  </div>
                </div>

                {/* Proof Artifact: WhatsApp Message Snippet */}
                <div className="mt-5 pt-3.5 border-t border-[#F5D9E5]/70 space-y-2">
                  <div className="p-2 rounded-xl bg-[#EBF7F0]/80 border border-[#1E7145]/20 text-[10.5px] space-y-1">
                    <div className="flex items-center justify-between text-[10px] text-[#1E7145] font-semibold">
                      <span>Format Undangan Tamu</span>
                      <span>✓✓</span>
                    </div>
                    <p className="text-[#300715] text-[11px] leading-snug">
                      “Kepada Yth. <strong className="text-[#850F37]">Bpk. Hendra &amp; Istri</strong>...”
                    </p>
                  </div>
                  <div className="flex items-center justify-between text-[10.5px] text-[#784453] px-0.5">
                    <span>Parameter link resmi</span>
                    <span className="font-mono text-[10px] font-medium text-[#850F37] bg-[#FFF9E8] px-1.5 py-0.5 rounded border border-[#F5D9E5]">
                      ?to=NamaTamu
                    </span>
                  </div>
                </div>
              </div>
            </TiltCard3D>
          </div>
        </div>
      </section>

      {/* ========================================================
          INTERACTIVE WHATSAPP BROADCAST GENERATOR SANDBOX
         ======================================================== */}
      <section className="py-10 lg:py-14 bg-[#FFFDF9] border-b border-[#F5D9E5]/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto bg-[#FFFFFF] rounded-2xl border border-[#F5D9E5]/80 shadow-2xs p-5 sm:p-6 space-y-4">
            <div className="text-center space-y-1">
              <h2 className="font-['Cormorant_Garamond'] text-xl sm:text-2xl font-semibold text-[#300715] tracking-tight">
                Pratinjau Pesan WhatsApp Personal
              </h2>
              <p className="text-xs text-[#784453] max-w-md mx-auto">
                Nama tamu otomatis disematkan pada pesan pembuka dan tautan undangan.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
              {/* Form Input */}
              <div className="space-y-3">
                <div>
                  <label className="block text-[11px] font-medium text-[#300715] mb-1">
                    Nama Tamu Terhormat
                  </label>
                  <input
                    type="text"
                    value={demoGuestName}
                    onChange={e => setDemoGuestName(e.target.value)}
                    placeholder="Contoh: Bpk. Prof. Hendra & Istri"
                    className="w-full px-3 py-1.5 rounded-lg border border-[#F5D9E5] bg-[#FFFDF9] text-xs text-[#300715] focus:outline-none focus:border-[#850F37]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-[#300715] mb-1">
                    Nomor WhatsApp Tamu (Opsional)
                  </label>
                  <input
                    type="tel"
                    value={simulatedWaNumber}
                    onChange={e => setSimulatedWaNumber(e.target.value)}
                    placeholder="081234567890"
                    className="w-full px-3 py-1.5 rounded-lg border border-[#F5D9E5] bg-[#FFFDF9] text-xs text-[#300715] focus:outline-none focus:border-[#850F37]"
                  />
                </div>

                <div className="pt-1 flex flex-col sm:flex-row gap-2">
                  <button
                    type="button"
                    onClick={handleCopyWaText}
                    className="flex-1 py-1.5 px-3 rounded-lg bg-[#850F37] text-[#FFF9E8] text-xs font-medium flex items-center justify-center gap-1.5 shadow-2xs hover:bg-[#700C2E] transition-colors cursor-pointer min-h-[36px]"
                  >
                    {copiedWaMessage ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedWaMessage ? 'Tersalin' : 'Salin Pesan'}</span>
                  </button>

                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(`Kepada Yth. ${demoGuestName},\n\nTanpa mengurangi rasa hormat, kami mengundang Anda ke pernikahan Laras & Bima. Tautan resmi: https://undangin.id/laras-bima?to=${encodeURIComponent(demoGuestName)}`)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="py-1.5 px-3 rounded-lg bg-[#1E7145] hover:bg-[#165634] text-white text-xs font-medium flex items-center justify-center gap-1.5 transition-colors min-h-[36px]"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Kirim via WA</span>
                  </a>
                </div>
              </div>

              {/* WhatsApp Bubble Preview with Subtle 3D Tilt */}
              <TiltCard3D maxTiltDeg={1.5} className="w-full">
                <div className="bg-[#F8F5EE] p-3 sm:p-3.5 rounded-xl border border-stone-200/80 shadow-2xs space-y-2 font-sans">
                  <div className="flex items-center gap-1.5 pb-1.5 border-b border-stone-200 text-xs font-medium text-stone-700">
                    <div className="w-5 h-5 rounded-full bg-[#1E7145] text-white flex items-center justify-center font-bold text-[9px]">
                      WA
                    </div>
                    <p className="font-semibold text-[11px] leading-none text-[#300715]">Pratinjau Pesan</p>
                  </div>

                  <div className="bg-[#FFFFFF] p-2.5 rounded-lg rounded-tl-none shadow-2xs text-[11px] text-stone-800 space-y-1.5 leading-relaxed">
                    <p>Kepada Yth. <strong>{demoGuestName}</strong>,</p>
                    <p>Tanpa mengurangi rasa hormat, kami mengundang Anda ke perayaan pernikahan kami:</p>
                    <p className="font-['Cormorant_Garamond'] text-sm font-semibold text-[#850F37]">Laras &amp; Bima</p>
                    <p className="text-[10px] text-[#784453]">Sabtu, 20 Desember 2026 • Bandung</p>
                    <div className="p-1.5 rounded-md bg-[#FFF9E8] border border-[#F5D9E5]/80 text-[10px] text-[#850F37] font-mono break-all flex items-center gap-1">
                      <ExternalLink className="w-3 h-3 shrink-0 text-[#850F37]" />
                      <span>https://undangin.id/laras-bima?to={encodeURIComponent(demoGuestName)}</span>
                    </div>
                    <p className="text-[8.5px] text-stone-400 text-right">09:41 ✓✓</p>
                  </div>
                </div>
              </TiltCard3D>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          CURATED DESIGNER TEMPLATES CATALOG
         ======================================================== */}
      <section className="py-10 lg:py-14 bg-[#FFFFFF] border-b border-[#F5D9E5]/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-8">
            <div className="space-y-1">
              <h2 className="font-['Cormorant_Garamond'] text-xl sm:text-2xl font-semibold text-[#300715] tracking-tight">
                Katalog Desain Pilihan
              </h2>
              <p className="text-xs text-[#784453]">
                Pilihan tema berestetika editorial dari adat nusantara hingga modern klasik.
              </p>
            </div>

            <Link
              to="/template"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#850F37] hover:text-[#700C2E] group"
            >
              <span>Lihat Semua Tema (12+)</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-5xl mx-auto">
            {TEMPLATES.slice(0, 3).map(template => (
              <TiltCard3D key={template.id} maxTiltDeg={1.5} className="h-full">
                <div 
                  className="bg-[#FFFDF9] rounded-xl border border-[#F5D9E5]/80 overflow-hidden group shadow-2xs hover:shadow-xs transition-all duration-300 flex flex-col h-full"
                >
                  <div className="relative aspect-[16/11] overflow-hidden bg-stone-100">
                    <img
                      src={template.thumbnail}
                      alt={template.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-102"
                    />
                    <div className="absolute top-2.5 left-2.5 flex gap-1">
                      <span className="px-2 py-0.5 rounded-full bg-[#850F37]/90 text-[#FFF9E8] text-[9px] font-medium uppercase tracking-wider">
                        {template.category}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-white/95 text-[#300715] text-[9px] font-medium uppercase tracking-wider">
                        {template.tier}
                      </span>
                    </div>
                    <div className="absolute inset-0 bg-[#300715]/35 transition-opacity flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                      <Link
                        to={legacyTemplateLink(template.id)}
                        className="px-2.5 py-1 rounded-md bg-white text-[#850F37] text-xs font-medium shadow-xs hover:bg-[#FFF9E8] transition-colors"
                      >
                        Pratinjau
                      </Link>
                      <Link
                        to="/app"
                        className="px-2.5 py-1 rounded-md bg-[#850F37] text-[#FFF9E8] text-xs font-medium shadow-xs hover:bg-[#700C2E] transition-colors"
                      >
                        Pilih
                      </Link>
                    </div>
                  </div>

                  <div className="p-3.5 space-y-1.5 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-['Cormorant_Garamond'] text-sm sm:text-base font-semibold text-[#300715] tracking-tight">
                        {template.name}
                      </h3>
                      <p className="text-[11px] text-[#784453] line-clamp-1 mt-0.5">
                        {template.description}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-[#F5D9E5]/70 flex items-center justify-between text-[11px]">
                      <span className="text-[#784453]">{template.usedCount.toLocaleString('id-ID')} pasangan</span>
                      <span className="font-medium text-[#850F37] flex items-center gap-1">
                        <Star className="w-3 h-3 fill-[#850F37] text-[#850F37]" />
                        <span>{template.rating}</span>
                      </span>
                    </div>
                  </div>
                </div>
              </TiltCard3D>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================
          PRICING PACKAGES
         ======================================================== */}
      <section id="harga" className="relative py-12 lg:py-16 bg-[#FFFDF9] border-b border-[#F5D9E5]/60 overflow-hidden">
        {/* Soft luxury ambient aura glow */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_45%_at_50%_50%,#F5D9E5_0%,transparent_75%)] opacity-40 pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-xl mx-auto space-y-1.5 mb-10">
            <h2 className="font-['Cormorant_Garamond'] text-2xl sm:text-3xl font-semibold text-[#300715] tracking-tight">
              Pilihan Paket yang Jelas &amp; Transparan
            </h2>
            <p className="text-xs sm:text-[13px] text-[#784453]">
              Sekali bayar tanpa langganan. 0% potongan amplop digital.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 max-w-4xl mx-auto items-stretch pt-6 sm:pt-7">
            {PRICING_PACKAGES.map((pkg, idx) => (
              <PricingCard
                key={pkg.id}
                pkg={pkg}
                index={idx}
                isSelected={selectedPackageId === pkg.id}
                onSelect={(id) => setSelectedPackageId(prev => (prev === id ? null : id))}
              />
            ))}
          </div>

          {/* Reassurance Micro-Strip for Higher Conversion */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-[#784453]">
            <div className="flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-[#1E7145] stroke-[2.5]" />
              <span className="font-medium text-[#300715]">Sekali Bayar Selamanya</span>
            </div>
            <span className="text-[#F5D9E5] hidden sm:inline">•</span>
            <div className="flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-[#1E7145] stroke-[2.5]" />
              <span className="font-medium text-[#300715]">0% Potongan Hadiah Tamu</span>
            </div>
            <span className="text-[#F5D9E5] hidden sm:inline">•</span>
            <div className="flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-[#1E7145] stroke-[2.5]" />
              <span className="font-medium text-[#300715]">Aktivasi Instan &amp; Garansi Bantuan</span>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          FAQ ACCORDION
         ======================================================== */}
      <section className="py-14 lg:py-20 bg-[#FFFFFF]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="text-center space-y-1.5">
            <h2 className="font-['Cormorant_Garamond'] text-xl sm:text-2xl lg:text-[1.75rem] font-semibold text-[#300715] tracking-tight">
              Hal yang Sering Ditanyakan
            </h2>
          </div>

          <Accordion items={faqItems} />
        </div>
      </section>

      <Footer />
    </div>
  );
};
