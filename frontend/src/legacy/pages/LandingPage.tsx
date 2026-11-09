import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, Sparkles, CheckCircle2, Gift, ShieldCheck, MessageSquareHeart,
  Eye, Check, Send, Copy, ExternalLink, Mail, CalendarHeart, Heart, Music2,
} from 'lucide-react';
import { motion, MotionConfig } from 'motion/react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { PhoneMockup } from '../components/PhoneMockup';
import { PricingCard } from '../components/PricingCard';
import { Accordion, AccordionItem } from '../components/Accordion';
import { InvitationLiveRenderer } from '../components/InvitationLiveRenderer';
import { PRICING_PACKAGES } from '../data/packages';
import { useToast } from '../components/Toast';
import { mockTemplates } from '../../data/templates';
import { TemplateCard } from '../../components/marketing/TemplateCard';
import { TiltCard3D } from '../../components/three-d';
import {
  CountUp, FloatingChip, Reveal, SectionHeader, SMOOTH_EASE, Stagger, StaggerItem,
} from '../components/Reveal';

type PreviewTab = 'sampul' | 'mempelai';

/* Kelas bersama agar setiap section memakai ritme jarak & lebar yang sama. */
const SECTION = 'relative py-16 sm:py-20 lg:py-24 overflow-hidden';
const CONTAINER = 'relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8';
const CARD = 'rounded-3xl bg-[#FFFFFF] border border-[#F5D9E5] shadow-[0_1px_2px_rgba(48,7,21,0.04)]';

const heroContainer = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
};
const heroItem = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: SMOOTH_EASE } },
};

const PREVIEW_TABS: { id: PreviewTab; label: string; icon: React.ReactNode }[] = [
  { id: 'sampul', label: 'Sampul', icon: <Mail className="w-3.5 h-3.5" /> },
  { id: 'mempelai', label: 'Isi Undangan', icon: <Sparkles className="w-3.5 h-3.5" /> },
];

export const LandingPage: React.FC = () => {
  const [activePreviewTab, setActivePreviewTab] = useState<PreviewTab>('sampul');
  const [demoGuestName, setDemoGuestName] = useState('Bpk. Prof. Hendra & Istri');
  const [simulatedWaNumber, setSimulatedWaNumber] = useState('081234567890');
  const [copiedWaMessage, setCopiedWaMessage] = useState(false);
  const [selectedPackageId, setSelectedPackageId] = useState<string | null>(null);
  const { showToast } = useToast();

  const guestLink = `https://undangin.id/laras-bima?to=${encodeURIComponent(demoGuestName)}`;

  const handleCopyWaText = () => {
    const message = `Kepada Yth. ${demoGuestName},\n\nTanpa mengurangi rasa hormat, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk menghadiri perayaan pernikahan kami:\n\nLaras & Bima\nSabtu, 20 Desember 2026\nBandung, Jawa Barat\n\nUntuk info lengkap agenda acara & konfirmasi kehadiran, silakan buka tautan undangan resmi berikut:\n${guestLink}\n\nMerupakan suatu kehormatan dan kebahagiaan bagi kami atas kehadiran dan doa restu Anda.\n\nSalam hangat,\nLaras & Bima`;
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

  const pillars = [
    {
      icon: ShieldCheck,
      badge: '100% Khidmat',
      title: 'Bebas Iklan Komersial',
      desc: 'Undangan Anda bersih tanpa banner promosi pihak ketiga, pop-up, atau video sponsor yang mengganggu kekhidmatan.',
      proof: (
        <>
          <ProofRow label="Kecepatan Buka Halaman" value="< 1 Detik" />
          <ProofRow label="Iklan Pihak Ketiga" value="0 (Nol) Iklan" accent />
          <ProofNote>Privasi data tamu terjaga tanpa pelacak iklan</ProofNote>
        </>
      ),
    },
    {
      icon: Gift,
      badge: 'Transparan 100%',
      title: '0% Potongan Hadiah',
      desc: 'Amplop digital dan transfer hadiah masuk utuh tanpa potongan biaya perantara. Langsung ke rekening bank atau QRIS Anda.',
      proof: (
        <>
          <ProofRow label="Biaya Admin / Platform" value="Rp 0 (Gratis)" accent />
          <ProofRow label="Kado Tamu Rp 500.000" value="Diterima Utuh Rp 500.000" />
          <ProofNote>Mendukung langsung: BCA • Mandiri • BRI • QRIS</ProofNote>
        </>
      ),
    },
    {
      icon: MessageSquareHeart,
      badge: 'Sentuhan Hangat',
      title: 'Tautan WhatsApp Personal',
      desc: 'Sapa setiap tamu dengan nama dan gelar mereka. Teks ucapan dan tautan resmi siap dikirim dalam satu sentuhan langsung.',
      proof: (
        <>
          <div className="p-3 rounded-2xl bg-[#FFF9E8] border border-[#F5D9E5] text-xs text-[#300715] leading-snug">
            “Kepada Yth. <strong className="text-[#850F37]">Bpk. Hendra &amp; Istri</strong>...”
          </div>
          <ProofRow
            label="Parameter link resmi"
            value={<span className="font-mono text-[11px]">?to=NamaTamu</span>}
            accent
          />
        </>
      ),
    },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#FFFDF9] text-[#300715] flex flex-col font-sans overflow-x-clip">
        <Navbar />

        {/* ================= HERO ================= */}
        <section className="relative pt-10 pb-16 sm:pt-14 sm:pb-20 lg:pt-16 lg:pb-24 overflow-hidden">
          {/* Aura lembut yang bergerak pelan */}
          <motion.div
            aria-hidden
            className="absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[600px] rounded-full bg-[radial-gradient(closest-side,#F5D9E5,transparent)] opacity-70 pointer-events-none"
            animate={{ scale: [1, 1.08, 1], opacity: [0.6, 0.8, 0.6] }}
            transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            aria-hidden
            className="absolute top-1/2 -right-40 w-[420px] h-[420px] rounded-full bg-[radial-gradient(closest-side,#FDBEC0,transparent)] opacity-30 pointer-events-none"
            animate={{ y: [0, -30, 0] }}
            transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
          />

          <div className={CONTAINER}>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
              {/* Kolom kiri: headline */}
              <motion.div
                className="lg:col-span-7 space-y-6 text-center lg:text-left"
                variants={heroContainer}
                initial="hidden"
                animate="show"
              >
                <motion.div variants={heroItem}>
                  <span className="inline-flex items-center gap-2 pl-1.5 pr-3.5 py-1.5 rounded-full bg-white border border-[#F5D9E5] shadow-[0_1px_2px_rgba(48,7,21,0.04)] text-xs font-medium text-[#784453]">
                    <span className="px-2 py-0.5 rounded-full bg-[#850F37] text-[#FFF9E8] text-[10px] font-semibold uppercase tracking-wider">
                      Baru
                    </span>
                    {mockTemplates.length}+ tema adat &amp; modern siap pakai
                  </span>
                </motion.div>

                <motion.h1
                  variants={heroItem}
                  className="font-display text-[2rem] leading-[1.12] sm:text-5xl lg:text-[3.4rem] font-semibold tracking-[-0.025em] text-[#300715] text-balance"
                >
                  Undangan pernikahan digital berestetika editorial yang{' '}
                  <span className="relative inline-block italic font-normal text-[#850F37]">
                    anggun
                    <motion.svg
                      aria-hidden
                      viewBox="0 0 200 12"
                      className="absolute left-0 -bottom-1.5 w-full h-3 text-[#E7627D]"
                      preserveAspectRatio="none"
                    >
                      <motion.path
                        d="M2 8 C 50 2, 150 2, 198 7"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 1.1, delay: 0.9, ease: SMOOTH_EASE }}
                      />
                    </motion.svg>
                  </span>{' '}
                  dan personal.
                </motion.h1>

                <motion.p
                  variants={heroItem}
                  className="text-sm sm:text-base text-[#784453] max-w-xl mx-auto lg:mx-0 leading-relaxed"
                >
                  Hadirkan kesan pertama yang berharga bagi keluarga dan sahabat. Website undangan tanpa iklan komersial,
                  amplop digital langsung ke rekening pribadi, dan tautan unik terpersonalisasi via WhatsApp.
                </motion.p>

                <motion.div
                  variants={heroItem}
                  className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3"
                >
                  <Link
                    to="/template"
                    className="group px-6 py-3 rounded-full bg-[#850F37] hover:bg-[#700C2E] text-[#FFF9E8] font-medium text-sm shadow-[0_10px_24px_-10px_rgba(133,15,55,0.6)] flex items-center justify-center gap-2 transition-all duration-300 hover:-translate-y-0.5 min-h-[48px]"
                  >
                    <span>Jelajahi Katalog Desain</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                  <Link
                    to="/u/laras-bima?tema=jawa-watercolor"
                    className="px-6 py-3 rounded-full bg-white hover:bg-[#FFF5F0] text-[#850F37] border border-[#F5D9E5] font-medium text-sm flex items-center justify-center gap-2 transition-all duration-300 hover:-translate-y-0.5 min-h-[48px]"
                  >
                    <Eye className="w-4 h-4" />
                    <span>Lihat Contoh Undangan</span>
                  </Link>
                </motion.div>

                <motion.ul
                  variants={heroItem}
                  className="flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 text-xs sm:text-[13px] text-[#300715] font-medium"
                >
                  {['100% Bebas Iklan', '0% Potongan Hadiah', 'Sampul Interaktif 3D & 2D'].map((t) => (
                    <li key={t} className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-[#850F37]" />
                      {t}
                    </li>
                  ))}
                </motion.ul>
              </motion.div>

              {/* Kolom kanan: studio pratinjau */}
              <motion.div
                className="lg:col-span-5 flex flex-col items-center"
                initial={{ opacity: 0, y: 40, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 1, delay: 0.35, ease: SMOOTH_EASE }}
              >
                <div className="mb-4 inline-flex items-center p-1 rounded-full bg-white border border-[#F5D9E5] shadow-[0_1px_2px_rgba(48,7,21,0.04)]">
                  {PREVIEW_TABS.map((tab) => {
                    const active = activePreviewTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActivePreviewTab(tab.id)}
                        aria-pressed={active}
                        className={`relative px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-2 transition-colors duration-300 cursor-pointer ${
                          active ? 'text-[#FFF9E8]' : 'text-[#784453] hover:text-[#850F37]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="heroPreviewPill"
                            className="absolute inset-0 bg-[#850F37] rounded-full"
                            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                          />
                        )}
                        <span className="relative z-10 flex items-center gap-2">
                          {tab.icon}
                          {tab.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="relative">
                  <FloatingChip className="hidden sm:block -left-24 top-16" delay={0.9}>
                    <span className="w-6 h-6 rounded-full bg-[#EBF7F0] text-[#1E7145] flex items-center justify-center">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                    RSVP: Hadir 2 orang
                  </FloatingChip>
                  <FloatingChip className="hidden sm:block -right-20 top-40" delay={1.1} drift={10}>
                    <span className="w-6 h-6 rounded-full bg-[#FFF9E8] text-[#850F37] flex items-center justify-center">
                      <Gift className="w-3.5 h-3.5" />
                    </span>
                    Amplop masuk Rp 500.000
                  </FloatingChip>
                  <FloatingChip className="hidden sm:block -left-16 bottom-24" delay={1.3} drift={6}>
                    <span className="w-6 h-6 rounded-full bg-[#F5D9E5] text-[#850F37] flex items-center justify-center">
                      <Music2 className="w-3.5 h-3.5" />
                    </span>
                    Lagu latar diputar
                  </FloatingChip>

                  <TiltCard3D maxTiltDeg={2.5} className="w-full flex justify-center">
                    <PhoneMockup urlBarText={`undangin.id/laras-bima?to=${encodeURIComponent(demoGuestName)}`}>
                      <InvitationLiveRenderer
                        data={{ guestName: demoGuestName }}
                        isOpened={activePreviewTab !== 'sampul'}
                        onOpenChange={(open) => setActivePreviewTab(open ? 'mempelai' : 'sampul')}
                      />
                    </PhoneMockup>
                  </TiltCard3D>
                </div>
              </motion.div>
            </div>

            {/* Strip statistik dengan angka berhitung */}
            <Stagger className="mt-16 lg:mt-20 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4" stagger={0.08}>
              {[
                { value: <CountUp to={mockTemplates.length} suffix="+" />, label: 'Tema adat & modern' },
                { value: <CountUp to={0} suffix="%" />, label: 'Potongan amplop digital' },
                { value: <CountUp to={100} suffix="%" />, label: 'Bebas iklan komersial' },
                { value: <>&lt; <CountUp to={1} /> dtk</>, label: 'Waktu buka undangan' },
              ].map((s) => (
                <StaggerItem
                  key={s.label}
                  className={`${CARD} px-5 py-5 sm:py-6 text-center lg:text-left hover:-translate-y-1 hover:shadow-[0_16px_32px_-16px_rgba(133,15,55,0.25)] transition-all duration-500`}
                >
                  <p className="font-display text-2xl sm:text-3xl font-semibold text-[#850F37] tracking-tight">{s.value}</p>
                  <p className="mt-1 text-xs sm:text-[13px] text-[#784453]">{s.label}</p>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>

        {/* ================= KEUNGGULAN (BENTO) ================= */}
        <section className={`${SECTION} bg-[#FFFFFF]`}>
          <div className={CONTAINER}>
            <SectionHeader
              eyebrow="Keunggulan"
              title={<>Kenyamanan Tamu &amp; <span className="italic font-normal text-[#850F37]">Kualitas Atelier</span></>}
              description="Standar privasi, transparansi finansial, dan estetika tanpa kompromi untuk menjaga kekhidmatan hari bahagia Anda."
            />

            <Stagger className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5" stagger={0.12}>
              {pillars.map(({ icon: Icon, badge, title, desc, proof }) => (
                <StaggerItem key={title} className="h-full">
                  <div className="group h-full rounded-3xl bg-[#FFFDF9] border border-[#F5D9E5] p-6 sm:p-7 flex flex-col transition-all duration-500 hover:-translate-y-1.5 hover:border-[#850F37]/30 hover:shadow-[0_24px_48px_-24px_rgba(133,15,55,0.35)]">
                    <div className="flex items-center justify-between">
                      <div className="w-12 h-12 rounded-2xl bg-[#FFF9E8] border border-[#F5D9E5] text-[#850F37] flex items-center justify-center transition-all duration-500 group-hover:bg-[#850F37] group-hover:text-[#FFF9E8] group-hover:border-[#850F37] group-hover:rotate-[-6deg]">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white text-[#850F37] border border-[#F5D9E5]">
                        {badge}
                      </span>
                    </div>
                    <h3 className="mt-6 font-display text-lg sm:text-xl font-semibold text-[#300715] tracking-tight">{title}</h3>
                    <p className="mt-2 text-sm text-[#784453] leading-relaxed">{desc}</p>
                    <div className="mt-auto pt-6">
                      <div className="pt-5 border-t border-[#F5D9E5] space-y-2.5">{proof}</div>
                    </div>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>

        {/* ================= PRATINJAU PESAN WHATSAPP ================= */}
        <section className={`${SECTION} bg-[#FFFDF9]`}>
          <div className={CONTAINER}>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
              <div className="space-y-8">
                <SectionHeader
                  align="left"
                  className="text-center lg:text-left mx-auto lg:mx-0"
                  eyebrow="Coba Sekarang"
                  title={<>Pratinjau Pesan WhatsApp <span className="italic font-normal text-[#850F37]">Personal</span></>}
                  description="Nama tamu otomatis disematkan pada pesan pembuka dan tautan undangan."
                />

                <Reveal delay={0.15} className={`${CARD} p-5 sm:p-6 space-y-4`}>
                  <Field label="Nama Tamu Terhormat">
                    <input
                      type="text"
                      value={demoGuestName}
                      onChange={(e) => setDemoGuestName(e.target.value)}
                      placeholder="Contoh: Bpk. Prof. Hendra & Istri"
                      className="w-full px-4 py-3 rounded-2xl border border-[#F5D9E5] bg-[#FFFDF9] text-sm text-[#300715] focus:outline-none focus:border-[#850F37] focus:ring-4 focus:ring-[#850F37]/10 transition-all"
                    />
                  </Field>
                  <Field label="Nomor WhatsApp Tamu (Opsional)">
                    <input
                      type="tel"
                      value={simulatedWaNumber}
                      onChange={(e) => setSimulatedWaNumber(e.target.value)}
                      placeholder="081234567890"
                      className="w-full px-4 py-3 rounded-2xl border border-[#F5D9E5] bg-[#FFFDF9] text-sm text-[#300715] focus:outline-none focus:border-[#850F37] focus:ring-4 focus:ring-[#850F37]/10 transition-all"
                    />
                  </Field>
                  <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={handleCopyWaText}
                      className="flex-1 px-5 py-3 rounded-full bg-[#850F37] hover:bg-[#700C2E] text-[#FFF9E8] text-sm font-medium flex items-center justify-center gap-2 transition-all duration-300 hover:-translate-y-0.5 cursor-pointer min-h-[48px]"
                    >
                      {copiedWaMessage ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      <span>{copiedWaMessage ? 'Tersalin' : 'Salin Pesan'}</span>
                    </button>
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(`Kepada Yth. ${demoGuestName},\n\nTanpa mengurangi rasa hormat, kami mengundang Anda ke pernikahan Laras & Bima. Tautan resmi: ${guestLink}`)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex-1 px-5 py-3 rounded-full bg-[#1E7145] hover:bg-[#165634] text-white text-sm font-medium flex items-center justify-center gap-2 transition-all duration-300 hover:-translate-y-0.5 min-h-[48px]"
                    >
                      <Send className="w-4 h-4" />
                      <span>Kirim via WA</span>
                    </a>
                  </div>
                </Reveal>
              </div>

              {/* Gelembung chat */}
              <Reveal delay={0.25} y={40}>
                <TiltCard3D maxTiltDeg={2} className="w-full">
                  <div className="relative rounded-[2rem] bg-[#F8F5EE] border border-[#F5D9E5] p-4 sm:p-6 shadow-[0_30px_60px_-30px_rgba(133,15,55,0.35)]">
                    <div className="flex items-center gap-3 pb-4 border-b border-stone-200/80">
                      <div className="w-10 h-10 rounded-full bg-[#850F37] text-[#FFF9E8] flex items-center justify-center">
                        <Heart className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[#300715] leading-tight">Laras &amp; Bima</p>
                        <p className="text-[11px] text-[#1E7145]">online</p>
                      </div>
                    </div>

                    <motion.div
                      key={demoGuestName.length > 0 ? 'filled' : 'empty'}
                      initial={{ opacity: 0, y: 10, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ duration: 0.5, ease: SMOOTH_EASE }}
                      className="mt-4 max-w-[92%] bg-white p-4 rounded-2xl rounded-tl-md shadow-[0_1px_2px_rgba(0,0,0,0.06)] text-[13px] text-stone-800 space-y-2 leading-relaxed"
                    >
                      <p>
                        Kepada Yth. <strong className="text-[#850F37]">{demoGuestName || 'Nama Tamu'}</strong>,
                      </p>
                      <p>Tanpa mengurangi rasa hormat, kami mengundang Anda ke perayaan pernikahan kami:</p>
                      <p className="font-display text-base font-semibold text-[#850F37]">Laras &amp; Bima</p>
                      <p className="text-xs text-[#784453] flex items-center gap-1.5">
                        <CalendarHeart className="w-3.5 h-3.5" /> Sabtu, 20 Desember 2026 • Bandung
                      </p>
                      <div className="p-2.5 rounded-xl bg-[#FFF9E8] border border-[#F5D9E5] text-[11px] text-[#850F37] font-mono break-all flex items-start gap-1.5">
                        <ExternalLink className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>{guestLink}</span>
                      </div>
                      <p className="text-[10px] text-stone-400 text-right">09:41 ✓✓</p>
                    </motion.div>
                  </div>
                </TiltCard3D>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ================= KATALOG ================= */}
        <section className={`${SECTION} bg-[#FFFFFF]`}>
          <div className={CONTAINER}>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <SectionHeader
                align="left"
                className="text-center md:text-left mx-auto md:mx-0"
                eyebrow="Katalog"
                title={<>Katalog Desain <span className="italic font-normal text-[#850F37]">Pilihan</span></>}
                description="Pilihan tema berestetika editorial dari adat nusantara hingga modern klasik. Uji langsung sebelum memilih."
              />
              <Reveal delay={0.2} className="flex justify-center md:justify-end shrink-0">
                <Link
                  to="/template"
                  className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#F5D9E5] bg-[#FFFDF9] hover:bg-[#FFF5F0] text-sm font-medium text-[#850F37] transition-all duration-300 min-h-[44px]"
                >
                  <span>Lihat Semua Tema ({mockTemplates.length}+)</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </Reveal>
            </div>

            <Stagger className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5" stagger={0.12}>
              {mockTemplates.slice(0, 3).map((template) => (
                <StaggerItem key={template.id}>
                  <TemplateCard template={template} mode="landing" />
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>

        {/* ================= HARGA ================= */}
        <section id="harga" className={`${SECTION} bg-[#FFFDF9] scroll-mt-20`}>
          <div
            aria-hidden
            className="absolute inset-0 bg-[radial-gradient(ellipse_60%_45%_at_50%_55%,#F5D9E5_0%,transparent_75%)] opacity-40 pointer-events-none"
          />
          <div className={CONTAINER}>
            <SectionHeader
              eyebrow="Paket & Biaya"
              title={<>Pilihan Paket yang <span className="italic font-normal text-[#850F37]">Jelas</span> &amp; Transparan</>}
              description="Sekali bayar tanpa langganan. 0% potongan amplop digital."
            />

            <Stagger className="mt-14 grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-5 max-w-md lg:max-w-5xl mx-auto items-stretch pt-4" stagger={0.12}>
              {PRICING_PACKAGES.map((pkg, idx) => (
                <StaggerItem key={pkg.id} className="h-full">
                  <PricingCard
                    pkg={pkg}
                    index={idx}
                    isSelected={selectedPackageId === pkg.id}
                    onSelect={(id) => setSelectedPackageId((prev) => (prev === id ? null : id))}
                  />
                </StaggerItem>
              ))}
            </Stagger>

            <Reveal delay={0.1} className="mt-10">
              <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs sm:text-[13px] font-medium text-[#300715]">
                {['Sekali Bayar Selamanya', '0% Potongan Hadiah Tamu', 'Aktivasi Instan & Garansi Bantuan'].map((t) => (
                  <li key={t} className="flex items-center gap-1.5">
                    <Check className="w-4 h-4 text-[#1E7145] stroke-[2.5]" />
                    {t}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </section>

        {/* ================= FAQ ================= */}
        <section className={`${SECTION} bg-[#FFFFFF]`}>
          <div className="relative max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeader eyebrow="FAQ" title="Hal yang Sering Ditanyakan" />
            <Reveal delay={0.15} className="mt-10">
              <Accordion items={faqItems} />
            </Reveal>
          </div>
        </section>

        {/* ================= CTA PENUTUP ================= */}
        <section className="relative px-4 sm:px-6 lg:px-8 pb-16 sm:pb-20 lg:pb-24 bg-[#FFFFFF]">
          <Reveal y={40} className="relative max-w-6xl mx-auto overflow-hidden rounded-[2rem] sm:rounded-[2.5rem] bg-[#850F37] px-6 py-12 sm:px-12 sm:py-16 text-center">
            <motion.div
              aria-hidden
              className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-[radial-gradient(closest-side,#E7627D,transparent)] opacity-50"
              animate={{ x: [0, 40, 0], y: [0, 20, 0] }}
              transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
            />
            <motion.div
              aria-hidden
              className="absolute -bottom-28 -right-20 w-80 h-80 rounded-full bg-[radial-gradient(closest-side,#5E0824,transparent)] opacity-80"
              animate={{ x: [0, -30, 0], y: [0, -20, 0] }}
              transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
            />
            <div className="relative space-y-5 max-w-2xl mx-auto">
              <h2 className="font-display text-[1.65rem] sm:text-4xl font-semibold text-[#FFF9E8] tracking-tight leading-tight">
                Siap membagikan kabar <span className="italic font-normal text-[#FDBEC0]">bahagia</span> Anda?
              </h2>
              <p className="text-sm sm:text-base text-[#FDBEC0]/90">
                Pilih tema, isi data mempelai, dan undangan siap dikirim ke seluruh tamu hari ini juga.
              </p>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-2">
                <Link
                  to="/template"
                  className="group px-6 py-3 rounded-full bg-[#FFF9E8] hover:bg-white text-[#850F37] font-semibold text-sm flex items-center justify-center gap-2 transition-all duration-300 hover:-translate-y-0.5 min-h-[48px]"
                >
                  <span>Jelajahi Katalog Desain</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
                <Link
                  to="/u/laras-bima?tema=jawa-watercolor"
                  className="px-6 py-3 rounded-full border border-[#FDBEC0]/40 hover:bg-white/10 text-[#FFF9E8] font-medium text-sm flex items-center justify-center gap-2 transition-all duration-300 min-h-[48px]"
                >
                  <Eye className="w-4 h-4" />
                  <span>Lihat Contoh Undangan</span>
                </Link>
              </div>
            </div>
          </Reveal>
        </section>

        <Footer />
      </div>
    </MotionConfig>
  );
};

/* ---------- Sub-komponen kecil untuk kartu keunggulan & form ---------- */

const ProofRow: React.FC<{ label: string; value: React.ReactNode; accent?: boolean }> = ({ label, value, accent }) => (
  <div className="flex items-center justify-between gap-3 text-xs">
    <span className="text-[#784453]">{label}</span>
    <span className={`font-semibold tabular-nums text-right ${accent ? 'text-[#850F37]' : 'text-[#300715]'}`}>{value}</span>
  </div>
);

const ProofNote: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="p-2.5 rounded-2xl bg-[#FFF9E8] border border-[#F5D9E5] flex items-center gap-2 text-xs font-medium text-[#300715]">
    <CheckCircle2 className="w-4 h-4 text-[#850F37] shrink-0" />
    <span>{children}</span>
  </div>
);

const Field: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <label className="block">
    <span className="block text-xs font-medium text-[#300715] mb-1.5">{label}</span>
    {children}
  </label>
);
