import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { RotateCcw, Search, X } from 'lucide-react';
import { startInvitationPath } from '../lib/flow';
import { PlanTier, Template, TemplateCategory } from '../types';
import { dataLayer } from '../lib/dataLayer';
import { Button, Modal, Skeleton } from '../components/ui';
import { DesignCard, DesignRow, HeroShowcase, PAKET_LABEL, PhoneTrio, openInNewTab } from '../components/marketing/DesignShowcase';

const KATEGORI_LIST: Array<'Semua' | TemplateCategory> = [
  'Semua',
  'Adat Nusantara',
  'Minimalis',
  'Floral & Elegan',
  'Luxury',
  'Vintage',
  'Animasi & Game',
];

/** Judul baris per kategori pada mode jelajah. */
const ROW_TITLE: Record<TemplateCategory, string> = {
  'Adat Nusantara': 'Adat & tradisional',
  Minimalis: 'Minimalis',
  'Floral & Elegan': 'Floral & elegan',
  Luxury: 'Mewah & luxury',
  Vintage: 'Vintage & klasik',
  'Animasi & Game': 'Animasi, 3D & game',
};

/** Luminansi kasar warna hex (0 gelap – 1 terang). */
const lum = (hex = '#FFFFFF') => {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h.slice(0, 6), 16);
  return ((n >> 16) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114) / 255;
};
const ISLAMI = /islam|syar|muslim|masjid|assalamu|bismillah|walimah|ar-rum/i;

interface Facet {
  id: string;
  label: string;
  test: (t: Template) => boolean;
}

/**
 * Chip gaya — satu chip per gaya, tanpa tumpang-tindih (Floral ≠ Mewah,
 * tanpa chip "3D" karena hampir semua desain punya efek 3D). Sebagian dari
 * kategori, sebagian diturunkan dari data template.
 */
const FACETS: Facet[] = [
  { id: 'semua', label: 'Semua', test: () => true },
  { id: 'adat', label: 'Adat', test: (t) => t.kategori === 'Adat Nusantara' },
  { id: 'minimalis', label: 'Minimalis', test: (t) => t.kategori === 'Minimalis' },
  { id: 'floral', label: 'Floral', test: (t) => t.kategori === 'Floral & Elegan' },
  { id: 'mewah', label: 'Mewah', test: (t) => t.kategori === 'Luxury' },
  { id: 'vintage', label: 'Vintage', test: (t) => t.kategori === 'Vintage' },
  { id: 'islami', label: 'Islami', test: (t) => ISLAMI.test(`${t.nama} ${t.deskripsi || ''} ${t.fitur.join(' ')}`) },
  { id: 'animasi-3d', label: 'Animasi & Game', test: (t) => t.kategori === 'Animasi & Game' },
  { id: 'gelap', label: 'Gelap', test: (t) => lum(t.warnaDominan[0]) < 0.35 },
];

/** Kategori → chip gaya, untuk tombol "Lihat semua" di tiap baris. */
const KATEGORI_TO_FACET: Record<TemplateCategory, string> = {
  'Adat Nusantara': 'adat',
  Minimalis: 'minimalis',
  'Floral & Elegan': 'floral',
  Luxury: 'mewah',
  Vintage: 'vintage',
  'Animasi & Game': 'animasi-3d',
};

/** Tab gaya: teks saja, garis apricot di bawah untuk yang aktif. */
const tab = (active: boolean) =>
  [
    'relative inline-flex h-full shrink-0 items-center whitespace-nowrap text-[13px] tracking-[0.02em] transition-colors',
    "after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:rounded-full after:bg-[#D9773A] after:transition-transform after:content-['']",
    active ? 'font-medium text-[#2B1A11] after:scale-x-100' : 'text-[#8A7565] after:scale-x-0 hover:text-[#2B1A11]',
  ].join(' ');

const PAKET_OPTIONS = [
  { label: 'Semua paket', value: 'all' },
  { label: 'Basic', value: 'basic' },
  { label: 'Premium', value: 'premium' },
  { label: 'Eksklusif', value: 'eksklusif' },
];

function matchesColorGroup(warnaDominan: string[], groupId: string): boolean {
  if (!groupId || groupId === 'all') return true;
  const joined = warnaDominan.join(' ').toUpperCase();
  switch (groupId) {
    case 'ivory':
      return joined.includes('#FBF7F2') || joined.includes('#F4EFEA') || joined.includes('#FAF8F5');
    case 'rose':
      return joined.includes('#B8665A') || joined.includes('#F7EAE8') || joined.includes('#9E7B66');
    case 'sage':
      return joined.includes('#7C8F7A') || joined.includes('#EDF1EC') || joined.includes('#E8F0E6');
    case 'gold':
      return joined.includes('#D9773A') || joined.includes('#8C6239');
    case 'dark':
      return joined.includes('#1E1B18') || joined.includes('#5C1D24') || warnaDominan[0] === '#2B2320';
    default:
      return true;
  }
}

/** `embedded`: tampil di dalam ruang pengguna (header 64px), bukan di halaman publik. */
export const CatalogPage: React.FC<{ embedded?: boolean }> = ({ embedded = false }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const qParam = searchParams.get('q') || '';
  const kategoriParam = searchParams.get('kategori') || 'Semua';
  const gayaParam = searchParams.get('gaya') || 'semua';
  const paketParam = searchParams.get('paket') || 'all';
  const warnaParam = searchParams.get('warna') || 'all';
  const tigaDParam = searchParams.get('tigaD') === '1';
  const urutParam = searchParams.get('urut') || 'populer';

  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<Template | null>(null);

  const loadTemplates = async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await dataLayer.getTemplates();
      setTemplates(list.filter((t) => t.aktif));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat daftar template undangan.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTemplates();
  }, []);

  const updateFilter = (key: string, value: string | boolean) => {
    const next = new URLSearchParams(searchParams);
    if (value === '' || value === 'all' || value === 'Semua' || value === 'semua' || value === false || (key === 'urut' && value === 'populer')) {
      next.delete(key);
    } else {
      next.set(key, typeof value === 'boolean' ? '1' : value);
    }
    setSearchParams(next, { replace: true });
  };

  const handleResetFilters = () => setSearchParams(new URLSearchParams(), { replace: true });

  const byPopular = useMemo(() => [...templates].sort((a, b) => b.populer - a.populer), [templates]);

  const filteredTemplates = useMemo(() => {
    const query = qParam.trim().toLowerCase();
    const filtered = templates.filter((t) => {
      if (query) {
        const hay = `${t.nama} ${t.kategori} ${t.deskripsi || ''} ${t.fitur.join(' ')}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      if (kategoriParam !== 'Semua' && t.kategori !== kategoriParam) return false;
      const facet = FACETS.find((f) => f.id === gayaParam);
      if (facet && !facet.test(t)) return false;
      if (paketParam !== 'all' && t.paketMinimal !== (paketParam as PlanTier)) return false;
      if (tigaDParam && !t.punya3D) return false;
      if (!matchesColorGroup(t.warnaDominan, warnaParam)) return false;
      return true;
    });
    return [...filtered].sort((a, b) =>
      urutParam === 'terbaru' ? new Date(b.dibuatPada).getTime() - new Date(a.dibuatPada).getTime() : b.populer - a.populer
    );
  }, [templates, qParam, kategoriParam, gayaParam, paketParam, warnaParam, tigaDParam, urutParam]);

  // Chip tanpa desain sama sekali disembunyikan (mis. Islami bila belum ada tema islami).
  const visibleFacets = useMemo(() => FACETS.filter((f) => f.id === 'semua' || templates.some(f.test)), [templates]);

  // Urutan sengaja tidak dihitung sebagai filter: mode jelajah tetap tampil.
  const hasActiveFilter =
    qParam !== '' || kategoriParam !== 'Semua' || gayaParam !== 'semua' || paketParam !== 'all' || warnaParam !== 'all' || tigaDParam;

  // Unggulan carousel: satu desain terpopuler per kategori (3D didahulukan).
  const featured = useMemo(() => {
    const ranked = [...templates].sort((a, b) => Number(b.punya3D) - Number(a.punya3D) || b.populer - a.populer);
    return (KATEGORI_LIST.filter((k) => k !== 'Semua') as TemplateCategory[])
      .map((k) => ranked.find((t) => t.kategori === k))
      .filter((t): t is Template => Boolean(t));
  }, [templates]);
  const terbaru = useMemo(
    () => [...templates].sort((a, b) => new Date(b.dibuatPada).getTime() - new Date(a.dibuatPada).getTime()).slice(0, 10),
    [templates]
  );

  return (
    <div className={`relative pb-16 ${embedded ? 'catalog-embedded' : ''}`}>
      {loading ? (
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:px-6 md:grid-cols-2 lg:px-8">
          <div className="space-y-4">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-16 w-64" />
            <Skeleton className="h-12 w-full" />
          </div>
          <Skeleton className="aspect-[4/3] w-full rounded-3xl" />
        </div>
      ) : (
        <HeroShowcase templates={featured} onInfo={setInfo} />
      )}

      {/* ================= Bar filter (sticky mulai layar sm) =================
          Satu baris di desktop: tab gaya (bisa digeser) di kiri, cari di kanan.
          Di HP: cari di atas, tab gaya di bawah. */}
      <div className={`relative z-30 border-y border-[#EFE6DC] bg-[#FFFDF9]/95 backdrop-blur-md sm:sticky ${embedded ? 'sm:top-16' : 'sm:top-[72px]'}`}>
        <div className="mx-auto flex max-w-7xl flex-col px-4 sm:px-6 md:h-14 md:flex-row md:items-stretch md:gap-8 lg:px-8">
          <label className="relative order-1 mt-3 block md:order-2 md:mt-0 md:flex md:w-64 md:shrink-0 md:items-center">
            <Search className="pointer-events-none absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A7565]" aria-hidden="true" />
            <input
              type="search"
              value={qParam}
              onChange={(e) => updateFilter('q', e.target.value)}
              placeholder="Cari tema, adat, atau warna"
              aria-label="Cari desain"
              className="h-10 w-full border-0 border-b border-transparent bg-transparent pl-6 pr-7 text-[13px] text-[#2B1A11] outline-none transition-colors placeholder:text-[#B2A091] focus:border-[#D9773A] [&::-webkit-search-cancel-button]:hidden"
            />
            {qParam && (
              <button
                type="button"
                onClick={() => updateFilter('q', '')}
                className="absolute right-0 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full text-[#7A6455] hover:bg-[#FCEBDD]"
                aria-label="Hapus pencarian"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </label>

          {/* Tab gaya. Ujung kanan memudar di layar kecil agar terlihat bisa digeser. */}
          <div className="relative order-2 -mx-4 h-12 min-w-0 sm:-mx-6 md:order-1 md:mx-0 md:h-auto md:flex-1">
            <div
              className="flex h-full items-stretch gap-7 overflow-x-auto px-4 [scrollbar-width:none] sm:px-6 md:px-0 [&::-webkit-scrollbar]:hidden [mask-image:linear-gradient(90deg,#000_calc(100%-40px),transparent)] lg:[mask-image:none]"
              role="group"
              aria-label="Saring gaya"
            >
              {visibleFacets.map((f) => {
                const active = gayaParam === f.id;
                return (
                  <button key={f.id} type="button" onClick={() => updateFilter('gaya', f.id)} aria-pressed={active} className={tab(active)}>
                    {f.label}
                  </button>
                );
              })}
              <span className="w-4 shrink-0 lg:hidden" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>

      {/* ================= Konten ================= */}
      <div className="mt-8">
        {error ? (
          <div className="mx-auto max-w-xl space-y-4 rounded-3xl border border-[#EBE0D3] bg-white p-12 text-center">
            <p className="text-sm text-red-700">{error}</p>
            <Button variant="outline" onClick={loadTemplates}>
              Coba Lagi
            </Button>
          </div>
        ) : loading ? (
          <div className="flex gap-4 overflow-hidden px-4 sm:px-6 lg:px-8">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="w-[290px] shrink-0 space-y-2">
                <Skeleton className="aspect-[3/2] w-full rounded-2xl" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            ))}
          </div>
        ) : hasActiveFilter ? (
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-4 flex items-center justify-between gap-3">
              <p className="text-sm text-[#7A6455]">
                <strong className="text-[#2B1A11]">{filteredTemplates.length}</strong> desain ditemukan
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#3B2418] hover:underline"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset filter
              </button>
            </div>
            {filteredTemplates.length === 0 ? (
              <div className="space-y-3 rounded-3xl border border-[#EBE0D3] bg-white p-12 text-center">
                <h2 className="type-elegant text-[#2B1A11]">Belum ada desain yang cocok</h2>
                <p className="mx-auto max-w-md text-sm text-[#7A6455]">Coba kata kunci lain atau longgarkan filter.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-x-4 gap-y-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filteredTemplates.map((t) => (
                  <DesignCard key={t.id} template={t} />
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-14">
            <DesignRow id="row-top" eyebrow="Peringkat pekan ini" title="Paling dipilih pasangan" templates={byPopular.slice(0, 10)} ranked />
            <DesignRow id="row-baru" eyebrow="Baru dari atelier" title="Rilisan terbaru" templates={terbaru} onSeeAll={() => updateFilter('urut', 'terbaru')} />
            {(KATEGORI_LIST.filter((k) => k !== 'Semua') as TemplateCategory[]).map((k, i) => (
              <DesignRow
                key={k}
                id={`row-${i}`}
                eyebrow={`Koleksi ${String(i + 1).padStart(2, '0')}`}
                title={ROW_TITLE[k]}
                templates={byPopular.filter((t) => t.kategori === k)}
                onSeeAll={() => updateFilter('gaya', KATEGORI_TO_FACET[k])}
              />
            ))}
          </div>
        )}
      </div>

      {/* ================= Info desain ================= */}
      <Modal open={!!info} onClose={() => setInfo(null)} judul={info?.nama} ukuran="md">
        {info && (
          <div className="space-y-4">
            <div className="relative aspect-[3/2] w-full overflow-hidden rounded-2xl" style={{ background: `linear-gradient(160deg, ${info.warnaDominan[0]} 0%, #E9E3DE 100%)` }}>
              <PhoneTrio template={info} />
            </div>
            <p className="text-sm text-[#7A6455]">
              {info.kategori} · Paket {PAKET_LABEL[info.paketMinimal]} · {info.populer} pasangan
            </p>
            {info.deskripsi && <p className="text-sm leading-relaxed text-[#2B1A11]">{info.deskripsi}</p>}
            <ul className="flex flex-wrap gap-2">
              {info.fitur.map((f) => (
                <li key={f} className="rounded-full bg-[#FBEFF2] px-3 py-1 text-xs font-medium text-[#3B2418]">
                  {f}
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-2 pt-1">
              <Button onClick={() => openInNewTab(`/template/${info.slug}`)}>Coba langsung</Button>
              <Button
                variant="outline"
                onClick={() => navigate(startInvitationPath(info.slug))}
              >
                Pakai template
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
