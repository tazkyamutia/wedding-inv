export interface PricingPackage {
  id: string;
  name: string;
  tagline: string;
  price: number;
  originalPrice: number;
  period: string;
  isPopular?: boolean;
  badge?: string;
  features: { text: string; included: boolean }[];
  ctaText: string;
}

export const PRICING_PACKAGES: PricingPackage[] = [
  {
    id: 'basic',
    name: 'Basic',
    tagline: 'Pilihan hemat untuk perayaan intim keluarga dan sahabat dekat',
    price: 99000,
    originalPrice: 199000,
    period: 'sekali bayar',
    features: [
      { text: 'Masa aktif undangan 3 bulan', included: true },
      { text: 'Hingga 150 nama tamu personal', included: true },
      { text: 'Formulir RSVP standar', included: true },
      { text: 'Amplop digital (1 rekening bank)', included: true },
      { text: 'Galeri foto (maks. 6 foto)', included: true },
      { text: 'Peta lokasi Google Maps terintegrasi', included: true },
      { text: 'Hitung mundur hari H', included: true },
      { text: 'Pilihan musik latar bebas', included: false },
      { text: 'Kirim personal via WhatsApp sekali klik', included: false },
      { text: 'QR Code Check-in kehadiran di venue', included: false },
    ],
    ctaText: 'Pilih Paket Basic',
  },
  {
    id: 'premium',
    name: 'Premium',
    tagline: 'Paling diminati calon pengantin! Fitur lengkap tanpa batasan',
    price: 189000,
    originalPrice: 349000,
    period: 'sekali bayar',
    isPopular: true,
    badge: 'Paling Populer & Rekomendasi',
    features: [
      { text: 'Masa aktif undangan 1 tahun penuh', included: true },
      { text: 'Bebas sebar ke ribuan tamu tanpa batas', included: true },
      { text: 'Kirim personal via WhatsApp otomatis', included: true },
      { text: 'Formulir RSVP interaktif & rekap Excel', included: true },
      { text: 'Amplop digital (banyak bank + QRIS)', included: true },
      { text: 'Galeri foto & video prewedding (20 item)', included: true },
      { text: 'Timeline Love Story & ucapan doa', included: true },
      { text: 'Katalog musik latar romantis lengkap', included: true },
      { text: 'Panduan dresscode & protokol acara', included: true },
      { text: 'QR Code Check-in kehadiran di venue', included: false },
    ],
    ctaText: 'Pilih Paket Premium',
  },
  {
    id: 'eksklusif',
    name: 'Eksklusif',
    tagline: 'Paket terlengkap dengan dukungan VIP dan fitur resepsi modern',
    price: 349000,
    originalPrice: 599000,
    period: 'sekali bayar',
    features: [
      { text: 'Masa aktif undangan selamanya (arsip digital)', included: true },
      { text: 'Bebas sebar tamu unlimited', included: true },
      { text: 'Semua fitur paket Premium', included: true },
      { text: 'Buku Tamu Digital & QR Check-in di meja penerima tamu', included: true },
      { text: 'Custom link / subdomain unik nama mempelai', included: true },
      { text: 'Template filter Instagram Story bertema senada', included: true },
      { text: 'Bebas watermark brand Undangin', included: true },
      { text: 'Pendampingan input data oleh tim desainer VIP', included: true },
      { text: 'Revisi minor tanpa batas hingga hari H', included: true },
      { text: 'Dukungan WhatsApp Prioritas 24/7', included: true },
    ],
    ctaText: 'Pilih Paket Eksklusif',
  },
];
