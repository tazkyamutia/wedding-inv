export interface PricingFeature {
  text: string;
  included: boolean;
  highlight?: boolean;
  tag?: string;
}

export interface PricingPackage {
  id: string;
  name: string;
  tagline: string;
  price: number;
  originalPrice: number;
  period: string;
  isPopular?: boolean;
  badge?: string;
  features: PricingFeature[];
  ctaText: string;
}

export const PRICING_PACKAGES: PricingPackage[] = [
  {
    id: 'basic',
    name: 'Basic',
    tagline: 'Akad & perayaan intim keluarga',
    price: 99000,
    originalPrice: 199000,
    period: 'sekali bayar',
    features: [
      { text: 'Masa aktif undangan 3 bulan', included: true },
      { text: 'Hingga 150 nama tamu personal', included: true },
      { text: 'Formulir RSVP & ucapan doa', included: true },
      { text: 'Amplop digital (1 rekening bank)', included: true },
      { text: 'Galeri foto & peta Google Maps', included: true },
      { text: 'Panduan kilat & CS WhatsApp', included: true },
    ],
    ctaText: 'Pilih Basic',
  },
  {
    id: 'premium',
    name: 'Premium',
    tagline: 'Pilihan favorit calon pengantin',
    price: 189000,
    originalPrice: 349000,
    period: 'sekali bayar',
    isPopular: true,
    badge: 'Rekomendasi',
    features: [
      { text: 'Masa aktif undangan 1 tahun', included: true, highlight: true },
      { text: 'Tamu & sebar WhatsApp tanpa batas', included: true, highlight: true, tag: 'Favorit' },
      { text: 'RSVP interaktif & ekspor Excel', included: true },
      { text: 'Amplop digital (multi-rekening & QRIS)', included: true },
      { text: 'Galeri foto, video & Love Story', included: true },
      { text: 'Musik latar piano akustik pilihan', included: true },
    ],
    ctaText: 'Pilih Rekomendasi',
  },
  {
    id: 'eksklusif',
    name: 'Eksklusif',
    tagline: 'Fitur VIP & buku tamu digital',
    price: 349000,
    originalPrice: 599000,
    period: 'sekali bayar',
    badge: 'Mahakarya VIP',
    features: [
      { text: 'Masa aktif selamanya (arsip digital)', included: true, highlight: true },
      { text: 'Semua fitur paket Premium', included: true },
      { text: 'Buku Tamu Digital & QR Check-in venue', included: true, highlight: true, tag: 'VIP Venue' },
      { text: 'Custom link / subdomain nama mempelai', included: true },
      { text: 'Bebas watermark brand Sakralin', included: true },
      { text: 'Dukungan prioritas tim desainer', included: true },
    ],
    ctaText: 'Pilih Eksklusif',
  },
];
