import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { RotateCcw, Search, Sparkles } from 'lucide-react';
import { PlanTier, Template, TemplateCategory } from '../types';
import { FILTER_COLOR_SWATCHES } from '../data/marketingContent';
import { dataLayer } from '../lib/dataLayer';
import { Button, Input, Select, Skeleton } from '../components/ui';
import { TemplateCard } from '../components/marketing/TemplateCard';
import { Ornament } from '../legacy/components/Reveal';

const KATEGORI_LIST: Array<'Semua' | TemplateCategory> = [
  'Semua',
  'Minimalis',
  'Floral & Elegan',
  'Vintage',
  'Adat Nusantara',
  'Luxury',
  'Animasi & Game',
];

const PAKET_OPTIONS = [
  { label: 'Semua Paket', value: 'all' },
  { label: 'Paket Basic', value: 'basic' },
  { label: 'Paket Premium', value: 'premium' },
  { label: 'Paket Eksklusif', value: 'eksklusif' },
];

const URUTAN_OPTIONS = [
  { label: 'Terpopuler', value: 'populer' },
  { label: 'Terbaru', value: 'terbaru' },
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
      return joined.includes('#C9A66B') || joined.includes('#8C6239');
    case 'dark':
      return joined.includes('#1E1B18') || joined.includes('#5C1D24') || warnaDominan[0] === '#2B2320';
    default:
      return true;
  }
}

export const CatalogPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const qParam = searchParams.get('q') || '';
  const kategoriParam = searchParams.get('kategori') || 'Semua';
  const paketParam = searchParams.get('paket') || 'all';
  const warnaParam = searchParams.get('warna') || 'all';
  const tigaDParam = searchParams.get('tigaD') === '1';
  const urutParam = searchParams.get('urut') || 'populer';

  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadTemplates = async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await dataLayer.getTemplates();
      setTemplates(list.filter((t) => t.aktif));
    } catch {
      setError('Gagal memuat daftar template undangan.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTemplates();
  }, []);

  const updateFilter = (key: string, value: string | boolean) => {
    const next = new URLSearchParams(searchParams);
    if (
      value === '' ||
      value === 'all' ||
      value === 'Semua' ||
      value === false ||
      (key === 'urut' && value === 'populer')
    ) {
      next.delete(key);
    } else {
      next.set(key, typeof value === 'boolean' ? '1' : value);
    }
    setSearchParams(next, { replace: true });
  };

  const handleResetFilters = () => {
    setSearchParams(new URLSearchParams(), { replace: true });
  };

  const filteredTemplates = useMemo(() => {
    const query = qParam.trim().toLowerCase();

    const filtered = templates.filter((t) => {
      if (query) {
        const hay = `${t.nama} ${t.kategori} ${t.deskripsi || ''} ${t.fitur.join(' ')}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      if (kategoriParam !== 'Semua' && t.kategori !== kategoriParam) return false;
      if (paketParam !== 'all' && t.paketMinimal !== (paketParam as PlanTier)) return false;
      if (tigaDParam && !t.punya3D) return false;
      if (!matchesColorGroup(t.warnaDominan, warnaParam)) return false;
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (urutParam === 'terbaru') {
        return new Date(b.dibuatPada).getTime() - new Date(a.dibuatPada).getTime();
      }
      return b.populer - a.populer;
    });
  }, [templates, qParam, kategoriParam, paketParam, warnaParam, tigaDParam, urutParam]);

  const hasActiveFilter =
    qParam !== '' ||
    kategoriParam !== 'Semua' ||
    paketParam !== 'all' ||
    warnaParam !== 'all' ||
    tigaDParam ||
    urutParam !== 'populer';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10 relative">
      {/* Judul */}
      <div className="text-center space-y-3 pt-2">
        <Ornament />
        <h1 className="type-elegant text-[#300715]">Katalog Desain</h1>
        <p className="type-lead text-[#784453]">Pratinjau langsung sebelum memilih.</p>
      </div>

      {/* Filter & Search Panel */}
      <div className="space-y-5">
        {/* Top Row: Responsive Search, Paket, Sort, 3D Toggle */}
        <div className="grid grid-cols-2 md:grid-cols-12 gap-3 sm:gap-4 items-center">
          <div className="col-span-2 md:col-span-5">
            <Input
              aria-label="Cari nama atau kategori tema"
              placeholder="Cari tema..."
              value={qParam}
              onChange={(e) => updateFilter('q', e.target.value)}
              leftAddon={<Search className="w-4 h-4 text-[#850F37]" />}
            />
          </div>

          <div className="col-span-1 md:col-span-3">
            <Select
              aria-label="Filter berdasarkan paket"
              options={PAKET_OPTIONS}
              value={paketParam}
              onChange={(e) => updateFilter('paket', e.target.value)}
            />
          </div>

          <div className="col-span-1 md:col-span-2">
            <Select
              aria-label="Urutkan template"
              options={URUTAN_OPTIONS}
              value={urutParam}
              onChange={(e) => updateFilter('urut', e.target.value)}
            />
          </div>

          <div className="col-span-2 md:col-span-2 flex items-center">
            <button
              type="button"
              aria-pressed={tigaDParam}
              onClick={() => updateFilter('tigaD', !tigaDParam)}
              className={[
                'w-full min-h-[44px] px-3.5 py-2 rounded-full text-xs font-medium border flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0',
                tigaDParam
                  ? 'bg-[#850F37] border-[#850F37] text-[#FFF9E8]'
                  : 'bg-[#FFFDF9] border-[#F5D9E5] text-[#784453] hover:text-[#850F37] hover:border-[#850F37]/40',
              ].join(' ')}
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Efek 3D</span>
            </button>
          </div>
        </div>

        {/* Category Horizontal Scroll Filter Bar */}
        <div className="flex items-center md:justify-center gap-6 overflow-x-auto -mx-1 px-1 border-b border-[#F5D9E5]/80 scrollbar-none [scrollbar-width:none] [-ms-overflow-style:none]">
          {KATEGORI_LIST.map((kat) => {
            const active = kategoriParam === kat;
            return (
              <button
                key={kat}
                type="button"
                onClick={() => updateFilter('kategori', kat)}
                className={[
                  'min-h-[40px] -mb-px py-2 text-[13px] border-b transition-colors whitespace-nowrap shrink-0 cursor-pointer',
                  active
                    ? 'border-[#850F37] text-[#850F37]'
                    : 'border-transparent text-[#784453] hover:text-[#850F37]',
                ].join(' ')}
              >
                {kat}
              </button>
            );
          })}
        </div>

        {/* Bottom Row: Dominant Color Swatches + Result Count + Reset */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-[#784453] mr-1">Palet</span>
            {FILTER_COLOR_SWATCHES.map((swatch) => {
              const active = warnaParam === swatch.id;
              return (
                <button
                  key={swatch.id}
                  type="button"
                  onClick={() => updateFilter('warna', swatch.id)}
                  className={[
                    'min-h-[32px] px-3 py-1 rounded-full text-xs flex items-center gap-1.5 border transition-colors cursor-pointer whitespace-nowrap shrink-0',
                    active
                      ? 'border-[#850F37] bg-[#FFF5F0] text-[#850F37]'
                      : 'border-[#F5D9E5] bg-[#FFFDF9] text-[#784453] hover:text-[#300715]',
                  ].join(' ')}
                >
                  {swatch.id !== 'all' && (
                    <span
                      style={{ backgroundColor: swatch.hex }}
                      className="w-2.5 h-2.5 rounded-full border border-black/15 shrink-0"
                    />
                  )}
                  <span>{swatch.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3 pt-1 sm:pt-0">
            <span className="text-xs text-[#784453] tabular-nums">
              {filteredTemplates.length} tema
            </span>
            {hasActiveFilter && (
              <Button
                size="sm"
                variant="ghost"
                onClick={handleResetFilters}
                className="text-[#850F37] hover:bg-[#FFF5F0] text-xs py-1"
                leftIcon={<RotateCcw className="w-3.5 h-3.5 text-[#850F37]" />}
              >
                Reset Filter
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Results Grid (2 columns mobile, 3-4 desktop) */}
      {error ? (
        <div className="rounded-3xl bg-[#FFFFFF] border border-[#F5D9E5] p-12 text-center space-y-4 shadow-xs">
          <p className="text-sm text-red-700">{error}</p>
          <Button variant="outline" onClick={loadTemplates}>
            Coba Lagi
          </Button>
        </div>
      ) : loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-7">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="rounded-2xl bg-[#FFFFFF] border border-[#F5D9E5] p-3 space-y-3 shadow-xs"
            >
              <Skeleton className="aspect-[3/4] w-full rounded-xl" />
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-5 w-1/2" />
            </div>
          ))}
        </div>
      ) : filteredTemplates.length === 0 ? (
        <div className="rounded-3xl bg-[#FFFFFF] border border-[#F5D9E5] p-12 text-center space-y-3 shadow-xs">
          <h2 className="type-section text-[#300715]">
            Tidak ada tema yang cocok
          </h2>
          <Button
            variant="outline"
            onClick={handleResetFilters}
            leftIcon={<RotateCcw className="w-4 h-4" />}
          >
            Reset Filter
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-7">
          {filteredTemplates.map((tpl) => (
            <TemplateCard key={tpl.id} template={tpl} mode="catalog" />
          ))}
        </div>
      )}
    </div>
  );
};
