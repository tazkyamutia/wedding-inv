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

// Data paket kini dibaca dari server (lib/planCards.ts); jangan menulis harga/fitur paket di sini.
