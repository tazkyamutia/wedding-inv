import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, Sparkles, CheckCircle2, Gift, ShieldCheck, MessageSquareHeart,
  Eye, Check, Send, Copy, ExternalLink, Mail, CalendarHeart, Heart,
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
  Reveal, SectionHeader, SMOOTH_EASE, Stagger, StaggerItem,
} from '../components/Reveal';

type PreviewTab = 'sampul' | 'mempelai';

/* Kelas bersama agar setiap section memakai ritme jarak & lebar yang sama. */
const SECTION = 'relative py-14 sm:py-16 lg:py-20 overflow-hidden border-b border-[#F5D9E5]/60';
const CONTAINER = 'relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8';
const CARD = 'rounded-2xl bg-[#FFFFFF] border border-[#F5D9E5]';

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
          <div className="p-2.5 rounded-xl bg-[#FFF9E8] border border-[#F5D9E5] text-xs text-[#300715] leading-snug">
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
        <section className="relative pt-8 pb-14 sm:pt-12 sm:pb-16 lg:pt-14 lg:pb-20 overflow-hidden border-b border-[#F5D9E5]/60">
          <div aria-hidden className="absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_60%_60%_at_50%_0%,#F5D9E5_0%,transparent_70%)] opacity-50 pointer-events-none" />

          <div className={CONTAINER}>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
              {/* Kolom kiri: headline */}
              <motion.div
                className="lg:col-span-7 space-y-5 text-center lg:text-left"
                variants={heroContainer}
                initial="hidden"
                animate="show"
              >
                <motion.h1
                  variants={heroItem}
                  className="font-display text-[1.6rem] leading-[1.2] sm:text-[2rem] lg:text-[2.4rem] font-semibold tracking-[-0.015em] text-[#300715] text-balance"
                >
                  Undangan pernikahan digital berestetika editorial yang{' '}
                  <span className="italic font-normal text-[#850F37]">anggun</span>{' '}
                  dan personal.
                </motion.h1>

                <motion.p
                  variants={heroItem}
                  className="text-[13px] sm:text-sm text-[#784453] max-w-lg mx-auto lg:mx-0 leading-relaxed"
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
                    className="group px-5 py-2.5 rounded-xl bg-[#850F37] hover:bg-[#700C2E] text-[#FFF9E8] font-medium text-[13px] flex items-center justify-center gap-2 transition-colors min-h-[44px]"
                  >
                    <span>Jelajahi Katalog Desain</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                  <Link
                    to="/u/laras-bima?tema=jawa-watercolor"
                    className="px-5 py-2.5 rounded-xl bg-white hover:bg-[#FFF5F0] text-[#850F37] border border-[#F5D9E5] font-medium text-[13px] flex items-center justify-center gap-2 transition-colors min-h-[44px]"
                  >
                    <Eye className="w-4 h-4" />
                    <span>Lihat Contoh Undangan</span>
                  </Link>
                </motion.div>

                <motion.ul
                  variants={heroItem}
                  className="flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 pt-1 text-xs text-[#300715]"
                >
                  {['100% Bebas Iklan', '0% Potongan Hadiah', 'Sampul Interaktif 3D & 2D'].map((t) => (
                    <li key={t} className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#850F37]" />
                      {t}
                    </li>
                  ))}
                </motion.ul>
              </motion.div>

              {/* Kolom kanan: studio pratinjau */}
              <motion.div
                className="lg:col-span-5 flex flex-col items-center"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.25, ease: SMOOTH_EASE }}
              >
                <div className="mb-3 inline-flex items-center p-1 rounded-full bg-white border border-[#F5D9E5]">
                  {PREVIEW_TABS.map((tab) => {
                    const active = activePreviewTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActivePreviewTab(tab.id)}
                        aria-pressed={active}
                        className={`relative px-3.5 py-1.5 rounded-full text-xs font-medium flex items-center gap-2 transition-colors duration-300 cursor-pointer ${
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

          </div>
        </section>

        {/* ================= KEUNGGULAN (BENTO) ================= */}
        <section className={`${SECTION} bg-[#FFFFFF]`}>
          <div className={CONTAINER}>
            <SectionHeader
              title="Kenyamanan Tamu & Kualitas Atelier"
              description="Standar privasi, transparansi finansial, dan estetika tanpa kompromi untuk menjaga kekhidmatan hari bahagia Anda."
            />

            <Stagger className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-4" stagger={0.12}>
              {pillars.map(({ icon: Icon, badge, title, desc, proof }) => (
                <StaggerItem key={title} className="h-full">
                  <div className="h-full rounded-2xl bg-[#FFFDF9] border border-[#F5D9E5] p-5 sm:p-6 flex flex-col transition-colors duration-300 hover:border-[#850F37]/30">
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-xl bg-[#FFF9E8] border border-[#F5D9E5] text-[#850F37] flex items-center justify-center">
                        <Icon className="w-[18px] h-[18px]" />
                      </div>
                      <span className="text-[10.5px] font-medium px-2 py-0.5 rounded-full bg-white text-[#850F37] border border-[#F5D9E5]">
                        {badge}
                      </span>
                    </div>
                    <h3 className="mt-5 font-display text-base sm:text-[17px] font-semibold text-[#300715]">{title}</h3>
                    <p className="mt-1.5 text-[13px] text-[#784453] leading-relaxed">{desc}</p>
                    <div className="mt-auto pt-5">
                      <div className="pt-4 border-t border-[#F5D9E5] space-y-2">{proof}</div>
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
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-14 items-center">
              <div className="space-y-6">
                <SectionHeader
                  align="left"
                  className="text-center lg:text-left mx-auto lg:mx-0"
                  title="Pratinjau Pesan WhatsApp Personal"
                  description="Nama tamu otomatis disematkan pada pesan pembuka dan tautan undangan."
                />

                <Reveal delay={0.15} className={`${CARD} p-5 space-y-3.5`}>
                  <Field label="Nama Tamu Terhormat">
                    <input
                      type="text"
                      value={demoGuestName}
                      onChange={(e) => setDemoGuestName(e.target.value)}
                      placeholder="Contoh: Bpk. Prof. Hendra & Istri"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#F5D9E5] bg-[#FFFDF9] text-[13px] text-[#300715] focus:outline-none focus:border-[#850F37] transition-colors"
                    />
                  </Field>
                  <Field label="Nomor WhatsApp Tamu (Opsional)">
                    <input
                      type="tel"
                      value={simulatedWaNumber}
                      onChange={(e) => setSimulatedWaNumber(e.target.value)}
                      placeholder="081234567890"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#F5D9E5] bg-[#FFFDF9] text-[13px] text-[#300715] focus:outline-none focus:border-[#850F37] transition-colors"
                    />
                  </Field>
                  <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={handleCopyWaText}
                      className="flex-1 px-4 py-2.5 rounded-xl bg-[#850F37] hover:bg-[#700C2E] text-[#FFF9E8] text-[13px] font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer min-h-[44px]"
                    >
                      {copiedWaMessage ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      <span>{copiedWaMessage ? 'Tersalin' : 'Salin Pesan'}</span>
                    </button>
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(`Kepada Yth. ${demoGuestName},\n\nTanpa mengurangi rasa hormat, kami mengundang Anda ke pernikahan Laras & Bima. Tautan resmi: ${guestLink}`)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex-1 px-4 py-2.5 rounded-xl bg-[#1E7145] hover:bg-[#165634] text-white text-[13px] font-medium flex items-center justify-center gap-2 transition-colors min-h-[44px]"
                    >
                      <Send className="w-4 h-4" />
                      <span>Kirim via WA</span>
                    </a>
                  </div>
                </Reveal>
              </div>

              {/* Gelembung chat */}
              <Reveal delay={0.15}>
                <TiltCard3D maxTiltDeg={1.5} className="w-full">
                  <div className="relative rounded-2xl bg-[#F8F5EE] border border-[#F5D9E5] p-4 sm:p-5">
                    <div className="flex items-center gap-3 pb-4 border-b border-stone-200/80">
                      <div className="w-9 h-9 rounded-full bg-[#850F37] text-[#FFF9E8] flex items-center justify-center">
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
                      className="mt-4 max-w-[92%] bg-white p-4 rounded-xl rounded-tl-sm shadow-[0_1px_1px_rgba(0,0,0,0.05)] text-[12.5px] text-stone-800 space-y-1.5 leading-relaxed"
                    >
                      <p>
                        Kepada Yth. <strong className="text-[#850F37]">{demoGuestName || 'Nama Tamu'}</strong>,
                      </p>
                      <p>Tanpa mengurangi rasa hormat, kami mengundang Anda ke perayaan pernikahan kami:</p>
                      <p className="font-display text-sm font-semibold text-[#850F37]">Laras &amp; Bima</p>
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
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <SectionHeader
                align="left"
                className="text-center md:text-left mx-auto md:mx-0"
                title="Katalog Desain Pilihan"
                description="Pilihan tema berestetika editorial dari adat nusantara hingga modern klasik. Uji langsung sebelum memilih."
              />
              <Reveal delay={0.2} className="flex justify-center md:justify-end shrink-0">
                <Link
                  to="/template"
                  className="group inline-flex items-center gap-1.5 text-[13px] font-medium text-[#850F37] hover:text-[#700C2E] transition-colors"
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
              title="Pilihan Paket yang Jelas & Transparan"
              description="Sekali bayar tanpa langganan. 0% potongan amplop digital."
            />

            <Stagger className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-5 max-w-md lg:max-w-5xl mx-auto items-stretch pt-4" stagger={0.12}>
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
              <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-[#300715]">
                {['Sekali Bayar Selamanya', '0% Potongan Hadiah Tamu', 'Aktivasi Instan & Garansi Bantuan'].map((t) => (
                  <li key={t} className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-[#1E7145] stroke-[2.5]" />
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
            <SectionHeader title="Hal yang Sering Ditanyakan" />
            <Reveal delay={0.1} className="mt-8">
              <Accordion items={faqItems} />
            </Reveal>
          </div>
        </section>

        {/* ================= CTA PENUTUP ================= */}
        <section className="relative px-4 sm:px-6 lg:px-8 py-14 sm:py-16 bg-[#FFFDF9]">
          <Reveal className="relative max-w-6xl mx-auto overflow-hidden rounded-2xl bg-[#850F37] px-6 py-10 sm:px-12 sm:py-12 text-center">
            <div className="relative space-y-4 max-w-xl mx-auto">
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#FFF9E8] leading-snug">
                Siap membagikan kabar bahagia Anda?
              </h2>
              <p className="text-[13px] sm:text-sm text-[#FDBEC0]">
                Pilih tema, isi data mempelai, dan undangan siap dikirim ke seluruh tamu hari ini juga.
              </p>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-2">
                <Link
                  to="/template"
                  className="group px-5 py-2.5 rounded-xl bg-[#FFF9E8] hover:bg-white text-[#850F37] font-medium text-[13px] flex items-center justify-center gap-2 transition-colors min-h-[44px]"
                >
                  <span>Jelajahi Katalog Desain</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
                <Link
                  to="/u/laras-bima?tema=jawa-watercolor"
                  className="px-5 py-2.5 rounded-xl border border-[#FDBEC0]/40 hover:bg-white/10 text-[#FFF9E8] font-medium text-[13px] flex items-center justify-center gap-2 transition-colors min-h-[44px]"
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
  <div className="flex items-center justify-between gap-3 text-[11.5px]">
    <span className="text-[#784453]">{label}</span>
    <span className={`font-semibold tabular-nums text-right ${accent ? 'text-[#850F37]' : 'text-[#300715]'}`}>{value}</span>
  </div>
);

const ProofNote: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="p-2 rounded-xl bg-[#FFF9E8] border border-[#F5D9E5] flex items-center gap-2 text-[11.5px] text-[#300715]">
    <CheckCircle2 className="w-3.5 h-3.5 text-[#850F37] shrink-0" />
    <span>{children}</span>
  </div>
);

const Field: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <label className="block">
    <span className="block text-[11.5px] font-medium text-[#300715] mb-1">{label}</span>
    {children}
  </label>
);
