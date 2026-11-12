import React, { useState, useEffect } from 'react';
import { 
  Heart, Calendar, Clock, MapPin, Copy, Check, Sparkles, 
  Send, Disc3, VolumeX, Share2, Compass, ShieldCheck,
  ExternalLink, QrCode, X, Gift, CheckCircle2, ChevronRight,
  ChevronLeft, Maximize2
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useToast } from './Toast';
import { AmoresaLockup } from './AmoresaLockup';

export interface InvitationData {
  themeStyle: 'editorial' | 'botanical' | 'nusantara' | 'luxury';
  brideNickname: string;
  brideFullName: string;
  brideParents: string;
  bridePhoto: string;
  groomNickname: string;
  groomFullName: string;
  groomParents: string;
  groomPhoto: string;
  coverImage: string;
  heroImage: string;
  akadDate: string;
  akadTime: string;
  akadVenue: string;
  akadAddress: string;
  resepsiDate: string;
  resepsiTime: string;
  resepsiVenue: string;
  resepsiAddress: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  guestName: string;
  themeColor: string;
  fontFamily: string;
  musicTitle: string;
}

export const DEFAULT_INVITATION_DATA: InvitationData = {
  themeStyle: 'editorial',
  brideNickname: 'Laras',
  brideFullName: 'Laras Wulandari, S.Pd.',
  brideParents: 'Putri tercinta Bpk. Hartono & Ibu Sri Rahayu',
  // Foto detail busana pengantin (tanpa wajah) bernuansa editorial, senada palet wine & peach
  bridePhoto: 'https://images.unsplash.com/photo-1525258946800-98cfd641d0de?auto=format&fit=crop&w=600&h=750&q=80',
  groomNickname: 'Bima',
  groomFullName: 'Bima Pratama, S.T.',
  groomParents: 'Putra tercinta Bpk. Dedi Suryadi & Ibu Ratna Dewi',
  groomPhoto: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=600&h=750&q=80',
  coverImage: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80',
  heroImage: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=900&q=80',
  akadDate: 'Sabtu, 20 Desember 2026',
  akadTime: '08.00 - 10.00 WIB',
  akadVenue: 'Masjid Agung Bandung',
  akadAddress: 'Jl. Dalem Kaum No.14, Balonggede, Kota Bandung',
  resepsiDate: 'Sabtu, 20 Desember 2026',
  resepsiTime: '11.00 - 14.00 WIB',
  resepsiVenue: 'Gedung Sasana Budaya Ganesha (Sabuga)',
  resepsiAddress: 'Jl. Tamansari No.73, Lb. Siliwangi, Kota Bandung',
  bankName: 'BCA',
  accountNumber: '1234567890',
  accountHolder: 'Laras Wulandari',
  guestName: 'Tamu Undangan',
  themeColor: '#3B2418',
  fontFamily: 'Amoresa & The Seasons',
  musicTitle: 'Canon in D - Romantic Acoustic Atelier',
};

/** Potret mempelai berbingkai lengkung (arch) dengan garis emas tipis, gaya atelier. */
const CouplePortrait: React.FC<{ src: string; alt: string; label: string }> = ({ src, alt, label }) => (
  <figure className="space-y-3">
    <div className="relative mx-auto w-[86%] aspect-[4/5] rounded-t-[999px] rounded-b-2xl overflow-hidden bg-[#F6EEE9] shadow-[0_14px_30px_-18px_rgba(43, 26, 17,0.55)]">
      <img src={src} alt={alt} loading="lazy" className="w-full h-full object-cover" />
      {/* rona hangat agar foto stok senada dengan palet wine */}
      <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#2B1A11]/25 via-transparent to-transparent" aria-hidden="true" />
      <span
        className="pointer-events-none absolute inset-2 rounded-t-[999px] rounded-b-xl border border-[#F7C9A3]/80"
        aria-hidden="true"
      />
    </div>
    <figcaption className="flex items-center justify-center gap-2 whitespace-nowrap text-[9.5px] uppercase tracking-[0.22em] text-[#C4652A]">
      <span className="h-px w-4 shrink-0 bg-[#D9773A]" aria-hidden="true" />
      {label}
      <span className="h-px w-4 shrink-0 bg-[#D9773A]" aria-hidden="true" />
    </figcaption>
  </figure>
);

export interface InvitationLiveRendererProps {
  data?: Partial<InvitationData>;
  startOpened?: boolean;
  isOpened?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export const InvitationLiveRenderer: React.FC<InvitationLiveRendererProps> = ({
  data = {},
  startOpened = false,
  isOpened,
  onOpenChange,
}) => {
  const merged: InvitationData = { ...DEFAULT_INVITATION_DATA, ...data };
  const [internalOpen, setInternalOpen] = useState(isOpened !== undefined ? isOpened : startOpened);

  useEffect(() => {
    if (isOpened !== undefined) {
      setInternalOpen(isOpened);
    }
  }, [isOpened]);

  const isOpen = isOpened !== undefined ? isOpened : internalOpen;
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const [copiedAccount, setCopiedAccount] = useState(false);
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [showQrisModal, setShowQrisModal] = useState(false);
  const [selectedGalleryImg, setSelectedGalleryImg] = useState<string | null>(null);

  // RSVP Form State
  const [rsvpStatus, setRsvpStatus] = useState<'Hadir' | 'Tidak Hadir' | 'Ragu'>('Hadir');
  const [guestCount, setGuestCount] = useState('2');
  const [rsvpName, setRsvpName] = useState(merged.guestName);
  const [rsvpNote, setRsvpNote] = useState('');
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);

  // Guestbook wishes state
  const [wishes, setWishes] = useState([
    {
      id: '1',
      name: 'Aditya & Anisa',
      time: '15 menit lalu',
      message: 'Barakallahu lakuma wa baraka alaikuma! Selamat menempuh babak baru Laras & Bima. Semoga selalu sakinah, mawaddah, warahmah.',
      likes: 8,
    },
    {
      id: '2',
      name: 'Keluarga Bpk. Wijaya',
      time: '1 jam lalu',
      message: 'Selamat berbahagia untuk kedua mempelai dan keluarga besar. Insya Allah kami sekeluarga akan hadir memberi doa restu.',
      likes: 5,
    },
    {
      id: '3',
      name: 'Risa Amelia (Sahabat Kampus)',
      time: '3 jam lalu',
      message: 'MasyaAllah cantiknya Laras! Lancar-lancar sampai hari H yaa. See you on the big day, so happy for you both!',
      likes: 12,
    },
  ]);
  const [newWishText, setNewWishText] = useState('');
  const [newWishSender, setNewWishSender] = useState('');

  const { showToast } = useToast();

  const handleOpenInvitation = () => {
    setInternalOpen(true);
    onOpenChange?.(true);
    setIsPlayingMusic(true);
    try {
      confetti({
        particleCount: 65,
        spread: 70,
        origin: { y: 0.7 },
        colors: ['#3B2418', '#D9773A', '#F7C9A3', '#EBE0D3', '#FCF6EE'],
      });
    } catch {
      // ignore
    }
  };

  const handleCloseInvitation = () => {
    setInternalOpen(false);
    onOpenChange?.(false);
  };

  const handleCopyAccount = () => {
    navigator.clipboard?.writeText(merged.accountNumber);
    setCopiedAccount(true);
    showToast(`Nomor rekening ${merged.bankName} (${merged.accountNumber}) berhasil disalin!`, 'success');
    setTimeout(() => setCopiedAccount(false), 2500);
  };

  const handleCopyAddress = () => {
    const giftAddress = 'Jl. Anggrek No. 42, Cihapit, Bandung, Jawa Barat (Penerima: Laras & Bima - 081234567890)';
    navigator.clipboard?.writeText(giftAddress);
    setCopiedAddress(true);
    showToast('Alamat kirim kado berhasil disalin ke clipboard!', 'success');
    setTimeout(() => setCopiedAddress(false), 2500);
  };

  const handleRsvpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rsvpName.trim()) return;
    setRsvpSubmitted(true);
    showToast(`Terima kasih ${rsvpName}, konfirmasi kehadiran berhasil dicatat!`, 'success');
    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.8 },
        colors: ['#3B2418', '#D9773A', '#F7C9A3'],
      });
    } catch {
      // ignore
    }
  };

  const handleSendWish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWishText.trim()) return;
    const sender = newWishSender.trim() || rsvpName || 'Sahabat Mempelai';
    const newEntry = {
      id: Date.now().toString(),
      name: sender,
      time: 'Baru saja',
      message: newWishText.trim(),
      likes: 1,
    };
    setWishes(prev => [newEntry, ...prev]);
    setNewWishText('');
    showToast('Doa & ucapan Anda berhasil terkirim!', 'success');
  };

  const galleryImages = [
    'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=800&q=80',
  ];

  return (
    <div className="w-full h-full min-h-full select-none text-left relative overflow-x-hidden bg-[#FFFDF9] text-[#2B1A11] font-sans flex flex-col">
      {/* ========================================================
          1. COVER SCREEN: HAUTE COUTURE EDITORIAL POSTER
          (Palette: Deep Cocoa #3B2418, Apricot #D9773A, Ivory #FCF6EE)
         ======================================================== */}
      {!isOpen && (
        <div className="relative h-full flex-1 flex flex-col justify-between p-4 sm:p-5 bg-[#1A0F09] text-[#FFFFFF] overflow-hidden">
          {/* Background Photography with Deep Cocoa gradient vignette */}
          <div 
            className="absolute inset-0 bg-cover bg-center transition-transform duration-1000 scale-105"
            style={{ backgroundImage: `url(${merged.coverImage})` }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1A0F09] via-[#3B2418]/80 to-[#1A0F09]/65" />

          {/* Floating Subtle Ambient Ivory Particles */}
          <div className="absolute inset-0 bg-[radial-gradient(#F7C9A3_1px,transparent_1px)] [background-size:24px_24px] opacity-25 pointer-events-none" />

          {/* Top Header Badge */}
          <div className="relative z-10 flex items-center justify-between border-b border-[#EBE0D3]/25 pb-2">
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#D9773A]" />
              <span className="text-[9.5px] tracking-[0.2em] font-mono uppercase text-[#F7C9A3]">
                UNDANGAN PERNIKAHAN
              </span>
            </div>
            <span className="text-[9.5px] font-mono tracking-wider text-[#FCF6EE]/90">
              20 • 12 • 2026
            </span>
          </div>

          {/* Center Typography: Wedding Title */}
          <div className="relative z-10 my-auto text-center py-2 space-y-1">
            <p className="font-['Playfair_Display'] text-[9.5px] uppercase tracking-[0.25em] text-[#F7C9A3] font-medium">
              The Wedding of
            </p>
            <div className="space-y-0.5">
              <h2 className="font-['Playfair_Display'] text-xl sm:text-2xl font-medium text-[#FCF6EE] tracking-tight">
                {merged.brideNickname}
              </h2>
              <span className="font-serif italic text-base text-[#D9773A] block leading-none">
                &amp;
              </span>
              <h2 className="font-['Playfair_Display'] text-xl sm:text-2xl font-medium text-[#FCF6EE] tracking-tight">
                {merged.groomNickname}
              </h2>
            </div>

            <p className="text-[9px] font-mono tracking-wider text-[#FCF6EE]/80 uppercase pt-0.5">
              BANDUNG • 20 DESEMBER 2026
            </p>
          </div>

          {/* Guest Invitation Pass */}
          <div className="relative z-10 space-y-2">
            <div className="backdrop-blur-md bg-[#1A0F09]/90 border border-[#F7C9A3]/35 rounded-xl p-2.5 shadow-md text-center space-y-0.5">
              <div className="flex items-center justify-center gap-1 text-[9px] tracking-widest uppercase font-mono text-[#F7C9A3]">
                <span>KEPADA YTH.</span>
              </div>
              <p className="font-['Playfair_Display'] text-base font-medium text-white tracking-wide truncate px-1">
                {merged.guestName}
              </p>
              <p className="text-[9px] text-[#EBE0D3]/90 italic leading-snug">
                Tanpa mengurangi rasa hormat, kami mengundang Anda untuk hadir berbagi kebahagiaan.
              </p>
            </div>

            {/* Buka Undangan Button */}
            <button
              type="button"
              onClick={handleOpenInvitation}
              className="w-full py-2.5 px-4 rounded-xl bg-[#3B2418] hover:bg-[#2E1C12] text-[#FFFFFF] font-medium text-xs shadow-md shadow-[#3B2418]/40 border border-[#F7C9A3]/60 flex items-center justify-center gap-1.5 transition-all hover:scale-[1.01] active:scale-[0.99] cursor-pointer group"
            >
              <span className="tracking-wider uppercase font-medium text-[11px] text-[#FCF6EE]">
                Buka Undangan
              </span>
              <ChevronRight className="w-3.5 h-3.5 text-[#F7C9A3] group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>
      )}

      {/* ========================================================
          2. INSIDE THE INVITATION (AFTER UNLOCKING)
         ======================================================== */}
      {isOpen && (
        <div className="animate-in fade-in duration-700 flex-1 flex flex-col">
          {/* Floating Music Control */}
          <div className="fixed bottom-6 right-6 z-50">
            <button
              type="button"
              onClick={() => setIsPlayingMusic(!isPlayingMusic)}
              className="p-3.5 rounded-full bg-[#3B2418] text-[#FCF6EE] border-2 border-[#F7C9A3] shadow-2xl shadow-[#3B2418]/50 flex items-center gap-2 cursor-pointer transition-transform hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#F7C9A3]"
              title={isPlayingMusic ? 'Hentikan Musik' : 'Putar Musik'}
            >
              <Disc3 className={`w-5 h-5 ${isPlayingMusic ? 'animate-spin-slow' : ''}`} />
              <div className="flex items-end gap-0.5 h-3">
                <span className={`w-1 bg-[#F7C9A3] rounded-full ${isPlayingMusic ? 'h-3 animate-pulse' : 'h-1'}`} />
                <span className={`w-1 bg-[#FCF6EE] rounded-full ${isPlayingMusic ? 'h-2 animate-pulse' : 'h-1'}`} />
                <span className={`w-1 bg-[#D9773A] rounded-full ${isPlayingMusic ? 'h-3.5 animate-pulse' : 'h-1'}`} />
              </div>
            </button>
          </div>

          {/* HERO BANNER SECTION */}
          <div className="relative h-[340px] sm:h-[370px] bg-[#1A0F09] text-white flex flex-col justify-end p-5 overflow-hidden shrink-0">
            {/* Quick Return to Cover Button inside phone */}
            <div className="absolute top-4 left-4 z-40">
              <button
                type="button"
                onClick={handleCloseInvitation}
                className="py-1 px-2.5 rounded-full bg-[#1A0F09]/85 hover:bg-[#3B2418] text-[#FCF6EE] text-[10.5px] font-medium backdrop-blur-md border border-[#F7C9A3]/40 flex items-center gap-1 transition-all shadow-md cursor-pointer hover:scale-105 active:scale-95"
                title="Kembali ke Sampul"
              >
                <ChevronLeft className="w-3 h-3 text-[#F7C9A3]" />
                <span>Lihat Sampul</span>
              </button>
            </div>

            <div 
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${merged.heroImage})` }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1A0F09] via-[#3B2418]/70 to-transparent" />

            <div className="relative z-10 space-y-1">
              <AmoresaLockup
                scriptText={`${merged.brideNickname} & ${merged.groomNickname}`}
                serifText="WALIMATUL 'URS"
                size="lg"
                textColor="text-[#F7C9A3]"
                serifColor="text-[#FCF6EE]"
                align="left"
              />
              <p className="text-xs text-[#FCF6EE]/90 font-mono tracking-wider pt-1">
                {merged.akadDate} • KOTA BANDUNG
              </p>
            </div>
          </div>

          {/* SALAM & AYAT SUCI */}
          <div className="p-6 sm:p-8 text-center space-y-4 border-b border-[#EBE0D3] bg-[#FFFFFF]">
            <div className="w-10 h-10 rounded-full bg-[#FCF6EE] border border-[#F7C9A3] mx-auto flex items-center justify-center text-[#3B2418]">
              <Heart className="w-4 h-4 fill-[#D9773A] text-[#3B2418]" />
            </div>

            <p className="font-['Playfair_Display'] text-base italic text-[#3B2418]">
              Assalamu’alaikum Warahmatullahi Wabarakatuh
            </p>

            <div className="relative max-w-md mx-auto p-5 rounded-2xl bg-[#FCF6EE] border border-[#EBE0D3] space-y-2">
              <p className="text-xs text-[#7A6455] leading-relaxed italic">
                "Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang."
              </p>
              <span className="text-[10px] font-mono tracking-widest text-[#3B2418] font-medium uppercase block">
                — QS. AR-RUM: 21
              </span>
            </div>
          </div>

          {/* MEMPELAI (THE COUPLE) - HAUTE COUTURE STAGGERED LAYOUT */}
          <div className="p-6 sm:p-8 space-y-8 bg-[#FFFDF9] border-b border-[#EBE0D3]">
            <div className="text-center space-y-1">
              <span className="text-[10px] font-mono tracking-widest uppercase text-[#3B2418] font-medium">
                PASANGAN MEMPELAI
              </span>
              <h3 className="font-['Playfair_Display'] text-2xl font-medium text-[#2B1A11]">
                Dua Jiwa, Satu Ikatan
              </h3>
            </div>

            {/* Bride Card (Offset Left) */}
            <div className="bg-[#FFFFFF] rounded-3xl p-5 border border-[#EBE0D3] shadow-sm space-y-4">
              <CouplePortrait src={merged.bridePhoto} alt={merged.brideFullName} label="Mempelai Wanita" />
              <div className="text-center space-y-1">
                <h4 className="font-['Playfair_Display'] text-xl font-medium text-[#3B2418]">
                  {merged.brideFullName}
                </h4>
                <p className="text-xs text-[#7A6455]">
                  {merged.brideParents}
                </p>
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-[11px] text-[#3B2418] font-medium hover:underline pt-1"
                >
                  <span>@laras.wulandari</span>
                </a>
              </div>
            </div>

            {/* Atelier Amour Knot Divider */}
            <div className="flex items-center justify-center gap-3">
              <div className="h-px w-16 bg-[#EBE0D3]" />
              <div className="w-9 h-9 rounded-full bg-[#3B2418] text-[#FCF6EE] flex items-center justify-center font-serif italic text-sm shadow-md border-2 border-[#F7C9A3]">
                &amp;
              </div>
              <div className="h-px w-16 bg-[#EBE0D3]" />
            </div>

            {/* Groom Card (Offset Right) */}
            <div className="bg-[#FFFFFF] rounded-3xl p-5 border border-[#EBE0D3] shadow-sm space-y-4">
              <CouplePortrait src={merged.groomPhoto} alt={merged.groomFullName} label="Mempelai Pria" />
              <div className="text-center space-y-1">
                <h4 className="font-['Playfair_Display'] text-xl font-medium text-[#3B2418]">
                  {merged.groomFullName}
                </h4>
                <p className="text-xs text-[#7A6455]">
                  {merged.groomParents}
                </p>
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-[11px] text-[#3B2418] font-medium hover:underline pt-1"
                >
                  <span>@bima.pratama</span>
                </a>
              </div>
            </div>
          </div>

          {/* COUNTDOWN & SAVE THE DATE */}
          <div className="p-6 sm:p-8 bg-[#FFFFFF] border-b border-[#EBE0D3] text-center space-y-5">
            <span className="text-[10px] font-mono tracking-widest uppercase text-[#3B2418] font-medium">
              COUNTDOWN TO THE BIG DAY
            </span>
            <h3 className="font-['Playfair_Display'] text-2xl font-medium text-[#2B1A11]">
              Menghitung Detik Bahagia
            </h3>

            {/* 4 Architectural Countdown Tiles in Wine & Ivory */}
            <div className="grid grid-cols-4 gap-2.5 max-w-xs mx-auto">
              {[
                { label: 'HARI', val: '58' },
                { label: 'JAM', val: '14' },
                { label: 'MENIT', val: '28' },
                { label: 'DETIK', val: '45' },
              ].map(item => (
                <div 
                  key={item.label}
                  className="p-3 rounded-2xl bg-[#FCF6EE] border border-[#EBE0D3] flex flex-col items-center justify-center shadow-2xs"
                >
                  <span className="font-['Playfair_Display'] text-2xl font-medium text-[#3B2418]">
                    {item.val}
                  </span>
                  <span className="text-[9px] font-mono text-[#7A6455] tracking-wider mt-0.5">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-2">
              <a
                href={`https://calendar.google.com/calendar/render?action=TEMPLATE&text=Pernikahan+${encodeURIComponent(merged.brideNickname)}+%26+${encodeURIComponent(merged.groomNickname)}&dates=20261220T010000Z/20261220T070000Z&details=Undangan+Pernikahan+Laras+%26+Bima&location=${encodeURIComponent(merged.resepsiVenue)}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#3B2418] text-[#FCF6EE] text-xs font-medium shadow-md shadow-[#3B2418]/20 hover:bg-[#2E1C12] transition-colors"
              >
                <Calendar className="w-3.5 h-3.5 text-[#F7C9A3]" />
                <span>Simpan Tanggal ke Google Calendar</span>
              </a>
            </div>
          </div>

          {/* RUNDOWN ACARA: VIP WEDDING PASS TICKETS */}
          <div className="p-6 sm:p-8 bg-[#FFFDF9] border-b border-[#EBE0D3] space-y-6">
            <div className="text-center space-y-1">
              <span className="text-[10px] font-mono tracking-widest uppercase text-[#3B2418] font-medium">
                JADWAL &amp; TEMPAT
              </span>
              <h3 className="font-['Playfair_Display'] text-2xl font-medium text-[#2B1A11]">
                Agenda Akad &amp; Resepsi
              </h3>
            </div>

            {/* Ticket 1: Akad Nikah */}
            <div className="relative bg-[#FFFFFF] rounded-3xl border border-[#EBE0D3] shadow-sm overflow-hidden">
              <div className="bg-[#3B2418] text-[#FFFFFF] px-5 py-3 flex items-center justify-between">
                <span className="text-xs font-mono font-medium tracking-widest uppercase text-[#FCF6EE]">
                  TIKET 01 • AKAD NIKAH
                </span>
                <span className="w-2 h-2 rounded-full bg-[#D9773A]" />
              </div>
              <div className="p-5 space-y-3">
                <div className="flex items-center gap-2 text-xs font-medium text-[#3B2418]">
                  <Calendar className="w-4 h-4 text-[#3B2418]" />
                  <span>{merged.akadDate}</span>
                </div>
                <div className="flex items-center gap-2 text-xs font-medium text-[#7A6455]">
                  <Clock className="w-4 h-4 text-[#3B2418]" />
                  <span>{merged.akadTime}</span>
                </div>
                <div className="space-y-1 pt-1">
                  <p className="font-['Playfair_Display'] font-medium text-base text-[#2B1A11]">
                    {merged.akadVenue}
                  </p>
                  <p className="text-xs text-[#7A6455] leading-relaxed">
                    {merged.akadAddress}
                  </p>
                </div>
                <a
                  href="https://maps.google.com"
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-2.5 px-4 rounded-xl bg-[#FCF6EE] hover:bg-[#EBE0D3]/50 border border-[#EBE0D3] text-[#3B2418] text-xs font-medium flex items-center justify-center gap-2 transition-colors mt-2"
                >
                  <MapPin className="w-3.5 h-3.5 text-[#3B2418]" />
                  <span>Petunjuk Arah Google Maps</span>
                </a>
              </div>
            </div>

            {/* Ticket 2: Resepsi Pernikahan */}
            <div className="relative bg-[#FFFFFF] rounded-3xl border border-[#EBE0D3] shadow-sm overflow-hidden">
              <div className="bg-[#1A0F09] text-[#FFFFFF] px-5 py-3 flex items-center justify-between">
                <span className="text-xs font-mono font-medium tracking-widest uppercase text-[#F7C9A3]">
                  TIKET 02 • RESEPSI PERNIKAHAN
                </span>
                <span className="w-2 h-2 rounded-full bg-[#D9773A]" />
              </div>
              <div className="p-5 space-y-3">
                <div className="flex items-center gap-2 text-xs font-medium text-[#3B2418]">
                  <Calendar className="w-4 h-4 text-[#3B2418]" />
                  <span>{merged.resepsiDate}</span>
                </div>
                <div className="flex items-center gap-2 text-xs font-medium text-[#7A6455]">
                  <Clock className="w-4 h-4 text-[#3B2418]" />
                  <span>{merged.resepsiTime}</span>
                </div>
                <div className="space-y-1 pt-1">
                  <p className="font-['Playfair_Display'] font-medium text-base text-[#2B1A11]">
                    {merged.resepsiVenue}
                  </p>
                  <p className="text-xs text-[#7A6455] leading-relaxed">
                    {merged.resepsiAddress}
                  </p>
                </div>
                <a
                  href="https://maps.google.com"
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-2.5 px-4 rounded-xl bg-[#3B2418] text-[#FCF6EE] text-xs font-medium flex items-center justify-center gap-2 transition-colors mt-2 shadow-sm"
                >
                  <MapPin className="w-3.5 h-3.5 text-[#F7C9A3]" />
                  <span>Buka Lokasi Resepsi di Maps</span>
                </a>
              </div>
            </div>
          </div>

          {/* LOVE STORY */}
          <div className="p-6 sm:p-8 bg-[#FFFFFF] border-b border-[#EBE0D3] space-y-6">
            <div className="text-center space-y-1">
              <span className="text-[10px] font-mono tracking-widest uppercase text-[#3B2418] font-medium">
                LOVE STORY
              </span>
              <h3 className="font-['Playfair_Display'] text-2xl font-medium text-[#2B1A11]">
                Untaian Kisah Kami
              </h3>
            </div>

            <div className="space-y-4 max-w-sm mx-auto">
              {[
                { year: '2021', title: 'Pertemuan Pertama di Kampus', text: 'Berawal dari ruang seminar perpustakaan kota Bandung, obrolan tentang buku berlanjut menjadi jalinan pertemanan hangat.' },
                { year: '2023', title: 'Komitmen Menjalin Hubungan', text: 'Setelah dua tahun saling mengenal, kami sepakat melangkah bersama dalam komitmen saling mendukung mimpi satu sama lain.' },
                { year: '2025', title: 'Momen Lamaran Hangat', text: 'Di hadapan kedua keluarga besar tercinta, sebuah cincin tersemat sebagai tanda kesungguhan melangkah ke jenjang pernikahan.' },
              ].map((milestone, idx) => (
                <div key={milestone.year} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className="w-8 h-8 rounded-full bg-[#3B2418] text-[#FCF6EE] text-xs font-mono font-medium flex items-center justify-center shrink-0">
                      0{idx + 1}
                    </div>
                    {idx < 2 && <div className="w-0.5 flex-1 bg-[#EBE0D3] my-1" />}
                  </div>
                  <div className="pb-4 space-y-1">
                    <span className="text-[10px] font-mono font-medium text-[#3B2418]">
                      {milestone.year}
                    </span>
                    <h5 className="font-['Playfair_Display'] font-medium text-sm text-[#2B1A11]">
                      {milestone.title}
                    </h5>
                    <p className="text-xs text-[#7A6455] leading-relaxed">
                      {milestone.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* GALERI FOTO */}
          <div className="p-6 sm:p-8 bg-[#FFFDF9] border-b border-[#EBE0D3] space-y-6">
            <div className="text-center space-y-1">
              <span className="text-[10px] font-mono tracking-widest uppercase text-[#3B2418] font-medium">
                GALERI KENANGAN
              </span>
              <h3 className="font-['Playfair_Display'] text-2xl font-medium text-[#2B1A11]">
                Momen Abadi Bersama
              </h3>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {galleryImages.map((src, idx) => (
                <div 
                  key={idx}
                  onClick={() => setSelectedGalleryImg(src)}
                  className={`relative rounded-2xl overflow-hidden cursor-pointer group border border-[#EBE0D3] ${
                    idx === 0 || idx === 3 ? 'aspect-[4/5]' : 'aspect-square'
                  }`}
                >
                  <img 
                    src={src} 
                    alt={`Galeri ${idx + 1}`}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" 
                  />
                  <div className="absolute inset-0 bg-[#3B2418]/0 group-hover:bg-[#3B2418]/30 transition-colors flex items-center justify-center">
                    <Maximize2 className="w-5 h-5 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* LIGHTBOX MODAL */}
          {selectedGalleryImg && (
            <div 
              className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
              onClick={() => setSelectedGalleryImg(null)}
            >
              <button 
                type="button" 
                onClick={() => setSelectedGalleryImg(null)}
                className="absolute top-4 right-4 p-2 rounded-full bg-white/20 text-white hover:bg-white/40"
              >
                <X className="w-6 h-6" />
              </button>
              <img 
                src={selectedGalleryImg} 
                alt="Full preview" 
                className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl" 
              />
            </div>
          )}

          {/* RSVP FORM SECTION */}
          <div className="p-6 sm:p-8 bg-[#FFFFFF] border-b border-[#EBE0D3] space-y-6">
            <div className="text-center space-y-1">
              <span className="text-[10px] font-mono tracking-widest uppercase text-[#3B2418] font-medium">
                KONFIRMASI KEHADIRAN
              </span>
              <h3 className="font-['Playfair_Display'] text-2xl font-medium text-[#2B1A11]">
                RSVP Tamu Terhormat
              </h3>
            </div>

            {rsvpSubmitted ? (
              <div className="p-6 rounded-2xl bg-[#FCF6EE] border border-[#EBE0D3] text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-[#3B2418] text-[#FCF6EE] mx-auto flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h4 className="font-['Playfair_Display'] text-lg font-medium text-[#3B2418]">
                  Kehadiran Berhasil Dikonfirmasi!
                </h4>
                <p className="text-xs text-[#7A6455]">
                  Terima kasih banyak atas konfirmasinya. Doa restu Anda sangat berarti bagi kami.
                </p>
                <button
                  type="button"
                  onClick={() => setRsvpSubmitted(false)}
                  className="text-xs text-[#3B2418] font-medium underline"
                >
                  Ubah data RSVP
                </button>
              </div>
            ) : (
              <form onSubmit={handleRsvpSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#2B1A11] mb-1.5">
                    Nama Lengkap Tamu
                  </label>
                  <input
                    type="text"
                    required
                    value={rsvpName}
                    onChange={e => setRsvpName(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-[#EBE0D3] bg-[#FCF6EE] text-xs text-[#2B1A11] focus:outline-none focus:border-[#3B2418]"
                    placeholder="Contoh: Bpk. Ahmad Dahlan & Istri"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#2B1A11] mb-1.5">
                    Status Konfirmasi
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['Hadir', 'Ragu', 'Tidak Hadir'] as const).map(status => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setRsvpStatus(status)}
                        className={`py-2.5 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
                          rsvpStatus === status
                            ? 'bg-[#3B2418] text-[#FCF6EE] border-[#3B2418] shadow-sm'
                            : 'bg-[#FCF6EE] text-[#7A6455] border-[#EBE0D3] hover:bg-[#EBE0D3]/40'
                        }`}
                      >
                        {status === 'Hadir' ? 'Pasti Hadir' : status === 'Ragu' ? 'Belum Pasti' : 'Berhalangan'}
                      </button>
                    ))}
                  </div>
                </div>

                {rsvpStatus === 'Hadir' && (
                  <div>
                    <label className="block text-xs font-medium text-[#2B1A11] mb-1.5">
                      Jumlah Tamu Hadir
                    </label>
                    <select
                      value={guestCount}
                      onChange={e => setGuestCount(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-[#EBE0D3] bg-[#FCF6EE] text-xs text-[#2B1A11] focus:outline-none focus:border-[#3B2418]"
                    >
                      <option value="1">1 Orang (Sendiri)</option>
                      <option value="2">2 Orang (Bersama Pasangan)</option>
                      <option value="3">3 - 4 Orang (Keluarga)</option>
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-[#2B1A11] mb-1.5">
                    Pesan / Catatan Tambahan (Opsional)
                  </label>
                  <textarea
                    rows={2}
                    value={rsvpNote}
                    onChange={e => setRsvpNote(e.target.value)}
                    placeholder="Tuliskan catatan khusus bila ada..."
                    className="w-full px-4 py-2.5 rounded-xl border border-[#EBE0D3] bg-[#FCF6EE] text-xs text-[#2B1A11] focus:outline-none focus:border-[#3B2418]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-[#3B2418] hover:bg-[#2E1C12] text-[#FFFFFF] text-xs font-medium tracking-wider uppercase transition-colors shadow-md shadow-[#3B2418]/30"
                >
                  Kirim Konfirmasi Kehadiran
                </button>
              </form>
            )}
          </div>

          {/* AMPLOP DIGITAL & TANDA KASIH */}
          <div className="p-6 sm:p-8 bg-[#FFFDF9] border-b border-[#EBE0D3] space-y-6">
            <div className="text-center space-y-1">
              <span className="text-[10px] font-mono tracking-widest uppercase text-[#3B2418] font-medium">
                TANDA KASIH &amp; AMPLOP DIGITAL
              </span>
              <h3 className="font-['Playfair_Display'] text-2xl font-medium text-[#2B1A11]">
                Amplop Digital &amp; Kado
              </h3>
              <p className="text-xs text-[#7A6455] max-w-xs mx-auto">
                Doa restu Anda adalah anugerah terindah bagi kami. Bagi keluarga dan sahabat yang ingin memberikan tanda kasih:
              </p>
            </div>

            {/* Virtual Satin ATM Card in Deep Cocoa Gradient */}
            <div className="relative rounded-3xl bg-gradient-to-br from-[#3B2418] via-[#5A3826] to-[#1A0F09] text-white p-6 shadow-xl border border-[#F7C9A3]/35 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-medium tracking-widest text-[#FCF6EE]">
                  {merged.bankName}
                </span>
                {/* Microchip Graphic */}
                <div className="w-8 h-6 rounded bg-[#FCF6EE]/40 border border-[#FCF6EE] flex items-center justify-center">
                  <div className="w-5 h-4 border border-[#3B2418]/60 rounded-xs" />
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-mono text-[#F7C9A3] uppercase tracking-widest">
                  Nomor Rekening
                </span>
                <p className="font-mono text-xl sm:text-2xl font-medium tracking-wider text-white">
                  {merged.accountNumber}
                </p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[#F7C9A3]/20">
                <div>
                  <span className="text-[9px] font-mono text-[#F7C9A3]/80 uppercase">
                    Atas Nama
                  </span>
                  <p className="font-medium text-xs text-white">
                    {merged.accountHolder}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleCopyAccount}
                  className="px-4 py-2 rounded-xl bg-[#FCF6EE] text-[#3B2418] text-xs font-medium flex items-center gap-1.5 shadow-sm hover:bg-white transition-colors cursor-pointer"
                >
                  {copiedAccount ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedAccount ? 'Tersalin' : 'Salin No. Rek'}</span>
                </button>
              </div>
            </div>

            {/* QRIS & Kado Buttons */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setShowQrisModal(true)}
                className="py-3 px-4 rounded-2xl bg-[#FFFFFF] border border-[#EBE0D3] text-[#3B2418] text-xs font-medium flex items-center justify-center gap-2 shadow-2xs hover:bg-[#FCF6EE] transition-colors"
              >
                <QrCode className="w-4 h-4 text-[#3B2418]" />
                <span>Buka QRIS Resmi</span>
              </button>

              <button
                type="button"
                onClick={handleCopyAddress}
                className="py-3 px-4 rounded-2xl bg-[#FFFFFF] border border-[#EBE0D3] text-[#3B2418] text-xs font-medium flex items-center justify-center gap-2 shadow-2xs hover:bg-[#FCF6EE] transition-colors"
              >
                <Gift className="w-4 h-4 text-[#3B2418]" />
                <span>{copiedAddress ? 'Alamat Tersalin' : 'Kirim Kado Fisik'}</span>
              </button>
            </div>
          </div>

          {/* QRIS POPUP MODAL */}
          {showQrisModal && (
            <div 
              className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 backdrop-blur-xs"
              onClick={() => setShowQrisModal(false)}
            >
              <div 
                className="bg-white rounded-3xl p-6 max-w-xs w-full text-center space-y-4 shadow-2xl border-2 border-[#D9773A]"
                onClick={e => e.stopPropagation()}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-medium text-[#3B2418]">QRIS STANDAR INDONESIA</span>
                  <button 
                    type="button" 
                    onClick={() => setShowQrisModal(false)}
                    className="p-1 rounded-full text-stone-400 hover:text-stone-700"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="p-4 bg-[#FCF6EE] rounded-2xl border border-[#EBE0D3] flex justify-center">
                  <div className="w-44 h-44 bg-white p-2 rounded-xl shadow-inner border border-stone-200 flex flex-col items-center justify-center space-y-2">
                    <QrCode className="w-32 h-32 text-[#2B1A11]" />
                    <span className="text-[10px] font-mono font-medium text-stone-600">NMID: ID1029384756</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <p className="font-['Playfair_Display'] font-medium text-sm text-[#2B1A11]">
                    Laras &amp; Bima Wedding Gift
                  </p>
                  <p className="text-[11px] text-[#7A6455]">
                    Dapat dipindai melalui BCA, Mandiri, GoPay, OVO, ShopeePay, dan seluruh aplikasi m-banking.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* UCAPAN & DOA (GUESTBOOK) */}
          <div className="p-6 sm:p-8 bg-[#FFFFFF] border-b border-[#EBE0D3] space-y-6">
            <div className="text-center space-y-1">
              <span className="text-[10px] font-mono tracking-widest uppercase text-[#3B2418] font-medium">
                BUKU TAMU &amp; DOA RESTU
              </span>
              <h3 className="font-['Playfair_Display'] text-2xl font-medium text-[#2B1A11]">
                Ucapan dari Kerabat
              </h3>
            </div>

            {/* Post a Wish Form */}
            <form onSubmit={handleSendWish} className="space-y-3">
              <input
                type="text"
                value={newWishSender}
                onChange={e => setNewWishSender(e.target.value)}
                placeholder="Nama Anda..."
                className="w-full px-4 py-2.5 rounded-xl border border-[#EBE0D3] bg-[#FCF6EE] text-xs text-[#2B1A11] focus:outline-none focus:border-[#3B2418]"
              />
              <textarea
                rows={3}
                required
                value={newWishText}
                onChange={e => setNewWishText(e.target.value)}
                placeholder="Tuliskan doa restu untuk kedua mempelai..."
                className="w-full px-4 py-2.5 rounded-xl border border-[#EBE0D3] bg-[#FCF6EE] text-xs text-[#2B1A11] focus:outline-none focus:border-[#3B2418]"
              />
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#3B2418] hover:bg-[#2E1C12] text-[#FFFFFF] text-xs font-medium flex items-center justify-center gap-2 transition-colors shadow-sm"
              >
                <Send className="w-3.5 h-3.5 text-[#F7C9A3]" />
                <span>Kirim Doa Restu</span>
              </button>
            </form>

            {/* List of Wishes */}
            <div className="space-y-3 pt-2">
              {wishes.map(item => (
                <div key={item.id} className="p-4 rounded-2xl bg-[#FFFDF9] border border-[#EBE0D3] space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-['Playfair_Display'] font-medium text-xs text-[#3B2418]">
                      {item.name}
                    </span>
                    <span className="text-[10px] font-mono text-[#7A6455]">
                      {item.time}
                    </span>
                  </div>
                  <p className="text-xs text-[#2B1A11] leading-relaxed">
                    {item.message}
                  </p>
                  <div className="flex items-center gap-1 text-[11px] text-[#3B2418] pt-1">
                    <Heart className="w-3 h-3 fill-[#D9773A] text-[#3B2418]" />
                    <span className="font-mono text-[10px]">{item.likes} menyukai</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* CLOSING / KATA PENUTUP */}
          <div className="p-8 sm:p-10 bg-[#1A0F09] text-white text-center space-y-4">
            <div className="w-8 h-8 rounded-full bg-[#3B2418] text-[#FCF6EE] mx-auto flex items-center justify-center text-xs font-serif italic border border-[#F7C9A3]/40">
              ✦
            </div>
            <p className="text-xs text-[#EBE0D3]/90 leading-relaxed max-w-xs mx-auto">
              Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.
            </p>
            <div className="pt-2">
              <p className="font-['Playfair_Display'] text-xl font-medium text-white">
                {merged.brideNickname} &amp; {merged.groomNickname}
              </p>
              <p className="text-[10px] font-mono text-[#F7C9A3]/80 uppercase tracking-widest mt-1">
                Keluarga Besar Bpk. Hartono &amp; Bpk. Dedi Suryadi
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
