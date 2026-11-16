import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import './sekar.css';
import { SKData, SKSectionKey, SKWish, sekarKencanaData } from './data';
import { SKDefs } from './illustrations';
import { Opening } from './Opening';
import { FloatingNav } from './FloatingNav';
import { CountdownSection, CoupleSection, EventsSection, HeroSection, QuoteSection, StorySection } from './SectionsStory';
import { ClosingSection, GallerySection, GiftSection, RsvpSection, WishesSection } from './SectionsCelebrate';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { dataLayer } from '../../lib/dataLayer';
import { useVoiceGreetingSlot } from '../../engine/useVoiceGreetingSlot';
import { SEKAR_KENCANA_SLUG } from '../../themes/sekar-kencana/theme';

const WISH_KEY = 'sekar-kencana:ucapan';

function loadLocalWishes(seed: SKWish[]): SKWish[] {
  try {
    const raw = localStorage.getItem(WISH_KEY);
    const saved: SKWish[] = raw ? JSON.parse(raw) : [];
    return [...saved, ...seed];
  } catch {
    return seed;
  }
}

/**
 * Template undangan "Sekar Kencana" — taman bunga cat air dengan
 * amplop pembuka, ilustrasi pasangan, dan animasi SVG 2D.
 *
 * Tanpa `data.invitationId` ucapan disimpan di localStorage (mode demo);
 * dengan `invitationId` RSVP & ucapan masuk ke dataLayer undangan tersebut
 * sehingga muncul di dasbor pasangan.
 */
export const SekarKencanaInvitation: React.FC<{
  data?: SKData;
  guest: string;
  /**
   * Putar musik otomatis saat amplop dibuka. Hanya untuk undangan publik;
   * di editor/pratinjau musik baru berbunyi saat tombol piringan diklik.
   */
  autoPlayMusic?: boolean;
  /** Layar sambutan suara pengantin, tampil setelah amplop terbuka (opsional). */
  greeting?: (onDone: () => void) => React.ReactNode;
}> = ({ data = sekarKencanaData, guest, autoPlayMusic = false, greeting: greetingProp }) => {
  const reducedMotion = useReducedMotion();
  // Sambutan ikut data undangan, jadi juga tampil di pratinjau (iframe).
  const dataGreeting = useVoiceGreetingSlot({
    sambutan: data.sambutan,
    namaPasangan: `${data.wanita.namaPanggilan} & ${data.pria.namaPanggilan}`,
    foto: data.fotoSampul || data.wanita.foto,
    themeSlug: SEKAR_KENCANA_SLUG,
    guestName: guest,
  });
  const greeting = greetingProp ?? dataGreeting;
  const [opened, setOpened] = useState(false);
  const [showGreeting, setShowGreeting] = useState(false);
  const [playing, setPlaying] = useState(false);
  const invitationId = data.invitationId;
  const [wishes, setWishes] = useState<SKWish[]>(() => (invitationId ? [] : loadLocalWishes(data.ucapanAwal)));
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const hidden = new Set<SKSectionKey>(data.sembunyikan ?? []);
  const show = (k: SKSectionKey) => !hidden.has(k);

  // Ucapan nyata dari dataLayer bila undangan terhubung.
  useEffect(() => {
    if (!invitationId) return;
    let alive = true;
    dataLayer.listWishes(invitationId, false).then(list => {
      if (!alive) return;
      setWishes(list.map(w => ({ id: w.id, nama: w.nama, pesan: w.isi, waktu: w.waktu })));
    });
    return () => {
      alive = false;
    };
  }, [invitationId]);

  // Kunci gulir selama sampul tampil.
  useEffect(() => {
    if (opened) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.scrollTo(0, 0);
    return () => {
      document.body.style.overflow = prev;
    };
  }, [opened]);

  const play = useCallback(() => {
    const a = audioRef.current;
    if (!a) return;
    if (a.currentTime < 1 && data.musik.mulaiDetik) a.currentTime = data.musik.mulaiDetik;
    a.volume = 0;
    a.play()
      .then(() => {
        setPlaying(true);
        // naikkan volume perlahan
        let v = 0;
        const id = window.setInterval(() => {
          v = Math.min(0.7, v + 0.05);
          a.volume = v;
          if (v >= 0.7) window.clearInterval(id);
        }, 120);
      })
      .catch(() => setPlaying(false));
  }, [data.musik.mulaiDetik]);

  const toggleMusic = () => {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) play();
    else {
      a.pause();
      setPlaying(false);
    }
  };

  const addWish = (w: SKWish, jumlah: number) => {
    setWishes(list => [w, ...list]);
    if (invitationId) {
      void dataLayer.submitRsvp({
        invitationId,
        nama: w.nama,
        hadir: w.hadir ?? 'ragu',
        jumlah,
        catatan: w.pesan,
      });
      void dataLayer.submitWish({ invitationId, nama: w.nama, isi: w.pesan });
      return;
    }
    try {
      const raw = localStorage.getItem(WISH_KEY);
      const saved: SKWish[] = raw ? JSON.parse(raw) : [];
      localStorage.setItem(WISH_KEY, JSON.stringify([w, ...saved].slice(0, 50)));
    } catch {
      /* penyimpanan lokal tidak tersedia — ucapan tetap tampil di sesi ini */
    }
  };

  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
      <div className={`sk-root sk-paper ${reducedMotion ? 'sk-reduced' : ''}`}>
        <SKDefs />
        <audio ref={audioRef} src={data.musik.url} loop preload="none" />

        <AnimatePresence>
          {!opened && (
            <Opening
              key="opening"
              data={data}
              guest={guest}
              reducedMotion={reducedMotion}
              // Dengan sambutan suara, musik latar baru mulai setelah sambutan selesai.
              onStart={autoPlayMusic && !greeting ? play : () => undefined}
              onOpened={() => (greeting ? setShowGreeting(true) : setOpened(true))}
            />
          )}
        </AnimatePresence>

        {showGreeting &&
          greeting?.(() => {
            setShowGreeting(false);
            setOpened(true);
            if (autoPlayMusic) play();
          })}

        {opened && (
          <motion.main initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.2 }}>
            <HeroSection data={data} reducedMotion={reducedMotion} />
            <QuoteSection data={data} />
            {show('couple') && <CoupleSection data={data} />}
            {show('loveStory') && data.kisah.length > 0 && <StorySection data={data} />}
            {show('events') && data.acara.length > 0 && <EventsSection data={data} />}
            {show('countdown') && <CountdownSection data={data} />}
            {show('gallery') && data.galeri.length > 0 && <GallerySection data={data} />}
            {show('rsvp') && <RsvpSection guest={guest} onSubmit={addWish} />}
            {show('wishes') && <WishesSection wishes={wishes} />}
            {show('gift') && (data.hadiah.rekening.length > 0 || data.hadiah.alamatKado) && <GiftSection data={data} />}
            {show('closing') && <ClosingSection data={data} />}
            <FloatingNav
              key={[...hidden].join(',')}
              playing={playing}
              onToggleMusic={toggleMusic}
              reducedMotion={reducedMotion}
            />
          </motion.main>
        )}
      </div>
    </MotionConfig>
  );
};

export default SekarKencanaInvitation;
