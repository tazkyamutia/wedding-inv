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
import { tampilkanLabel3D } from '../../lib/templateBadges';
import { getThemeBySlug } from '../../themes';
import { primaryButtonStyle } from '../../themes/button';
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
        <p style={{ fontFamily: theme.fonts.heading }} className={`mt-1 text-2xl leading-tight ${theme.finish === 'hairline' ? 'font-normal' : 'font-medium'}`}>
          {couple.wanita}
        </p>
        <p style={{ fontFamily: theme.fonts.script }} className="text-lg leading-none opacity-90">
          &amp;
        </p>
        <p style={{ fontFamily: theme.fonts.heading }} className={`text-2xl leading-tight ${theme.finish === 'hairline' ? 'font-normal' : 'font-medium'}`}>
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
  // Tema berlapis "hairline" (Luxury) memakai garis rambut, bukan kotak berisi.
  const hair = theme.finish === 'hairline';
  const box = hair
    ? { borderColor: accent, borderRadius: 0 }
    : { borderColor: theme.colors.border, background: theme.colors.surface, borderRadius: theme.radius.card };
  const boxCls = hair ? 'w-full border-t px-1 pt-2.5' : 'w-full border p-2.5';
  const weight = hair ? 'font-normal' : 'font-medium';
  return (
    <div
      className="relative flex aspect-[9/16] w-full flex-col items-center gap-3 overflow-hidden px-4 pt-7 text-center"
      style={{ background: bg, backgroundImage: theme.assets.backgroundPatternCss, color: theme.colors.text, fontFamily: theme.fonts.body }}
    >
      <p style={{ fontFamily: theme.fonts.script, color: accent }} className="text-3xl leading-none">
        Save the Date
      </p>
      <div className={hair ? 'grid w-full grid-cols-4 divide-x' : 'grid w-full grid-cols-4 gap-1.5'} style={hair ? { borderColor: accent } : undefined}>
        {[
          ['32', 'Hari'],
          ['08', 'Jam'],
          ['15', 'Menit'],
          ['40', 'Detik'],
        ].map(([n, l]) => (
          <div
            key={l}
            className={hair ? 'py-1' : 'border py-1.5'}
            style={hair ? { borderColor: accent } : { borderColor: theme.colors.border, background: theme.colors.surface, borderRadius: theme.radius.badge === '9999px' ? '6px' : theme.radius.badge }}
          >
            <p style={{ fontFamily: theme.fonts.heading }} className={`text-base leading-none ${weight}`}>
              {n}
            </p>
            <p className={`mt-0.5 text-[7px] uppercase ${hair ? 'tracking-[0.2em]' : 'tracking-wider'}`} style={{ color: theme.colors.textMuted }}>
              {l}
            </p>
          </div>
        ))}
      </div>
      <div className={boxCls} style={box}>
        <p style={{ fontFamily: theme.fonts.heading, color: accent }} className={`text-sm ${weight}`}>
          Akad Nikah
        </p>
        <p className="mt-1 text-[9px] leading-snug" style={{ color: theme.colors.textMuted }}>
          Sabtu, 12 Desember 2026
          <br />
          08.00 – 10.00 WIB
        </p>
      </div>
      <div className={boxCls} style={box}>
        <p style={{ fontFamily: theme.fonts.heading, color: accent }} className={`text-sm ${weight}`}>
          Resepsi
        </p>
        <p className="mt-1 text-[9px] leading-snug" style={{ color: theme.colors.textMuted }}>
          11.00 – 14.00 WIB
        </p>
      </div>
      <span
        className={`mt-auto mb-6 px-4 py-1.5 ${hair ? 'border text-[7.5px]' : 'text-[9px] font-medium'}`}
        style={primaryButtonStyle(theme, accent)}
      >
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
/* Kartu desain                                                        */
/* ------------------------------------------------------------------ */

const EASE = 'ease-[cubic-bezier(.2,.8,.2,1)]';

/**
 * Panggung kartu: sampul besar di depan yang menembus tepi bawah seperti foto
 * produk, dua layar lain mengintip di belakang. Saat kartu disorot, layar depan
 * naik dan dua layar belakang membuka seperti kipas.
 */
const PhoneStage: React.FC<{ template: Template }> = ({ template }) => (
  <div className="absolute inset-0">
    {/* sorot cahaya di belakang layar depan */}
    <span
      aria-hidden="true"
      className="pointer-events-none absolute left-1/2 top-[8%] h-[85%] w-[70%] -translate-x-1/2 rounded-[50%] bg-white/45 blur-2xl"
    />
    <Phone
      className={`left-[12%] top-[20%] w-[29%] origin-bottom -rotate-[7deg] transition-transform duration-500 ${EASE} group-hover:-translate-x-[6%] group-hover:-rotate-[12deg]`}
    >
      <PhotoScreen template={template} />
    </Phone>
    <Phone
      className={`right-[12%] top-[20%] w-[29%] origin-bottom rotate-[7deg] transition-transform duration-500 ${EASE} group-hover:translate-x-[6%] group-hover:rotate-[12deg]`}
    >
      <DetailScreen template={template} />
    </Phone>
    <Phone
      className={`left-1/2 top-[9%] z-10 w-[41%] -translate-x-1/2 shadow-[0_30px_50px_-20px_rgba(43,26,17,0.55)] transition-transform duration-500 ${EASE} group-hover:-translate-y-[4%]`}
    >
      <ThemeMiniRender template={template} />
    </Phone>
  </div>
);

export const DesignCard: React.FC<{ template: Template; className?: string; rank?: number }> = ({ template, className = '', rank }) => {
  const swatches = template.warnaDominan.slice(0, 3);
  return (
    <article className={`group relative ${className}`}>
      <button
        type="button"
        onClick={() => openInNewTab(`/template/${template.slug}`)}
        className={`relative block aspect-[4/3] w-full overflow-hidden rounded-[22px] text-left outline-none ring-[#3B2418] ring-offset-2 transition-[transform,box-shadow] duration-500 ${EASE} group-hover:-translate-y-0.5 group-hover:shadow-[0_24px_40px_-24px_rgba(43,26,17,0.55)] focus-visible:ring-2`}
        style={{ background: 'linear-gradient(160deg, #FAF2E9 0%, #EBD5BF 55%, #DCBB9B 100%)' }}
        aria-label={`Lihat pratinjau ${template.nama}`}
      >
        <PhoneStage template={template} />

        {rank !== undefined && (
          <span className="absolute left-3.5 top-3.5 z-30 inline-flex items-baseline gap-1 rounded-full bg-[#2B1A11]/90 px-2.5 py-1 text-[#F7C9A3] backdrop-blur-sm">
            <span className="text-[10px] font-medium tracking-[0.12em] text-[#F7C9A3]/75">#</span>
            <span className="font-serif-elegant text-base font-medium italic leading-none">{rank}</span>
          </span>
        )}
        {rank === undefined && isBaru(template) && (
          <span className="absolute left-3.5 top-3.5 z-30 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-medium text-[#3B2418] backdrop-blur-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-[#D9773A]" /> Baru
          </span>
        )}
        {tampilkanLabel3D(template) && (
          <span
            className="absolute right-3.5 top-3.5 z-30 rounded-full bg-[#2B1A11]/85 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-[#F7C9A3] backdrop-blur-sm"
            title="Dilengkapi animasi 3D"
          >
            3D
          </span>
        )}

        {/* ajakan muncul saat kartu disorot (pointer) atau difokuskan (keyboard) */}
        <span
          className={`pointer-events-none absolute inset-x-0 bottom-4 z-30 flex justify-center opacity-0 translate-y-2 transition duration-300 ${EASE} group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100`}
        >
          <span className="inline-flex items-center gap-2 rounded-full bg-[#2B1A11] px-4 py-2 text-[13px] font-medium text-[#FDF3E8] shadow-[0_10px_24px_-10px_rgba(43,26,17,0.8)]">
            Lihat pratinjau <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </span>
      </button>

      <div className="mt-3.5 px-1">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-serif-elegant min-w-0 truncate text-[1.3rem] font-medium leading-tight text-[#2B1A11]">{template.nama}</h3>
          <span className="mt-0.5 shrink-0 rounded-full border border-[#E5D3C2] bg-white px-2.5 py-0.5 text-[11.5px] font-medium text-[#3B2418]">
            {PAKET_LABEL[template.paketMinimal]}
          </span>
        </div>
        <div className="mt-1.5 flex min-w-0 items-center gap-2 text-[12.5px] text-[#7A5B4E]">
          {swatches.length > 0 && (
            <span className="flex shrink-0 -space-x-1" aria-label="Palet warna">
              {swatches.map((c, i) => (
                <span key={i} className="h-3.5 w-3.5 rounded-full ring-2 ring-[#FFFDF9]" style={{ background: c }} />
              ))}
            </span>
          )}
          <span className="truncate">{template.kategori}</span>
          <span aria-hidden="true" className="text-[#D2BBAA]">
            ·
          </span>
          <span className="inline-flex shrink-0 items-center gap-1">
            <Heart className="h-3 w-3 fill-[#D9773A] text-[#D9773A]" aria-hidden="true" />
            {template.populer.toLocaleString('id-ID')} pasangan
          </span>
        </div>
      </div>
    </article>
  );
};

/* ------------------------------------------------------------------ */
/* Baris koleksi                                                       */
/* ------------------------------------------------------------------ */
/** Padding kiri sejajar konten max-w-7xl, tapi gulirannya tembus ke tepi layar. `--catalog-vw` = lebar area konten (di ruang pengguna, layar dikurangi sidebar). */
const GUTTER = 'pl-4 sm:pl-6 lg:pl-8 xl:pl-[calc((var(--catalog-vw,100vw)-80rem)/2+2rem)]';
const GUTTER_R = 'pr-4 sm:pr-6 lg:pr-8 xl:pr-[calc((var(--catalog-vw,100vw)-80rem)/2+2rem)]';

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
          <h2 id={id} className="type-elegant mt-1.5 text-[#2B1A11]">
            {title}
            <span className="ml-2 align-middle font-sans text-[13px] font-normal text-[#B2A091]">
              ({templates.length})
            </span>
          </h2>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {onSeeAll && (
            <button
              type="button"
              onClick={onSeeAll}
              className="tap-target mr-1 inline-flex items-center gap-1 text-[13px] font-medium text-[#3B2418] underline-offset-4 hover:underline"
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
        className={`flex snap-x snap-mandatory gap-5 overflow-x-auto pb-3 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${GUTTER} pr-4 scroll-pl-4 sm:scroll-pl-6 lg:scroll-pl-8 xl:scroll-pl-[calc((var(--catalog-vw,100vw)-80rem)/2+2rem)]`}
      >
        {templates.map((t, i) => (
          <DesignCard key={t.id} template={t} rank={ranked ? i + 1 : undefined} className="w-[255px] shrink-0 snap-start sm:w-[285px]" />
        ))}
      </div>
    </section>
  );
};

/* ------------------------------------------------------------------ */
/* Hero — judul tetap + kipas sampul undangan, satu desain per         */
/* kategori; desain unggulan berganti otomatis.                         */
/* ------------------------------------------------------------------ */
/** Jeda ganti desain otomatis di hero: 10 detik. */
const SLIDE_MS = 10 * 1000;

const VIBES = '"Great Vibes", cursive';
const BROWN = '#3B2418';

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

/** Kolase kanan: polaroid berenda, buku undangan linen, pena, dan bunga. */
const LoveCollage: React.FC<{ template: Template }> = ({ template }) => {
  const couple = getSampleCouple(template.themeSlug);
  const foto = couple.fotoSampul || couple.fotoWanita;
  return (
    // Ukuran isi memakai cqw (persen lebar kolase) agar proporsinya sama di HP & desktop.
    <div className="@container relative mx-auto aspect-[5/4] w-full max-w-[320px] sm:max-w-[440px] md:max-w-[540px]">
      {/* polaroid */}
      <div className="absolute right-[6%] top-[2%] w-[50%] rotate-[4deg] bg-white p-[1.85cqw] pb-[5.9cqw] shadow-[0_18px_34px_-18px_rgba(59,36,24,0.55)]">
        <div className="relative aspect-[4/5] overflow-hidden bg-[#F3E7E2]">
          {foto && <img src={foto} alt={`Foto contoh desain ${template.nama}`} loading="lazy" draggable={false} className="h-full w-full select-none object-cover" />}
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
        <p className="mt-[1.5cqw] truncate pl-[16%] pr-[2%] text-center text-[2.8cqw] leading-tight" style={{ fontFamily: VIBES, color: BROWN }}>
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
        <span className="text-[max(7px,1.7cqw)] font-medium uppercase tracking-[0.3em] text-[#8A5A3C]">The wedding of</span>
        <span className="mt-[1.5cqw] px-[2.2cqw] text-[5.9cqw] leading-[1.05]" style={{ fontFamily: VIBES, color: '#5A3524' }}>
          {couple.wanita}
          <br />&amp; {couple.pria}
        </span>
        <span className="mt-[2.2cqw] h-px w-[7.4cqw] bg-[#B98A6B]/50" />
        <span className="mt-[1.5cqw] max-w-[90%] truncate text-[max(7px,1.7cqw)] uppercase tracking-[0.24em] text-[#8A5A3C]">{template.nama}</span>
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

  const [dir, setDir] = useState<1 | -1>(1);
  const go = (step: 1 | -1) => {
    setDir(step);
    setIdx((i) => (i + step + n) % n);
  };

  // Tetap berganti otomatis walau "kurangi animasi" aktif di perangkat
  // (di Windows sering aktif); saat itu transisinya hanya pudar, tanpa geser.
  useEffect(() => {
    if (n < 2) return;
    const id = window.setTimeout(() => go(1), SLIDE_MS);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, n]);

  if (n === 0) return null;
  const t = templates[Math.min(idx, n - 1)];

  return (
    <section
      className="relative overflow-hidden bg-[#FFFDF9]"
      aria-roledescription="carousel"
      aria-label="Desain unggulan"
    >
      <div className="relative mx-auto grid max-w-7xl items-center gap-5 px-4 pb-8 pt-4 sm:gap-8 sm:px-6 sm:pb-12 sm:pt-8 md:grid-cols-[1.2fr_1fr] md:gap-10 md:pb-16 md:pt-14 lg:px-8">
        {/* ---------- kiri: judul berulang ---------- */}
        <div className="relative order-2 text-center md:order-1 md:text-left">
          {/* Ukuran & huruf judul disamakan dengan hero landing page. */}
          <h1 className="font-serif-elegant text-[1.5rem] font-medium leading-[1.18] tracking-[-0.01em] text-[#2B1A11] sm:text-[1.75rem] lg:text-[2rem]">
            <span className="block whitespace-nowrap">
              Dirangkai <em className="italic text-[#D9773A]">dengan cinta,</em>
            </span>
            <span className="block whitespace-nowrap">
              Dikirim <em className="italic text-[#D9773A]">untuk cinta</em>
            </span>
          </h1>

          {/* Kategori + nama desain yang sedang tampil, berganti tiap slide */}
          <AnimatePresence mode="wait">
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.4 }}
              className="mt-4 sm:mt-6"
            >
              <p className="flex items-center justify-center gap-2 text-[10.5px] md:justify-start font-medium uppercase tracking-[0.26em] text-[#C4652A]">
                <span className="h-px w-6 bg-[#D9773A]" aria-hidden="true" />
                {t.kategori}
              </p>
              <p className="font-serif-elegant mt-1.5 text-[1.2rem] font-medium italic leading-tight text-[#2B1A11]">
                {t.nama}
              </p>
            </motion.div>
          </AnimatePresence>

          <div className="mx-auto mt-5 grid max-w-sm grid-cols-2 gap-2.5 sm:mt-6 md:mx-0 md:flex md:max-w-none md:flex-wrap md:items-center md:gap-3">
            <button
              type="button"
              onClick={() => openInNewTab(`/template/${t.slug}`)}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#3B2418] px-4 py-2.5 sm:px-6 text-[13px] font-medium text-[#FCF6EE] transition-colors hover:bg-[#2E1C12]"
            >
              Lihat pratinjau <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onInfo(t)}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-full border border-[#EBE0D3] bg-white px-4 py-2.5 sm:px-6 text-[13px] font-medium text-[#3B2418] transition-colors hover:bg-[#FCEBDD]"
            >
              <Info className="h-3.5 w-3.5" /> Detail desain
            </button>
          </div>
        </div>

        {/* ---------- kanan: kolase, bisa digeser ke kiri/kanan ---------- */}
        <div
          className="relative order-1 cursor-grab touch-pan-y active:cursor-grabbing md:order-2"
          tabIndex={0}
          aria-label="Geser untuk melihat desain lain"
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') go(1);
            if (e.key === 'ArrowLeft') go(-1);
          }}
        >
          <AnimatePresence mode="wait" custom={dir}>
            <motion.div
              key={t.id}
              custom={dir}
              variants={{
                enter: (d: number) => ({ opacity: 0, x: reduced ? 0 : d * 40 }),
                show: { opacity: 1, x: 0 },
                exit: (d: number) => ({ opacity: 0, x: reduced ? 0 : d * -40 }),
              }}
              initial="enter"
              animate="show"
              exit="exit"
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              drag={n > 1 ? 'x' : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.25}
              onDragEnd={(_, info) => {
                if (info.offset.x < -50 || info.velocity.x < -400) go(1);
                else if (info.offset.x > 50 || info.velocity.x > 400) go(-1);
              }}
            >
              <LoveCollage template={t} />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};
