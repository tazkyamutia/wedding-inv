import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  ArrowRight, Sparkles, CheckCircle2, Heart, Smartphone, Gift, 
  Music2, CalendarCheck, Share2, ShieldCheck, Star, Users, MessageSquareHeart,
  ChevronRight, Play, Eye, Palette, Check, Layers, ArrowUpRight, Compass,
  Sliders, MessageCircle, Send, QrCode, Disc3, Copy, ExternalLink, Zap, X
} from 'lucide-react';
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
      <section className="relative pt-10 pb-16 lg:pt-16 lg:pb-24 border-b border-[#F5D9E5]/60 overflow-hidden bg-gradient-to-b from-[#FFF9E8]/30 via-[#FFFDF9] to-[#FFFDF9]">
        {/* Soft luxury ambient aura glow - subdued and restrained */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_50%_-10%,#F5D9E5_0%,transparent_70%)] opacity-35 pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            
            {/* Left Column: Headline & Value Proposition */}
            <div className="lg:col-span-7 space-y-5 text-center lg:text-left">
              {/* Headline: Compact, Neat, Haute-Couture Serif */}
              <h1 className="font-['Cormorant_Garamond'] text-2xl sm:text-3xl lg:text-[2.25rem] font-semibold tracking-[-0.015em] text-[#300715] leading-[1.2] text-balance">
                Undangan pernikahan digital berestetika editorial yang{' '}
                <span className="italic font-normal text-[#850F37]">anggun</span> dan personal.
              </h1>

              <p className="text-xs sm:text-[13.5px] text-[#784453] max-w-xl mx-auto lg:mx-0 leading-relaxed font-normal">
                Hadirkan kesan pertama yang berharga bagi keluarga dan sahabat. Website undangan tanpa iklan komersial, amplop digital langsung ke rekening pribadi, dan tautan unik terpersonalisasi via WhatsApp.
              </p>

              {/* Main Action CTAs */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-1">
                <Link
                  to="/template"
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#850F37] hover:bg-[#700C2E] text-[#FFF9E8] font-medium text-xs sm:text-[13px] shadow-2xs flex items-center justify-center gap-2 transition-colors min-h-[42px]"
                >
                  <span>Jelajahi Katalog Desain</span>
                  <ArrowRight className="w-4 h-4 text-[#FFF9E8]" />
                </Link>

                <Link
                  to="/u/laras-bima?tema=jawa-watercolor"
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#FFFFFF] hover:bg-[#FFF5F0] text-[#850F37] border border-[#F5D9E5]/90 font-medium text-xs sm:text-[13px] shadow-2xs flex items-center justify-center gap-2 transition-colors min-h-[42px]"
                >
                  <Eye className="w-4 h-4 text-[#850F37]" />
                  <span>Lihat Contoh Undangan</span>
                </Link>
              </div>

              {/* Refined Atelier Guarantee Strip - Quiet, Neat & Editorial */}
              <div className="pt-5 border-t border-[#F5D9E5]/70 flex flex-wrap items-center justify-center lg:justify-start gap-y-2 gap-x-5 text-xs text-[#784453]">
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
              {/* Studio View Selector Chips */}
              <div className="w-full max-w-[280px] mb-3.5 flex items-center justify-between p-1 rounded-xl bg-[#FFF9E8]/60 border border-[#F5D9E5]/80 shadow-2xs text-xs font-medium">
                <span className="text-[10px] uppercase tracking-wider text-[#784453] font-semibold px-2">
                  Pratinjau:
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setActivePreviewTab('sampul')}
                    className={`px-3 py-1 rounded-lg text-xs transition-colors cursor-pointer ${
                      activePreviewTab === 'sampul'
                        ? 'bg-[#850F37] text-[#FFF9E8] font-medium shadow-2xs'
                        : 'text-[#784453] hover:text-[#850F37]'
                    }`}
                  >
                    Sampul
                  </button>
                  <button
                    type="button"
                    onClick={() => setActivePreviewTab('mempelai')}
                    className={`px-3 py-1 rounded-lg text-xs transition-colors cursor-pointer ${
                      activePreviewTab === 'mempelai'
                        ? 'bg-[#850F37] text-[#FFF9E8] font-medium shadow-2xs'
                        : 'text-[#784453] hover:text-[#850F37]'
                    }`}
                  >
                    Isi Undangan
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
                    startOpened={activePreviewTab !== 'sampul'}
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
      <section className="py-14 lg:py-20 bg-[#FFFFFF] border-b border-[#F5D9E5]/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto space-y-2 mb-12">
            <h2 className="font-['Cormorant_Garamond'] text-xl sm:text-2xl lg:text-[1.75rem] font-semibold text-[#300715] tracking-tight">
              Standar Kenyamanan untuk Anda dan Tamu
            </h2>
            <p className="text-xs sm:text-[13px] text-[#784453] leading-relaxed">
              Dirancang untuk menghormati setiap tamu yang Anda undang, menjaga kekhidmatan momen sakral, dan memudahkan persiapan hari bahagia.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto items-stretch">
            {/* Pillar 1 */}
            <TiltCard3D maxTiltDeg={2} className="h-full">
              <div className="p-6 sm:p-7 rounded-3xl bg-[#FFFDF9] border border-[#F5D9E5]/80 space-y-3.5 h-full flex flex-col justify-between shadow-2xs hover:border-[#850F37]/30 transition-all">
                <div className="space-y-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#FFF9E8] border border-[#F5D9E5] text-[#850F37] flex items-center justify-center shadow-2xs">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <h3 className="font-['Cormorant_Garamond'] text-base sm:text-[1.125rem] font-semibold text-[#300715] tracking-tight">
                    100% Bebas Iklan Komersial
                  </h3>
                  <p className="text-xs text-[#784453] leading-relaxed font-normal">
                    Pernikahan adalah momen sakral keluarga. Website undangan Anda bersih sepenuhnya dari banner iklan pihak ketiga, pop-up promosi, maupun video sponsor yang mengganggu kenyamanan membaca para tamu.
                  </p>
                </div>
                <div className="pt-3 border-t border-[#F5D9E5]/70 flex items-center gap-1.5 text-[11.5px] text-[#850F37]/90 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#850F37]" />
                  <span>Tampilan privat &amp; tenang</span>
                </div>
              </div>
            </TiltCard3D>

            {/* Pillar 2 - Calm, unified atelier styling */}
            <TiltCard3D maxTiltDeg={2} className="h-full">
              <div className="p-6 sm:p-7 rounded-3xl bg-[#FFFDF9] border border-[#F5D9E5]/80 space-y-3.5 h-full flex flex-col justify-between shadow-2xs hover:border-[#850F37]/30 transition-all">
                <div className="space-y-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#FFF9E8] border border-[#F5D9E5] text-[#850F37] flex items-center justify-center shadow-2xs">
                    <Gift className="w-4 h-4" />
                  </div>
                  <h3 className="font-['Cormorant_Garamond'] text-base sm:text-[1.125rem] font-semibold text-[#300715] tracking-tight">
                    0% Potongan Amplop &amp; QRIS
                  </h3>
                  <p className="text-xs text-[#784453] leading-relaxed font-normal">
                    Setiap amplop digital dan transfer hadiah pernikahan langsung terkirim utuh ke rekening bank pribadi (BCA, Mandiri, BRI) atau QRIS Anda tanpa perantara dan tanpa potongan komisi sepeser pun.
                  </p>
                </div>
                <div className="pt-3 border-t border-[#F5D9E5]/70 flex items-center gap-1.5 text-[11.5px] text-[#850F37]/90 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#850F37]" />
                  <span>Langsung masuk ke rekening pribadi</span>
                </div>
              </div>
            </TiltCard3D>

            {/* Pillar 3 */}
            <TiltCard3D maxTiltDeg={2} className="h-full">
              <div className="p-6 sm:p-7 rounded-3xl bg-[#FFFDF9] border border-[#F5D9E5]/80 space-y-3.5 h-full flex flex-col justify-between shadow-2xs hover:border-[#850F37]/30 transition-all">
                <div className="space-y-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#FFF9E8] border border-[#F5D9E5] text-[#850F37] flex items-center justify-center shadow-2xs">
                    <MessageSquareHeart className="w-4 h-4" />
                  </div>
                  <h3 className="font-['Cormorant_Garamond'] text-base sm:text-[1.125rem] font-semibold text-[#300715] tracking-tight">
                    Pesan WhatsApp Personal Otomatis
                  </h3>
                  <p className="text-xs text-[#784453] leading-relaxed font-normal">
                    Sapa setiap keluarga dan sahabat dengan nama terhormat mereka. Sistem secara instan menyusun salam pembuka resmi yang sopan lengkap dengan tautan unik, siap dikirimkan dalam satu sentuhan.
                  </p>
                </div>
                <div className="pt-3 border-t border-[#F5D9E5]/70 flex items-center gap-1.5 text-[11.5px] text-[#850F37]/90 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#850F37]" />
                  <span>Kirim ke ribuan tamu tanpa ketik ulang</span>
                </div>
              </div>
            </TiltCard3D>
          </div>
        </div>
      </section>

      {/* ========================================================
          INTERACTIVE WHATSAPP BROADCAST GENERATOR SANDBOX
         ======================================================== */}
      <section className="py-14 lg:py-20 bg-[#FFFDF9] border-b border-[#F5D9E5]/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto bg-[#FFFFFF] rounded-3xl border border-[#F5D9E5]/80 shadow-2xs p-6 sm:p-10 space-y-6">
            <div className="text-center space-y-1.5">
              <h2 className="font-['Cormorant_Garamond'] text-xl sm:text-2xl lg:text-[1.75rem] font-semibold text-[#300715] tracking-tight">
                Kirim Undangan ke WhatsApp Lebih Personal &amp; Cepat
              </h2>
              <p className="text-xs sm:text-[13px] text-[#784453] max-w-lg mx-auto leading-relaxed">
                Uji coba langsung bagaimana nama tamu otomatis terpasang rapi ke dalam teks salam pembuka dan tautan resmi undangan Anda:
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              {/* Form Input */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#300715] mb-1.5">
                    Nama Tamu Terhormat
                  </label>
                  <input
                    type="text"
                    value={demoGuestName}
                    onChange={e => setDemoGuestName(e.target.value)}
                    placeholder="Contoh: Bpk. Prof. Hendra & Istri"
                    className="w-full px-3.5 py-2 rounded-xl border border-[#F5D9E5] bg-[#FFFDF9] text-xs text-[#300715] focus:outline-none focus:border-[#850F37]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#300715] mb-1.5">
                    Nomor WhatsApp Tamu (Opsional)
                  </label>
                  <input
                    type="tel"
                    value={simulatedWaNumber}
                    onChange={e => setSimulatedWaNumber(e.target.value)}
                    placeholder="081234567890"
                    className="w-full px-3.5 py-2 rounded-xl border border-[#F5D9E5] bg-[#FFFDF9] text-xs text-[#300715] focus:outline-none focus:border-[#850F37]"
                  />
                </div>

                <div className="pt-1.5 flex flex-col sm:flex-row gap-2.5">
                  <button
                    type="button"
                    onClick={handleCopyWaText}
                    className="flex-1 py-2 px-4 rounded-xl bg-[#850F37] text-[#FFF9E8] text-xs font-medium flex items-center justify-center gap-2 shadow-2xs hover:bg-[#700C2E] transition-colors cursor-pointer min-h-[40px]"
                  >
                    {copiedWaMessage ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{copiedWaMessage ? 'Pesan Tersalin!' : 'Salin Pesan WhatsApp'}</span>
                  </button>

                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(`Kepada Yth. ${demoGuestName},\n\nTanpa mengurangi rasa hormat, kami mengundang Anda ke pernikahan Laras & Bima. Tautan resmi: https://undangin.id/laras-bima?to=${encodeURIComponent(demoGuestName)}`)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="py-2 px-4 rounded-xl bg-[#1E7145] hover:bg-[#165634] text-white text-xs font-medium flex items-center justify-center gap-2 transition-colors min-h-[40px]"
                  >
                    <Send className="w-4 h-4" />
                    <span>Kirim via WA</span>
                  </a>
                </div>
              </div>

              {/* WhatsApp Bubble Preview with Subtle 3D Tilt */}
              <TiltCard3D maxTiltDeg={2} className="w-full">
                <div className="bg-[#F8F5EE] p-4 sm:p-5 rounded-2xl border border-stone-200/80 shadow-2xs space-y-3 font-sans">
                  <div className="flex items-center gap-2 pb-2 border-b border-stone-200 text-xs font-medium text-stone-700">
                    <div className="w-6 h-6 rounded-full bg-[#1E7145] text-white flex items-center justify-center font-bold text-[10px]">
                      WA
                    </div>
                    <div>
                      <p className="font-semibold text-xs leading-none text-[#300715]">WhatsApp Preview</p>
                      <p className="text-[10px] text-[#784453]">Tampilan di layar tamu</p>
                    </div>
                  </div>

                  <div className="bg-[#FFFFFF] p-3.5 rounded-xl rounded-tl-none shadow-2xs text-xs text-stone-800 space-y-2 leading-relaxed">
                    <p>Kepada Yth. <strong>{demoGuestName}</strong>,</p>
                    <p>Tanpa mengurangi rasa hormat, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk menghadiri perayaan pernikahan kami:</p>
                    <p className="font-['Cormorant_Garamond'] text-base font-semibold text-[#850F37]">Laras &amp; Bima</p>
                    <p className="text-[11px] text-[#784453]">Sabtu, 20 Desember 2026 • Bandung</p>
                    <div className="p-2 rounded-lg bg-[#FFF9E8] border border-[#F5D9E5]/80 text-[11px] text-[#850F37] font-mono break-all flex items-center gap-1.5">
                      <ExternalLink className="w-3.5 h-3.5 shrink-0 text-[#850F37]" />
                      <span>https://undangin.id/laras-bima?to={encodeURIComponent(demoGuestName)}</span>
                    </div>
                    <p className="text-[9px] text-stone-400 text-right">09:41 ✓✓</p>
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
      <section className="py-14 lg:py-20 bg-[#FFFFFF] border-b border-[#F5D9E5]/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="space-y-1.5">
              <h2 className="font-['Cormorant_Garamond'] text-xl sm:text-2xl lg:text-[1.75rem] font-semibold text-[#300715] tracking-tight">
                Katalog Desain Siap Pakai
              </h2>
              <p className="text-xs sm:text-[13px] text-[#784453]">
                Pilihan tema berestetika tinggi, dari keagungan adat nusantara hingga modern minimalis beraksen emas.
              </p>
            </div>

            <Link
              to="/template"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#850F37] hover:text-[#700C2E] group"
            >
              <span>Lihat Semua Tema (12+)</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {TEMPLATES.slice(0, 3).map(template => (
              <TiltCard3D key={template.id} maxTiltDeg={2} className="h-full">
                <div 
                  className="bg-[#FFFDF9] rounded-2xl border border-[#F5D9E5]/80 overflow-hidden group shadow-2xs hover:shadow-xs transition-all duration-300 flex flex-col h-full"
                >
                  <div className="relative aspect-[9/13] overflow-hidden bg-stone-100">
                    <img
                      src={template.thumbnail}
                      alt={template.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-102"
                    />
                    <div className="absolute top-3 left-3 flex gap-1.5">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#850F37]/90 text-[#FFF9E8] text-[9.5px] font-medium uppercase tracking-wider">
                        {template.category}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-white/95 text-[#300715] text-[9.5px] font-medium uppercase tracking-wider">
                        {template.tier}
                      </span>
                    </div>
                    <div className="absolute inset-0 bg-[#300715]/35 transition-opacity flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                      <Link
                        to={legacyTemplateLink(template.id)}
                        className="px-3 py-1.5 rounded-lg bg-white text-[#850F37] text-xs font-medium shadow-xs hover:bg-[#FFF9E8] transition-colors"
                      >
                        Pratinjau
                      </Link>
                      <Link
                        to="/app"
                        className="px-3 py-1.5 rounded-lg bg-[#850F37] text-[#FFF9E8] text-xs font-medium shadow-xs hover:bg-[#700C2E] transition-colors"
                      >
                        Gunakan Tema
                      </Link>
                    </div>
                  </div>

                  <div className="p-4.5 space-y-2 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-['Cormorant_Garamond'] text-base sm:text-[1.125rem] font-semibold text-[#300715] tracking-tight">
                        {template.name}
                      </h3>
                      <p className="text-xs text-[#784453] line-clamp-2 mt-1">
                        {template.description}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-[#F5D9E5]/70 flex items-center justify-between text-xs">
                      <span className="text-[#784453]">{template.usedCount.toLocaleString('id-ID')} pasangan</span>
                      <span className="font-medium text-[#850F37] flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-[#850F37] text-[#850F37]" />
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
      <section id="harga" className="py-14 lg:py-20 bg-[#FFFDF9] border-b border-[#F5D9E5]/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto space-y-1.5 mb-10">
            <h2 className="font-['Cormorant_Garamond'] text-xl sm:text-2xl lg:text-[1.75rem] font-semibold text-[#300715] tracking-tight">
              Pilihan Paket yang Jelas &amp; Terjangkau
            </h2>
            <p className="text-xs sm:text-[13px] text-[#784453]">
              Bayar sekali untuk selamanya. Tanpa biaya langganan bulanan dan 0% potongan amplop digital.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-5xl mx-auto items-stretch">
            {PRICING_PACKAGES.map(pkg => (
              <PricingCard key={pkg.id} pkg={pkg} />
            ))}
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
