/**
 * Komponen etalase desain untuk halaman katalog:
 * - PhoneTrio   : tiga layar HP berjajar (foto · sampul · detail acara)
 * - DesignCard  : kartu berbingkai emas berisi PhoneTrio + kategori, nama, paket
 * - DesignRow   : baris koleksi bergulir dengan judul editorial (opsional berperingkat)
 * - HeroShowcase: kolase "surat cinta" — judul serif berulang, stiker hati, polaroid, buku undangan linen
 */
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Heart, Info } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Template } from '../../types';
import { getThemeBySlug } from '../../themes';
import { getSampleCouple } from '../../data/sampleCouples';
import { ThemeMiniRender } from './ThemeMiniRender';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export const PAKET_LABEL: Record<Template['paketMinimal'], string> = {
  basic: 'Basic',
  premium: 'Premium',
  eksklusif: 'Eksklusif',
};

/** Template dianggap "Baru" bila dibuat dalam 60 hari terakhir. */
export const isBaru = (t: Template) => Date.now() - new Date(t.dibuatPada).getTime() < 60 * 864e5;

export const openInNewTab = (path: string) => {
  const clean = path.startsWith('/') ? path : `/${path}`;
  window.open(`${window.location.origin}${window.location.pathname}#${clean}`, '_blank', 'noopener,noreferrer');
};

/* ------------------------------------------------------------------ */
/* Layar mini                                                          */
/* ------------------------------------------------------------------ */
const BASE_W = 200;

/** Merender anak pada lebar tetap lalu diskalakan agar teks tidak tumpah. */
const Scaled: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(0.5);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setK(e.contentRect.width / BASE_W));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} className="absolute inset-0 overflow-hidden">
      <div style={{ width: BASE_W, transform: `scale(${k})`, transformOrigin: 'top left' }}>{children}</div>
    </div>
  );
};

/**
 * Thumbnail mini sampul undangan (rasio layar HP) yang dirender dari tema
 * template itu sendiri — dipakai di daftar ringkas seperti tabel admin,
 * agar konsisten dengan kartu katalog dan tidak bergantung pada foto stok.
 */
export const TemplateThumb: React.FC<{ template: Template; className?: string }> = ({ template, className = '' }) => (
  <div
    className={`relative aspect-[9/16] shrink-0 overflow-hidden rounded-[5px] border border-[#EBE0D3] bg-white ${className}`}
    aria-hidden="true"
  >
    <Scaled>
      <ThemeMiniRender template={template} />
    </Scaled>
  </div>
);

const PhotoScreen: React.FC<{ template: Template }> = ({ template }) => {
  const theme = getThemeBySlug(template.themeSlug || 'minimal-ivory');
  const couple = getSampleCouple(template.themeSlug);
  const foto = couple.fotoSampul || couple.fotoWanita;
  return (
    <div className="relative aspect-[9/16] w-full overflow-hidden" style={{ background: template.warnaDominan[1] || theme.colors.accent }}>
      {foto && <img src={foto} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />}
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-4 text-center text-white">
        <p className="text-[9px] uppercase tracking-[0.3em] opacity-90">{couple.salam}</p>
        <p style={{ fontFamily: theme.fonts.heading }} className="mt-1 text-2xl font-medium leading-tight">
          {couple.wanita}
        </p>
        <p style={{ fontFamily: theme.fonts.script }} className="text-lg leading-none opacity-90">
          &amp;
        </p>
        <p style={{ fontFamily: theme.fonts.heading }} className="text-2xl font-medium leading-tight">
          {couple.pria}
        </p>
      </div>
    </div>
  );
};

const DetailScreen: React.FC<{ template: Template }> = ({ template }) => {
  const theme = getThemeBySlug(template.themeSlug || 'minimal-ivory');
  const bg = template.warnaDominan[0] || theme.colors.background;
  const accent = template.warnaDominan[1] || theme.colors.accent;
  return (
    <div
      className="relative flex aspect-[9/16] w-full flex-col items-center gap-3 overflow-hidden px-4 pt-7 text-center"
      style={{ background: bg, backgroundImage: theme.assets.backgroundPatternCss, color: theme.colors.text, fontFamily: theme.fonts.body }}
    >
      <p style={{ fontFamily: theme.fonts.script, color: accent }} className="text-3xl leading-none">
        Save the Date
      </p>
      <div className="grid w-full grid-cols-4 gap-1.5">
        {[
          ['32', 'Hari'],
          ['08', 'Jam'],
          ['15', 'Menit'],
          ['40', 'Detik'],
        ].map(([n, l]) => (
          <div key={l} className="rounded-md border py-1.5" style={{ borderColor: theme.colors.border, background: theme.colors.surface }}>
            <p style={{ fontFamily: theme.fonts.heading }} className="text-base font-medium leading-none">
              {n}
            </p>
            <p className="mt-0.5 text-[7px] uppercase tracking-wider" style={{ color: theme.colors.textMuted }}>
              {l}
            </p>
          </div>
        ))}
      </div>
      <div className="w-full rounded-lg border p-2.5" style={{ borderColor: theme.colors.border, background: theme.colors.surface }}>
        <p style={{ fontFamily: theme.fonts.heading, color: accent }} className="text-sm font-medium">
          Akad Nikah
        </p>
        <p className="mt-1 text-[9px] leading-snug" style={{ color: theme.colors.textMuted }}>
          Sabtu, 12 Desember 2026
          <br />
          08.00 – 10.00 WIB
        </p>
      </div>
      <div className="w-full rounded-lg border p-2.5" style={{ borderColor: theme.colors.border, background: theme.colors.surface }}>
        <p style={{ fontFamily: theme.fonts.heading, color: accent }} className="text-sm font-medium">
          Resepsi
        </p>
        <p className="mt-1 text-[9px] leading-snug" style={{ color: theme.colors.textMuted }}>
          11.00 – 14.00 WIB
        </p>
      </div>
      <span className="mt-auto mb-6 rounded-full px-4 py-1.5 text-[9px] font-medium" style={{ background: accent, color: theme.colors.accentContrast }}>
        Konfirmasi Kehadiran
      </span>
    </div>
  );
};

const Phone: React.FC<{ children: React.ReactNode; className?: string; style?: React.CSSProperties }> = ({ children, className = '', style }) => (
  <div
    className={`absolute aspect-[9/16] overflow-hidden rounded-[12%/6.75%] border-[3px] border-white bg-white shadow-[0_14px_28px_-12px_rgba(43, 26, 17,0.45)] ${className}`}
    style={style}
  >
    <Scaled>{children}</Scaled>
  </div>
);

/** Tiga layar HP berjajar: foto kiri, sampul tengah (depan), detail kanan. */
export const PhoneTrio: React.FC<{ template: Template; size?: 'card' | 'hero' }> = ({ template, size = 'card' }) => {
  const hero = size === 'hero';
  const side = hero ? 'w-[34%]' : 'w-[30%]';
  return (
    <div className="absolute inset-0">
      <Phone className={`${side} left-[6%] top-[14%] -rotate-6 ${hero ? '' : 'group-hover:-translate-x-1'} transition-transform duration-300`}>
        <PhotoScreen template={template} />
      </Phone>
      <Phone className={`${side} right-[6%] top-[14%] rotate-6 ${hero ? '' : 'group-hover:translate-x-1'} transition-transform duration-300`}>
        <DetailScreen template={template} />
      </Phone>
      <Phone
        className={`${hero ? 'w-[38%]' : 'w-[33%]'} left-1/2 top-[6%] z-10 -translate-x-1/2 ${hero ? '' : 'group-hover:-translate-y-1'} transition-transform duration-300`}
      >
        <ThemeMiniRender template={template} />
      </Phone>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Kartu desain — bingkai "passe-partout" ala galeri, bukan kotak polos */
/* ------------------------------------------------------------------ */
const SERIF = '"Playfair Display", Georgia, serif';

export const DesignCard: React.FC<{ template: Template; className?: string; rank?: number }> = ({ template, className = '', rank }) => {
  const tint = template.warnaDominan[0] || '#F5EFEA';
  const accent = template.warnaDominan[1] || '#3B2418';
  return (
    <article className={`group relative ${className}`}>
      <button
        type="button"
        onClick={() => openInNewTab(`/template/${template.slug}`)}
        className="relative block aspect-[4/3] w-full overflow-hidden rounded-[22px] text-left outline-none ring-[#3B2418] ring-offset-2 transition-transform duration-300 group-hover:-translate-y-1 focus-visible:ring-2"
        style={{ background: `radial-gradient(120% 90% at 50% 0%, ${tint} 0%, #F6EEE9 70%, #EFE4DE 100%)` }}
        aria-label={`Lihat desain ${template.nama}`}
      >
        {/* bingkai emas tipis di dalam kartu */}
        <span className="pointer-events-none absolute inset-2 z-20 rounded-[16px] border border-[#D9773A]/45" aria-hidden="true" />
        <div className="absolute inset-x-0 bottom-0 top-[4%]">
          <PhoneTrio template={template} />
        </div>
        {/* pantulan lantai */}
        <span className="pointer-events-none absolute inset-x-6 bottom-3 z-0 h-6 rounded-[50%] bg-[#2B1A11]/10 blur-md" aria-hidden="true" />

        {rank !== undefined && (
          <span className="absolute left-0 top-5 z-30 flex items-baseline gap-1 rounded-r-full bg-[#2B1A11] py-1 pl-3 pr-3.5 text-[#F7C9A3] shadow-md">
            <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#F7C9A3]/80">No.</span>
            <span className="text-lg italic leading-none" style={{ fontFamily: SERIF }}>
              {String(rank).padStart(2, '0')}
            </span>
          </span>
        )}
        {rank === undefined && isBaru(template) && (
          <span className="absolute left-4 top-4 z-30 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-[10.5px] font-medium uppercase tracking-wider text-[#3B2418] backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-[#D9773A]" /> Baru
          </span>
        )}
        {template.punya3D && (
          <span
            className="absolute right-4 top-4 z-30 grid h-9 w-9 place-items-center rounded-full border border-[#F7C9A3]/60 bg-[#2B1A11]/85 text-[11px] font-medium tracking-tight text-[#F7C9A3] backdrop-blur"
            title="Animasi 3D"
          >
            3D
          </span>
        )}
      </button>

      <div className="mt-3 flex items-start justify-between gap-3 px-1">
        <div className="min-w-0">
          <p className="truncate text-[10.5px] font-medium uppercase tracking-[0.16em] text-[#C4652A]">{template.kategori}</p>
          <h3 className="truncate text-[17px] leading-snug text-[#2B1A11]" style={{ fontFamily: SERIF }}>
            {template.nama}
          </h3>
          <p className="mt-0.5 flex items-center gap-1.5 text-[12px] text-[#8A6573]">
            <Heart className="h-3 w-3 fill-[#D9773A] text-[#D9773A]" aria-hidden="true" /> {template.populer} pasangan
          </p>
        </div>
        <span
          className="mt-1 shrink-0 rounded-md border px-2 py-0.5 text-[11px] font-medium"
          style={{ borderColor: `${accent}55`, color: '#24150D', background: `${accent}12` }}
        >
          {PAKET_LABEL[template.paketMinimal]}
        </span>
      </div>
    </article>
  );
};

/* ------------------------------------------------------------------ */
/* Baris koleksi                                                       */
/* ------------------------------------------------------------------ */
/** Padding kiri sejajar konten max-w-7xl, tapi gulirannya tembus ke tepi layar. */
const GUTTER = 'pl-4 sm:pl-6 lg:pl-8 xl:pl-[calc((100vw-80rem)/2+2rem)]';
const GUTTER_R = 'pr-4 sm:pr-6 lg:pr-8 xl:pr-[calc((100vw-80rem)/2+2rem)]';

export const DesignRow: React.FC<{
  title: string;
  eyebrow: string;
  templates: Template[];
  ranked?: boolean;
  id?: string;
  onSeeAll?: () => void;
}> = ({ title, eyebrow, templates, ranked, id, onSeeAll }) => {
  const scroller = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const sync = () => {
    const el = scroller.current;
    if (!el) return;
    setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 });
  };
  useEffect(sync, [templates.length]);

  const scrollBy = (dir: 1 | -1) => {
    const el = scroller.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' });
  };

  if (templates.length === 0) return null;
  const arrow =
    'grid h-9 w-9 place-items-center rounded-lg border border-[#EADFD2] bg-white text-[#2B1A11] transition hover:border-[#3B2418] hover:text-[#3B2418] disabled:pointer-events-none disabled:opacity-30';

  return (
    <section className="relative" aria-labelledby={id}>
      <div className={`mb-4 flex items-end justify-between gap-4 ${GUTTER} ${GUTTER_R}`}>
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-[10.5px] font-medium uppercase tracking-[0.26em] text-[#C4652A]">
            <span className="h-px w-6 bg-[#D9773A]" aria-hidden="true" />
            {eyebrow}
          </p>
          <h2 id={id} className="mt-1 text-[26px] leading-tight text-[#2B1A11] sm:text-[30px]" style={{ fontFamily: SERIF }}>
            {title}
            <span className="ml-2 align-middle text-sm text-[#B2A091]" style={{ fontFamily: 'var(--font-sans)' }}>
              ({templates.length})
            </span>
          </h2>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {onSeeAll && (
            <button
              type="button"
              onClick={onSeeAll}
              className="mr-1 inline-flex items-center gap-1 text-[13px] font-medium text-[#3B2418] underline-offset-4 hover:underline"
            >
              Lihat semua <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
          <div className="hidden gap-1.5 md:flex">
            <button type="button" onClick={() => scrollBy(-1)} disabled={edge.start} className={arrow} aria-label={`Geser ${title} ke kiri`}>
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button type="button" onClick={() => scrollBy(1)} disabled={edge.end} className={arrow} aria-label={`Geser ${title} ke kanan`}>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
      <div
        ref={scroller}
        onScroll={sync}
        className={`flex snap-x snap-mandatory gap-5 overflow-x-auto pb-3 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${GUTTER} pr-4 scroll-pl-4 sm:scroll-pl-6 lg:scroll-pl-8 xl:scroll-pl-[calc((100vw-80rem)/2+2rem)]`}
      >
        {templates.map((t, i) => (
          <DesignCard key={t.id} template={t} rank={ranked ? i + 1 : undefined} className="w-[255px] shrink-0 snap-start sm:w-[285px]" />
        ))}
      </div>
    </section>
  );
};

/* ------------------------------------------------------------------ */
/* Hero — kolase "surat cinta": judul serif berulang + polaroid, buku   */
/* undangan linen, pena & bunga; desain unggulan berganti otomatis.      */
/* ------------------------------------------------------------------ */
const SLIDE_MS = 3000;
const PLAYFAIR = '"Playfair Display", Georgia, serif';
const VIBES = '"Great Vibes", cursive';
const BROWN = '#3B2418';
const ROSE = '#D9773A';

/** Bunga lima kelopak putih-merah muda. */
const Blossom: React.FC<{ x: number; y: number; s?: number; r?: number }> = ({ x, y, s = 1, r = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    {[0, 72, 144, 216, 288].map((a) => (
      <path key={a} transform={`rotate(${a})`} d="M0 0 C 9 -6 12 -20 0 -26 C -12 -20 -9 -6 0 0Z" fill="#FDF1E6" stroke="#F0CFB3" strokeWidth=".8" />
    ))}
    <circle r="4" fill="#F7C9A3" />
    {[0, 60, 120, 180, 240, 300].map((a) => (
      <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 6} cy={Math.sin((a * Math.PI) / 180) * 6} r="1.1" fill="#D9A06E" />
    ))}
  </g>
);

/** Stiker hati berenda dengan tulisan kaligrafi. */
const HeartSticker: React.FC<{ label: string; name: string; className?: string }> = ({ label, name, className = '' }) => (
  <div className={`relative ${className}`}>
    <svg viewBox="0 0 120 108" className="h-full w-full drop-shadow-[0_8px_14px_rgba(217,119,58,0.25)]" aria-hidden="true">
      <path
        d="M60 104 C 20 78 2 56 4 32 C 6 12 22 2 38 4 C 48 5 56 12 60 22 C 64 12 72 5 82 4 C 98 2 114 12 116 32 C 118 56 100 78 60 104Z"
        fill="#FCE3CF"
        stroke="#FFFFFF"
        strokeWidth="5"
        strokeDasharray="1 6"
        strokeLinecap="round"
      />
      <path
        d="M60 96 C 26 74 12 55 13 34 C 14 19 26 11 38 12 C 48 13 55 20 60 30 C 65 20 72 13 82 12 C 94 11 106 19 107 34 C 108 55 94 74 60 96Z"
        fill="none"
        stroke="#E8B48C"
        strokeWidth="1"
        strokeDasharray="3 3"
      />
    </svg>
    <div className="absolute inset-0 flex flex-col items-center justify-center pb-3 text-center" style={{ color: BROWN }}>
      <span className="text-[1.05rem] leading-none" style={{ fontFamily: VIBES }}>
        {label}
      </span>
      <span className="mt-0.5 max-w-[72%] text-[1.3rem] leading-[1]" style={{ fontFamily: VIBES }}>
        {name}
      </span>
    </div>
  </div>
);

/** Kolase kanan: polaroid berenda, buku undangan linen, pena, dan bunga. */
const LoveCollage: React.FC<{ template: Template }> = ({ template }) => {
  const couple = getSampleCouple(template.themeSlug);
  const foto = couple.fotoSampul || couple.fotoWanita;
  return (
    <div className="relative mx-auto aspect-[5/4] w-full max-w-[540px]">
      {/* polaroid */}
      <div className="absolute right-[6%] top-[2%] w-[50%] rotate-[4deg] bg-white p-2.5 pb-8 shadow-[0_18px_34px_-18px_rgba(59,36,24,0.55)]">
        <div className="relative aspect-[4/5] overflow-hidden bg-[#F3E7E2]">
          {foto && <img src={foto} alt={`Foto contoh desain ${template.nama}`} loading="lazy" className="h-full w-full object-cover" />}
          {/* renda di sisi kanan */}
          <div
            className="absolute inset-y-0 right-0 w-[22%] opacity-90"
            style={{
              backgroundImage:
                'radial-gradient(circle at 0 50%, transparent 5px, rgba(255,255,255,0.85) 5.5px), radial-gradient(circle, rgba(255,255,255,0.9) 1.6px, transparent 2px)',
              backgroundSize: '14px 14px, 7px 7px',
            }}
            aria-hidden="true"
          />
        </div>
        <p className="mt-2 text-center text-[1.05rem] leading-none" style={{ fontFamily: VIBES, color: BROWN }}>
          {couple.wanita} &amp; {couple.pria}
        </p>
      </div>

      {/* buku undangan linen */}
      <div
        className="absolute bottom-[4%] left-[8%] flex aspect-[3/4] w-[42%] -rotate-[7deg] flex-col items-center justify-center rounded-r-[6px] rounded-l-[3px] text-center shadow-[0_22px_36px_-18px_rgba(59,36,24,0.6)]"
        style={{
          backgroundColor: '#F3D2B6',
          backgroundImage:
            'repeating-linear-gradient(0deg, rgba(255,255,255,0.18) 0 1px, transparent 1px 3px), repeating-linear-gradient(90deg, rgba(160,100,60,0.08) 0 1px, transparent 1px 3px), linear-gradient(90deg, rgba(0,0,0,0.08) 0, transparent 8%)',
        }}
      >
        <span className="text-[9px] font-medium uppercase tracking-[0.3em] text-[#8A5A3C]">The wedding of</span>
        <span className="mt-2 px-3 text-[1.7rem] leading-[1.05] sm:text-[2rem]" style={{ fontFamily: VIBES, color: '#5A3524' }}>
          {couple.wanita}
          <br />&amp; {couple.pria}
        </span>
        <span className="mt-3 h-px w-10 bg-[#B98A6B]/50" />
        <span className="mt-2 text-[9px] uppercase tracking-[0.24em] text-[#8A5A3C]">{template.nama}</span>
      </div>

      {/* pena & bunga */}
      <svg viewBox="0 0 540 432" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
        <g transform="translate(470 120) rotate(32)">
          <rect x="-7" y="0" width="14" height="250" rx="7" fill="#FFFFFF" stroke="#E6DCD6" />
          <rect x="-7" y="0" width="14" height="60" rx="7" fill="#F4EEEA" stroke="#E6DCD6" />
          <path d="M-7 250 L0 274 L7 250Z" fill="#E6DCD6" />
          <rect x="5" y="14" width="3" height="56" rx="1.5" fill="#DCCFC8" />
        </g>
        <Blossom x={455} y={380} s={1.25} r={10} />
        <Blossom x={505} y={340} s={0.95} r={-20} />
        <Blossom x={420} y={410} s={0.8} r={40} />
        <Blossom x={510} y={405} s={0.7} r={65} />
        <path d="M440 400 C 470 380 490 360 520 350" stroke="#A9B48E" strokeWidth="2" fill="none" />
      </svg>
    </div>
  );
};

export const HeroShowcase: React.FC<{ templates: Template[]; onInfo: (t: Template) => void }> = ({ templates, onInfo }) => {
  const reduced = useReducedMotion();
  const [idx, setIdx] = useState(0);
  const n = templates.length;

  useEffect(() => {
    if (n < 2 || reduced) return;
    const id = window.setInterval(() => setIdx((i) => (i + 1) % n), SLIDE_MS);
    return () => window.clearInterval(id);
  }, [n, reduced]);

  if (n === 0) return null;
  const t = templates[Math.min(idx, n - 1)];

  return (
    <section
      className="relative overflow-hidden bg-[#FFFDF9]"
      aria-roledescription="carousel"
      aria-label="Desain unggulan"
    >
      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 pb-14 pt-10 sm:px-6 md:grid-cols-[1.2fr_1fr] md:pb-16 md:pt-14 lg:px-8 lg:pb-16">
        {/* ---------- kiri: judul berulang ---------- */}
        <div className="relative order-2 md:order-1">
          <h1 className="leading-[0.95] tracking-[-0.045em]" style={{ fontFamily: PLAYFAIR, color: BROWN }}>
            <span className="block whitespace-nowrap text-[clamp(1.9rem,8.6vw,3rem)] font-medium md:text-[clamp(2rem,4.3vw,3.9rem)]">
              Dirangkai{' '}
              <em className="font-normal" style={{ color: ROSE }}>
                dengan cinta,
              </em>
            </span>
            <span className="block whitespace-nowrap text-[clamp(1.9rem,8.6vw,3rem)] font-medium md:text-[clamp(2rem,4.3vw,3.9rem)]">
              Dikirim{' '}
              <em className="font-normal" style={{ color: ROSE }}>
                untuk cinta
              </em>
            </span>
          </h1>

          <div className="mt-7 flex items-start gap-5">
            <AnimatePresence mode="wait">
              <motion.div
                key={t.id}
                initial={{ opacity: 0, rotate: -12, scale: 0.85 }}
                animate={{ opacity: 1, rotate: -8, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.45 }}
                className="hidden shrink-0 sm:block"
              >
                <HeartSticker label="Pilihan," name={t.nama} className="h-[8.4rem] w-[9.3rem]" />
              </motion.div>
            </AnimatePresence>
            <AnimatePresence mode="wait">
              <motion.p
                key={t.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.4 }}
                className="line-clamp-4 max-w-md text-[1.08rem] leading-[1.45] sm:text-[1.2rem]"
                style={{ fontFamily: PLAYFAIR, color: BROWN }}
              >
                Undangan lembut untuk dua hati yang siap berbagi bahagia —{' '}
                <em style={{ color: ROSE }}>{t.nama}</em>, {t.deskripsi ? t.deskripsi.charAt(0).toLowerCase() + t.deskripsi.slice(1) : 'siap kamu coba.'}
              </motion.p>
            </AnimatePresence>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => openInNewTab(`/template/${t.slug}`)}
              className="inline-flex h-11 items-center gap-2 rounded-full border-[1.5px] border-[#E8B48C] bg-white px-6 text-[12px] font-medium uppercase tracking-[0.18em] text-[#C4652A] transition-colors hover:bg-[#FCEBDD]"
            >
              Lihat pratinjau <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onInfo(t)}
              className="inline-flex h-11 items-center gap-2 rounded-full px-4 text-[12px] font-medium uppercase tracking-[0.18em] transition-colors hover:text-[#C4652A]"
              style={{ color: BROWN }}
            >
              <Info className="h-3.5 w-3.5" /> Detail desain
            </button>
          </div>
        </div>

        {/* ---------- kanan: kolase ---------- */}
        <div className="relative order-1 md:order-2">
          <AnimatePresence mode="wait">
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
              <LoveCollage template={t} />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};
