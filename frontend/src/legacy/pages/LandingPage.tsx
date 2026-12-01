import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Eye, Check, Send, Copy, ExternalLink, Mail, MailOpen, CalendarHeart, Heart, ShieldCheck,
} from 'lucide-react';
import { motion, MotionConfig } from 'motion/react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { PhoneMockup } from '../components/PhoneMockup';
import { PricingCard } from '../components/PricingCard';
import { Accordion, AccordionItem } from '../components/Accordion';
import { InvitationLiveRenderer } from '../components/InvitationLiveRenderer';
import type { PricingPackage } from '../data/packages';
import { mockPlans } from '../../data/plans';
import { dataLayer } from '../../lib/dataLayer';
import { planToPricingPackage } from '../../lib/planCards';
import { useToast } from '../components/Toast';
import { mockTemplates } from '../../data/templates';
import { DesignCard } from '../../components/marketing/DesignShowcase';
import { TiltCard3D } from '../../components/three-d';
import { LottiePlayer } from '../../components/marketing/LottiePlayer';
import {
  Reveal, SectionHeader, Ornament, SMOOTH_EASE, Stagger, StaggerItem,
} from '../components/Reveal';

type PreviewTab = 'sampul' | 'mempelai';

/* Kelas bersama agar setiap section memakai ritme jarak & lebar yang sama. */
const SECTION = 'relative py-20 sm:py-24 lg:py-28 overflow-hidden';
const CONTAINER = 'relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8';
const CARD = 'rounded-3xl bg-white/80 border border-[#EBE0D3]/70 shadow-[0_20px_50px_-30px_rgba(59, 36, 24,0.25)]';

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
  { id: 'mempelai', label: 'Isi Undangan', icon: <MailOpen className="w-3.5 h-3.5" /> },
];

export const LandingPage: React.FC = () => {
  const [activePreviewTab, setActivePreviewTab] = useState<PreviewTab>('sampul');
  /** Pemicu bersama ikon keunggulan: ketiganya mulai saat baris ini terlihat, berjeda 150ms. */
  const pillarsRef = useRef<HTMLDivElement>(null);
  const [demoGuestName, setDemoGuestName] = useState('Bpk. Prof. Hendra & Istri');
  const [copiedWaMessage, setCopiedWaMessage] = useState(false);
  const [selectedPackageId, setSelectedPackageId] = useState<string | null>(null);
  // Harga & fitur paket dari server; cadangan lokal disamakan dengan data server.
  const [pricingPackages, setPricingPackages] = useState<PricingPackage[]>(() => mockPlans.map(planToPricingPackage));
  useEffect(() => {
    let alive = true;
    dataLayer
      .getPlans()
      .then((plans) => alive && plans.length > 0 && setPricingPackages(plans.map(planToPricingPackage)))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  const { showToast } = useToast();

  const guestLink = `https://sakralin.id/laras-bima?to=${encodeURIComponent(demoGuestName)}`;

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
      title: 'Apa bedanya dengan undangan online biasa?',
      content: 'Tanpa iklan, amplop digital masuk utuh, dan tiap tamu disapa dengan namanya.',
    },
    {
      id: 'faq-2',
      title: 'Bisa ganti lagu latar?',
      content: 'Bisa. Pilih dari katalog atau unggah lagu sendiri.',
    },
    {
      id: 'faq-3',
      title: 'Bagaimana link personal per tamu bekerja?',
      content: 'Masukkan daftar tamu di dasbor, lalu setiap tamu mendapat link dengan namanya sendiri.',
    },
    {
      id: 'faq-4',
      title: 'Ada potongan untuk amplop digital?',
      content: 'Tidak ada. Dana masuk langsung ke rekening atau QRIS Anda.',
    },
    {
      id: 'faq-5',
      title: 'Bagaimana jika jadwal berubah?',
      content: 'Ubah di dasbor, dan semua link yang sudah dikirim ikut terbarui.',
    },
  ];

  const pillars = [
    {
      lottie: 'icon-shield.json',
      title: 'Bebas Iklan',
      desc: 'Tanpa banner, pop-up, atau video sponsor.',
      proof: (
        <>
          <ProofRow label="Waktu buka" value="< 1 detik" />
          <ProofRow label="Iklan" value="0" accent />
        </>
      ),
    },
    {
      lottie: 'icon-envelope.json',
      title: 'Amplop Utuh',
      desc: 'Hadiah masuk langsung ke rekening atau QRIS Anda.',
      proof: (
        <>
          <ProofRow label="Biaya admin" value="Rp 0" accent />
          <ProofRow label="Kado Rp 500.000" value="Diterima utuh" />
        </>
      ),
    },
    {
      lottie: 'icon-chat.json',
      title: 'Link Personal',
      desc: 'Setiap tamu disapa dengan namanya.',
      proof: (
        <>
          <ProofRow label="Sapaan" value="Nama tamu" />
          <ProofRow
            label="Link"
            value="Satu per tamu"
            accent
          />
        </>
      ),
    },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#FFFDF9] text-[#2B1A11] flex flex-col font-sans overflow-x-clip">
        <Navbar />

        {/* ================= HERO ================= */}
        <section className="relative pt-10 pb-20 sm:pt-14 sm:pb-24 lg:pt-16 lg:pb-28 overflow-hidden">
          <div aria-hidden className="absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_60%_60%_at_50%_0%,#EBE0D3_0%,transparent_70%)] opacity-50 pointer-events-none" />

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
                  <Ornament align="left" />
                </motion.div>
                <motion.h1
                  variants={heroItem}
                  className="font-serif-elegant text-[1.5rem] leading-[1.18] sm:text-[1.75rem] lg:text-[2rem] font-medium tracking-[-0.01em] text-[#2B1A11] text-balance"
                >
                  Undangan pernikahan digital yang{' '}
                  <span className="italic text-[#D9773A]">anggun</span>{' '}
                  dan personal.
                </motion.h1>

                <motion.p
                  variants={heroItem}
                  className="text-[13px] sm:text-sm text-[#7A6455] max-w-md mx-auto lg:mx-0 leading-relaxed tracking-[0.01em]"
                >
                  Tanpa iklan, amplop utuh, dan link personal untuk setiap tamu.
                </motion.p>

                <motion.div
                  variants={heroItem}
                  className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3"
                >
                  <Link
                    to="/template"
                    className="group px-6 py-2.5 rounded-full bg-[#3B2418] hover:bg-[#2E1C12] text-[#FCF6EE] font-medium text-[13px] flex items-center justify-center gap-2 transition-colors min-h-[44px]"
                  >
                    <span>Lihat Katalog</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                  <Link
                    to="/u/laras-bima?tema=jawa-watercolor"
                    className="px-6 py-2.5 rounded-full bg-white hover:bg-[#FCEBDD] text-[#3B2418] border border-[#EBE0D3] font-medium text-[13px] flex items-center justify-center gap-2 transition-colors min-h-[44px]"
                  >
                    <Eye className="w-4 h-4" />
                    <span>Lihat Contoh</span>
                  </Link>
                </motion.div>
              </motion.div>

              {/* Kolom kanan: studio pratinjau */}
              <motion.div
                className="lg:col-span-5 flex flex-col items-center"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.25, ease: SMOOTH_EASE }}
              >
                <div className="mb-3 inline-flex items-center p-1 rounded-full bg-white border border-[#EBE0D3]">
                  {PREVIEW_TABS.map((tab) => {
                    const active = activePreviewTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActivePreviewTab(tab.id)}
                        aria-pressed={active}
                        className={`relative px-3.5 py-2.5 sm:py-1.5 rounded-full text-xs font-medium flex items-center gap-2 transition-colors duration-300 cursor-pointer ${
                          active ? 'text-[#FCF6EE]' : 'text-[#7A6455] hover:text-[#3B2418]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="heroPreviewPill"
                            className="absolute inset-0 bg-[#3B2418] rounded-full"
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
                  {/* Sulur botani Lottie yang tumbuh mengelilingi ponsel */}
                  {/* Bingkai 480×720 di sekeliling ponsel; sulur kanan menempati x 392–480, y 0–448. */}
                  <div
                    aria-hidden
                    className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[150%] sm:w-[160%] aspect-[2/3]"
                  >
                    <LottiePlayer name="hero-vine-left.json" loop delay={450} className="absolute inset-0" />
                    <LottiePlayer
                      name="hero-vine-right.json"
                      loop
                      delay={700}
                      className="absolute top-0 left-[81.6667%] w-[18.3333%] h-[62.2222%]"
                    />
                  </div>
                  <TiltCard3D maxTiltDeg={2.5} className="w-full flex justify-center">
                    <PhoneMockup urlBarText={`sakralin.id/laras-bima?to=${encodeURIComponent(demoGuestName)}`}>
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
        <section id="keunggulan" className={`${SECTION} bg-[#FBF5EF] scroll-mt-20`}>
          <div className={CONTAINER}>
            <SectionHeader
              title="Kenapa Sakralin"
            />

            <div ref={pillarsRef}>
            <Stagger className="mt-14 grid grid-cols-1 md:grid-cols-3 md:divide-x divide-[#D9773A]/20 gap-y-12" stagger={0.12}>
              {pillars.map(({ lottie, title, desc, proof }, idx) => (
                <StaggerItem key={title} className="h-full">
                  <div className="h-full px-2 md:px-10 flex flex-col items-center text-center">
                    <div className="w-12 h-12 rounded-full border border-[#D9773A]/30 flex items-center justify-center">
                      <LottiePlayer name={lottie} trigger={pillarsRef} delay={idx * 150} className="w-6 h-6" />
                    </div>
                    <h3 className="font-serif-elegant text-[1.2rem] leading-tight font-medium mt-5 text-[#2B1A11]">{title}</h3>
                    <p className="mt-2 text-[13px] text-[#7A6455] leading-relaxed max-w-[240px]">{desc}</p>
                    <div className="mt-auto pt-6 w-full max-w-[240px] space-y-2">{proof}</div>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
            </div>
          </div>
        </section>

        {/* ================= PRATINJAU PESAN WHATSAPP ================= */}
        <section id="fitur" className={`${SECTION} bg-[#FFFDF9] scroll-mt-20`}>
          <div className={CONTAINER}>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-14 items-center">
              <div className="space-y-6">
                <SectionHeader
                  align="left"
                  className="text-center lg:text-left mx-auto lg:mx-0"
                  title="Pesan WhatsApp Personal"
                  description="Nama tamu terisi otomatis."
                />

                <Reveal delay={0.15} className={`${CARD} p-5 space-y-3.5`}>
                  <Field label="Nama Tamu">
                    <input
                      type="text"
                      value={demoGuestName}
                      onChange={(e) => setDemoGuestName(e.target.value)}
                      placeholder="Contoh: Bpk. Prof. Hendra & Istri"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#EBE0D3] bg-[#FFFDF9] text-[13px] text-[#2B1A11] focus:outline-none focus:border-[#3B2418] transition-colors"
                    />
                  </Field>
                  <p className="flex items-start gap-2 text-[12px] leading-relaxed text-[#7A6455]">
                    <ShieldCheck className="w-4 h-4 mt-0.5 shrink-0 text-[#1E7145]" aria-hidden="true" />
                    <span>Tidak perlu nomor HP tamu, cukup pilih kontaknya langsung di WhatsApp Anda.</span>
                  </p>
                  <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={handleCopyWaText}
                      className="flex-1 px-4 py-2.5 rounded-full bg-[#3B2418] hover:bg-[#2E1C12] text-[#FCF6EE] text-[13px] font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer min-h-[44px]"
                    >
                      {copiedWaMessage ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      <span>{copiedWaMessage ? 'Tersalin' : 'Salin Pesan'}</span>
                    </button>
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(`Kepada Yth. ${demoGuestName},\n\nTanpa mengurangi rasa hormat, kami mengundang Anda ke pernikahan Laras & Bima. Tautan resmi: ${guestLink}`)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex-1 px-4 py-2.5 rounded-full bg-[#1E7145] hover:bg-[#165634] text-white text-[13px] font-medium flex items-center justify-center gap-2 transition-colors min-h-[44px]"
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
                  <div className="relative rounded-2xl bg-[#F8F5EE] border border-[#EBE0D3] p-4 sm:p-5">
                    <div className="flex items-center gap-3 pb-4 border-b border-stone-200/80">
                      <div className="w-9 h-9 rounded-full bg-[#3B2418] text-[#FCF6EE] flex items-center justify-center">
                        <Heart className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-[#2B1A11] leading-tight">Laras &amp; Bima</p>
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
                        Kepada Yth. <strong className="text-[#3B2418]">{demoGuestName || 'Nama Tamu'}</strong>,
                      </p>
                      <p>Tanpa mengurangi rasa hormat, kami mengundang Anda ke perayaan pernikahan kami:</p>
                      <p className="font-display text-sm font-medium text-[#3B2418]">Laras &amp; Bima</p>
                      <p className="text-xs text-[#7A6455] flex items-center gap-1.5">
                        <CalendarHeart className="w-3.5 h-3.5" /> Sabtu, 20 Desember 2026 • Bandung
                      </p>
                      <div className="p-2.5 rounded-xl bg-[#FCF6EE] border border-[#EBE0D3] text-[11px] text-[#3B2418] font-mono break-all flex items-start gap-1.5">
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
        <section id="katalog" className={`${SECTION} bg-[#FBF5EF] scroll-mt-20`}>
          <div className={CONTAINER}>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <SectionHeader
                align="left"
                className="text-center md:text-left mx-auto md:mx-0"
                title="Katalog Desain"
                description="Dari adat nusantara hingga modern."
              />
              <Reveal delay={0.2} className="flex justify-center md:justify-end shrink-0">
                <Link
                  to="/template"
                  className="tap-target group inline-flex items-center gap-1.5 text-[13px] font-medium text-[#3B2418] hover:text-[#2E1C12] transition-colors"
                >
                  <span>Lihat semua</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </Reveal>
            </div>

            <Stagger className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-7" stagger={0.1}>
              {mockTemplates.slice(0, 4).map((template) => (
                <StaggerItem key={template.id}>
                  <DesignCard template={template} />
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>

        {/* ================= HARGA ================= */}
        <section id="harga" className={`${SECTION} bg-[#FFFDF9] scroll-mt-20`}>
          <div
            aria-hidden
            className="absolute inset-0 bg-[radial-gradient(ellipse_60%_45%_at_50%_55%,#EBE0D3_0%,transparent_75%)] opacity-40 pointer-events-none"
          />
          <div className={CONTAINER}>
            <SectionHeader
              title="Harga"
              description="Sekali bayar, tanpa langganan."
            />

            <Stagger className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-5 max-w-md lg:max-w-5xl mx-auto items-stretch pt-4" stagger={0.12}>
              {pricingPackages.map((pkg, idx) => (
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

            <div className="mt-8 flex justify-center">
              <Link
                to="/harga"
                className="tap-target group inline-flex items-center gap-1.5 text-[13px] font-medium text-[#3B2418] hover:text-[#2E1C12] transition-colors"
              >
                <span>Bandingkan paket lengkap</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </section>

        {/* ================= FAQ ================= */}
        <section id="faq" className={`${SECTION} bg-[#FBF5EF] scroll-mt-20`}>
          <div className="relative max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeader title="Pertanyaan Umum" />
            <Reveal delay={0.1} className="mt-8">
              <Accordion items={faqItems} />
            </Reveal>
          </div>
        </section>

        {/* ================= CTA PENUTUP ================= */}
        <section className="relative px-4 sm:px-6 lg:px-8 py-20 sm:py-24 bg-[#FFFDF9]">
          <Reveal className="relative max-w-6xl mx-auto overflow-hidden rounded-[2rem] bg-[#3B2418] px-6 py-14 sm:px-12 sm:py-16 text-center">
            <div className="relative space-y-5 max-w-xl mx-auto">
              <LottiePlayer name="cta-rings.json" loop delay={200} className="mx-auto w-[200px] h-[100px]" />
              <h2 className="type-elegant text-[#FCF6EE]">
                Siap berbagi kabar bahagia?
              </h2>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-2">
                <Link
                  to="/template"
                  className="group px-6 py-2.5 rounded-full bg-[#FCF6EE] hover:bg-white text-[#3B2418] font-medium text-[13px] flex items-center justify-center gap-2 transition-colors min-h-[44px]"
                >
                  <span>Lihat Katalog</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
                <Link
                  to="/u/laras-bima?tema=jawa-watercolor"
                  className="px-6 py-2.5 rounded-full border border-[#F7C9A3]/40 hover:bg-white/10 text-[#FCF6EE] font-medium text-[13px] flex items-center justify-center gap-2 transition-colors min-h-[44px]"
                >
                  <Eye className="w-4 h-4" />
                  <span>Lihat Contoh</span>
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
  <div className="flex items-baseline justify-between gap-3 text-xs">
    <span className="text-[#7A6455]">{label}</span>
    <span className={`font-medium tabular-nums text-right whitespace-nowrap ${accent ? 'text-[#3B2418]' : 'text-[#2B1A11]'}`}>{value}</span>
  </div>
);


const Field: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <label className="block">
    <span className="block text-[11.5px] font-medium text-[#2B1A11] mb-1">{label}</span>
    {children}
  </label>
);
