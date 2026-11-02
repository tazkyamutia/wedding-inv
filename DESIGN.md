---
name: Undangin Atelier
description: Atelier Undangan Pernikahan Digital Eksklusif Berestetika Editorial Haute Couture
colors:
  primary: "#850F37"
  primary-dark: "#5E0824"
  primary-hover: "#700C2E"
  secondary: "#E7627D"
  accent-soft: "#FDBEC0"
  lilac-blush: "#F5D9E5"
  neutral-bg: "#FFF9E8"
  surface: "#FFFFFF"
  surface-warm: "#FFFDF9"
  text-ink: "#300715"
  text-muted: "#784453"
  border-warm: "#F5D9E5"
  gold-soft: "#C9A66B"
typography:
  display:
    fontFamily: "Playfair Display, Georgia, serif"
    fontSize: "3rem"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  script:
    fontFamily: "Great Vibes, Dancing Script, cursive"
    fontSize: "2.25rem"
    fontWeight: 400
    lineHeight: 1.2
  serif:
    fontFamily: "Cormorant Garamond, Georgia, serif"
    fontSize: "1.25rem"
    fontWeight: 400
    lineHeight: 1.6
  body:
    fontFamily: "Plus Jakarta Sans, Inter, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Plus Jakarta Sans, Inter, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "0.08em"
rounded:
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  xxl: "48px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.neutral-bg}"
    rounded: "{rounded.lg}"
    padding: "10px 20px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-secondary:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.neutral-bg}"
    rounded: "{rounded.lg}"
    padding: "10px 20px"
    height: "44px"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-ink}"
    rounded: "{rounded.xl}"
    padding: "20px 24px"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-ink}"
    rounded: "{rounded.md}"
    padding: "10px 16px"
    height: "44px"
---

# Design System: Undangin Atelier

## Overview

**Creative North Star: "The Haute-Couture Wedding Atelier"**

Undangin Atelier adalah bahasa visual undangan pernikahan digital yang memadukan keanggunan majalah editorial mode busana mewah (*haute-couture wedding salon*) dengan kehangatan tradisi pernikahan nusantara. Setiap elemen didesain untuk menghadirkan rasa eksklusif, tenang, dan bebas dari kebisingan iklan komersial.

Komposisi visual mengutamakan tipografi berkarakter (perpaduan serif monumental Playfair Display, kaligrafi anggun Great Vibes, dan sans-serif geometris Plus Jakarta Sans), bidang ruang bernapas yang leluasa, serta aksen warna permata Deep Wine (#850F37) yang berpadu lembut dengan Ivory Cream (#FFF9E8) dan Coral Rose (#E7627D).

**Key Characteristics:**
- **Editorial Elegance**: Layout asimetris proporsional dengan hierarki visual tegas dan ornamen floral/nusantara minimalis.
- **Jeweled Romance Palette**: Kontras tinggi antara Deep Wine pekat dan sutra Ivory Cream, diperhalus rona Coral Rose dan Peach Blossom.
- **Physical Depth**: Efek interaktif berlapis (sampul CSS 3D parallax, daun pintu gerbang terbelah, dan amplop WebGL 3D yang membuka mulus).
- **Graceful Fallbacks**: Transisi instan dan ringan ke mode 2D statis saat preferensi pengguna `prefers-reduced-motion` aktif atau perangkat berkemampuan rendah.

## Colors

Palet Deva Studio Wedding Romance terinspirasi dari kehangatan kelopak mawar dan anggur perayaan dengan nuansa lembut sutra gading.

- **Primary (`#850F37` - Deep Wine Burgundy)**: Warna identitas utama platform, digunakan untuk judul utama, tombol konfirmasi primer, dan ikon kunci.
- **Secondary (`#E7627D` - Coral Rose)**: Aksen pemikat untuk highlight, tag khusus, dan indikasi interaktif sekunder.
- **Tertiary (`#FDBEC0` - Peach Blossom)**: Nada latar lembut untuk banner pesan, badge status, dan aksen ornamen.
- **Lilac Blush (`#F5D9E5`)**: Garis batas struktural (*border*), pemisah halus, dan latar belakang elevasi tingkat dua.
- **Neutral Background (`#FFF9E8` - Ivory Cream)**: Latar belakang kanvas yang hangat, menghindari warna putih murni digital yang menusuk mata.
- **Text Ink (`#300715` - Deep Wine Espresso)**: Teks tubuh dengan rasio kontras tinggi (>7:1) di atas latar gading untuk kenyamanan membaca optimal.

## Typography

Tipografi disusun dengan ritme editorial tiga lapis:
1. **Display & Headings**: *Playfair Display* memberikan gravitasi sastra klasik dan sentuhan editorial majalah pernikahan prestisius.
2. **Script & Accent**: *Great Vibes* dan *Dancing Script* diperuntukkan khusus bagi kata sambung puitis ("&", "dan", nama mempelai di cover), tidak pernah digunakan untuk teks tubuh atau paragraf instruksi.
3. **Body & Utility**: *Plus Jakarta Sans* menjamin keterbacaan sempurna pada ukuran kecil di layar smartphone tamu dengan angka numerik *tabular-nums*.

## Layout

- **Mobile-First Canvas**: Perender undangan dioptimalkan untuk rasio layar ponsel (maksimal kontainer `max-w-md` hingga `max-w-lg` di desktop), mencerminkan 95%+ tamu yang membuka tautan dari WhatsApp.
- **Rhythm & Padding**: Ruang antar seksi menggunakan ritme vertikal longgar (`py-14 sm:py-20`) untuk memberikan jeda emosional antar bab cerita cinta, jadwal akad/resepsi, dan formulir RSVP.
- **Floating Controls**: Navigasi dan kontrol musik melayang di bagian bawah dengan radius kapsul penuh (`rounded-full`) dan jarak aman dari bilah navigasi bawaan browser HP (`bottom-4` / `bottom-20`).

## Elevation & Depth

Sistem elevasi menghindari bayangan gelap kaku, melainkan menggunakan bayangan warna hangat bertingkat:
- **Level 1 (Card & Section Containers)**: `box-shadow: 0 4px 20px -2px rgba(43, 35, 32, 0.05)` dengan border lembut `#F5D9E5`.
- **Level 2 (Floating Action Bars & Nav)**: `box-shadow: 0 12px 32px -4px rgba(48, 7, 21, 0.14)` memberikan efek mengambang di atas seksi yang sedang digulir.
- **Level 3 (Modal & Drawers)**: `box-shadow: 0 24px 48px -12px rgba(43, 35, 32, 0.16)` dengan latar belakang semi-transparan `backdrop-blur-[2px]`.
- **3D World Depth**: Layering parallax multi-bidang `translateZ` dan `rotateY` dengan titik perspektif `1200px`.

## Shapes

- **Arched Portals**: Sudut melengkung khas atelier (`rounded-t-full rounded-b-3xl`) pada bingkai foto mempelai.
- **Card Radii**: `rounded-2xl` (16px) hingga `rounded-3xl` (24px) untuk kontainer kartu informasi acara, amplop digital, dan formulir.
- **Pill Controls**: `rounded-full` (9999px) untuk tombol aksi utama, tombol navigasi floating, dan pemutar audio.

## Components

- **Primary Button**: Tinggi minimal `44px`, padding `10px 20px`, warna Deep Wine dengan teks Ivory Cream, efek hover skala lembut `hover:opacity-90`, dan indikator fokus `focus-visible:ring-2 focus-visible:ring-offset-2`.
- **Form Controls (Input, Select, Textarea)**: Tinggi minimal `44px`, border satu piksel `#F5D9E5`, latar `#FFFFFF`, indikator validasi `aria-invalid`, serta penanganan pesan galat ber-role `alert`.
- **Floating Navigation**: Bar kapsul transparan dengan latar `surfaceElevated`, ikon 16x16px, target sentuh minimal 44x44px per item, dan indikator seksi aktif.
- **Modal Dialog**: Dilengkapi WAI-ARIA modal dialog, pengurung fokus keyboard (`handleTabFocusTrap`), pemulihan fokus saat ditutup, dan penutupan dengan tombol Escape maupun klik backdrop.

## Do's and Don'ts

### Do's:
- **Gunakan token semantik**: Selalu rujuk token warna resmi (`#850F37`, `#FFF9E8`, `#E7627D`) alih-alih warna default Tailwind seperti `blue-600` atau `purple-500`.
- **Prioritaskan kenyamanan sentuh**: Pastikan semua elemen interaktif seluler memiliki ukuran sentuh minimal 44x44 CSS px.
- **Hormati preferensi gerakan pengguna**: Pastikan setiap efek 3D (giroskop, putaran gerbang, rotasi disc musik) memiliki fallback statis saat `reducedMotion` aktif.
- **Jaga kemurnian render engine**: Jangan menambahkan percabangan `if (theme === ...)` di komponen `src/engine/`. Seluruh variasi harus didefinisikan melalui `ThemeDefinition`.

### Don'ts:
- **Jangan gunakan animasi elastis/bounce**: Hindari `animate-bounce` atau easing kartunis pada antarmuka pernikahan editorial.
- **Jangan gunakan font aksen untuk teks panjang**: Font *Great Vibes* atau *Dancing Script* dilarang digunakan untuk paragraf alamat, deskripsi acara, atau formulir.
- **Jangan sisipkan iklan komersial**: Antarmuka undangan harus 100% bebas dari banner promosi pihak ketiga atau pop-up komersial.

