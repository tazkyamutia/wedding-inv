# Undangin — Platform Pembuat Undangan Pernikahan Digital (Frontend Architecture)

**Undangin** adalah aplikasi web SaaS pembuat undangan pernikahan digital untuk pasar Indonesia. Proyek ini dibangun dengan arsitektur **Frontend-Only** yang modular: memisahkan **Invitation Render Engine**, **Theme Token System**, **Cover Registry (2D & 3D)**, **Schema-Driven Editor**, dan **Data Layer (`localStorage`)** yang siap dihubungkan ke backend seperti Supabase atau REST/GraphQL API.

---

## 1. Cara Menjalankan Proyek

Pastikan Node.js (versi 18+) sudah terpasang di perangkat Anda.

```bash
# 1. Pasang seluruh dependensi
npm install

# 2. Jalankan server pengembangan (port 3000)
npm run dev

# 3. Periksa tipe TypeScript (linting)
npm run lint

# 4. Bangun bundle produksi (teroptimasi & code-split)
NODE_ENV=production npm run build
```

### Akun Demo Satu Klik (di halaman `/masuk`)
- **Akun Demo Pasangan**: `laras.bima@contoh.id` (akses `/app`, `/app/undangan/:id`, `/app/undangan/:id/editor`, `/app/checkout/:orderId`)
- **Akun Demo Admin**: `admin@undangin.id` (akses `/admin` serta seluruh fitur platform)

---

## 2. Struktur Folder

```text
src/
├── app/
│   ├── layout.tsx          # Navbar sticky, mobile drawer, & footer marketing
│   ├── providers.tsx       # AppErrorBoundary, ToastProvider, & OfflineBanner
│   └── router.tsx          # BrowserRouter + React.lazy route-level code splitting
├── components/
│   ├── auth/               # ProtectedRoute guard (user & admin)
│   ├── editor/             # SchemaForm, VersionHistoryModal, TemplateSwitchModal, PublishModal
│   ├── system/             # AppErrorBoundary, Cover3DErrorBoundary, OfflineBanner
│   ├── ui/                 # Komponen UI mandiri (Button, Input, Select, Modal, Tabs, Accordion, Toast, Badge, Skeleton, Drawer, SafeImage)
│   └── workspace/          # GuestImportModal (impor CSV/Excel, pemetaan kolom, deteksi duplikat)
├── data/
│   ├── ASUMSI.md           # Dokumentasi seluruh angka, kuota, & harga placeholder
│   ├── mockAudio.ts        # Daftar musik latar (synthesized Web Audio API + custom upload)
│   ├── mockInvitations.ts  # Data awal undangan, tamu, RSVP, ucapan, pengguna, pesanan
│   ├── mockPlans.ts        # Konfigurasi paket Basic, Premium, Eksklusif, FAQ, & metrik kepercayaan
│   └── mockTemplates.ts    # Metadata katalog 8 template lintas 6 kategori
├── engine/
│   ├── covers/
│   │   ├── ClassicCover.tsx      # Sampul 2D klasik
│   │   ├── Parallax3DCover.tsx   # Sampul CSS 3D berlapis (kursor + giroskop HP)
│   │   ├── Gate3DCover.tsx       # Sampul gerbang terbuka CSS 3D
│   │   ├── Envelope3DCover.tsx   # Pembungkus lazy-load untuk WebGL 3D
│   │   ├── Envelope3DCanvas.tsx  # Canvas Three.js / React Three Fiber (chunk terpisah)
│   │   ├── registry.ts           # Registry terpusat seluruh varian sampul
│   │   └── types.ts              # Kontrak antarmuka CoverProps & CoverVariantDefinition
│   ├── schema/
│   │   ├── invitationSchema.ts   # Definisi schema deklaratif untuk menghasilkan form editor
│   │   └── validators.ts         # Validasi kelengkapan sebelum publikasi
│   ├── sections/                 # 9 section undangan (lazy-loaded & bebas hardcode)
│   ├── FloatingNav.tsx           # Navigasi melayang bawah pada undangan
│   ├── InvitationRenderer.tsx    # Mesin utama perender undangan (live & preview)
│   ├── MusicButton.tsx           # Kontrol pemutar musik latar
│   ├── Particles.tsx             # Efek partikel dekoratif (kelopak, cahaya, daun, bintang)
│   └── i18n.ts                   # Kamus teks undangan Bahasa Indonesia & Inggris
├── hooks/
│   ├── useCapability3D.ts        # Deteksi kemampuan perangkat untuk efek 3D & fallback otomatis
│   └── useReducedMotion.ts       # Deteksi prefers-reduced-motion OS
├── lib/
│   ├── audioPreview.ts           # Generator melodi lembut via Web Audio API
│   ├── clipboard.ts              # Helper salin teks ke papan klip
│   ├── dataLayer.ts              # Satu-satunya pintu akses data (localStorage + seed)
│   ├── date.ts                   # Format tanggal Indonesia, mata uang Rupiah, sanitasi nama tamu
│   ├── ics.ts                    # Generator berkas kalender (.ics) & tautan Google Calendar
│   ├── imageCompression.ts       # Kompresi gambar di sisi klien ke WebP via HTML5 Canvas
│   ├── qrCode.ts                 # Generator SVG QR Code mandiri (tanpa library berat)
│   ├── spreadsheet.ts            # Parser & eksportir .xlsx / .csv (SheetJS)
│   └── whatsapp.ts               # Generator pesan & tautan wa.me personal per tamu
├── pages/                        # Halaman aplikasi (Landing, Katalog, Detail, Harga, Undangan Publik, Editor, Dasbor, Workspace, Checkout, Auth, Admin, 404)
├── themes/
│   ├── minimal-ivory/            # Tema Minimalis (theme.ts + assets.ts)
│   ├── jawa-watercolor/          # Tema Adat Nusantara (theme.ts + assets.ts)
│   ├── midnight-luxe/            # Tema Modern Luxury (theme.ts + assets.ts)
│   ├── gerbang-nusantara-3d/     # Tema Adat Nusantara 3D (theme.ts + assets.ts)
│   ├── index.ts                  # Registry tema & resolusi slug
│   └── types.ts                  # Kontrak ThemeDefinition
└── types/
    └── index.ts                  # Seluruh tipe TypeScript ketat aplikasi
```

---

## 3. Cara Menambah Tema Baru (Tanpa Menyentuh Engine)

Arsitektur **Undangin** menjamin **tidak ada percabangan `if (themeSlug === ...)`** di dalam komponen engine (`src/engine/`). Untuk menambah tema baru:

1. Buat folder baru di `src/themes/{nama-slug}/` yang berisi **dua berkas wajib**:
   - `assets.ts`: Berisi string SVG inline (`cornerOrnamentSvg`, `dividerSvg`, `frameSvg`, `backgroundPatternCss`, serta `parallaxLayers` bila mendukung sampul `parallax3d`).
   - `theme.ts`: Mengekspor objek bertipe `ThemeDefinition` (palet warna, pasangan font, radius, bayangan, `defaultCover`, dan `defaultParticles`).
2. Daftarkan objek tema tersebut di `src/themes/index.ts` ke dalam map `THEME_REGISTRY`.
3. Tambahkan entri metadata katalog di `src/data/mockTemplates.ts` (atau melalui menu **Template & Paket Tema** di `/admin`).

Anda juga dapat menguji kelengkapan berkas paket tema (`theme.ts` dan `assets.ts`) melalui fitur **Validator & Simulasi Unggah Paket Tema** di `/admin`.

---

## 4. Cara Menambah Varian Sampul Baru (Cover Registry)

Seluruh sampul depan undangan dikelola lewat `src/engine/covers/registry.ts`:

1. Buat komponen React baru di `src/engine/covers/NamaSampulCover.tsx` yang menerima props `CoverProps`:
   ```ts
   export interface CoverProps {
     config: InvitationConfig;
     theme: ThemeDefinition;
     guestName: string;
     onOpen: () => void;
     opened: boolean;
     reducedMotion: boolean;
     disableWebGL?: boolean;
   }
   ```
2. Tambahkan ID varian baru ke union `CoverType` di `src/types/index.ts`.
3. Daftarkan komponen di `COVER_REGISTRY` pada `src/engine/covers/registry.ts`:
   ```ts
   namaVarianBaru: {
     id: 'namaVarianBaru',
     nama: 'Nama Sampul Baru',
     deskripsi: 'Deskripsi singkat sampul',
     is3D: true, // Bila bernilai true, otomatis dilindungi Cover3DErrorBoundary & fallback ke classic saat perangkat lemah
     Component: NamaSampulCover,
   }
   ```

---

## 5. Cara Mengganti `dataLayer` ke Backend Sungguhan (API / Supabase)

Seluruh komponen UI **tidak pernah memanggil `localStorage` untuk data bisnis secara langsung**, melainkan selalu memanggil metode asynchronous di `src/lib/dataLayer.ts`. Untuk bermigrasi ke Supabase atau REST API, cukup implementasikan ulang metode berikut di `src/lib/dataLayer.ts`:

### A. Katalog & Paket Harga
- `listTemplates(): Promise<TemplateMeta[]>`
- `getTemplateBySlug(slug: string): Promise<TemplateMeta | undefined>`
- `saveTemplate(template: TemplateMeta): Promise<TemplateMeta>`
- `listPlans(): Promise<Plan[]>`
- `savePlan(plan: Plan): Promise<Plan>`

### B. Undangan & Riwayat Versi
- `listInvitations(): Promise<InvitationRecord[]>`
- `getInvitation(id: string): Promise<InvitationRecord | undefined>`
- `getInvitationBySlug(slug: string): Promise<InvitationRecord | undefined>`
- `isSlugAvailable(slug: string, excludeInvitationId?: string): Promise<boolean>`
- `saveInvitation(invitation: InvitationRecord): Promise<InvitationRecord>`
- `saveInvitationSnapshot(invitationId: string, config: InvitationConfig, label?: string): Promise<InvitationRecord | undefined>`
- `createInvitationFromTemplate(templateSlug: string): Promise<InvitationRecord>`
- `duplicateInvitation(id: string): Promise<InvitationRecord | undefined>`
- `deleteInvitation(id: string): Promise<void>`
- `incrementInvitationOpenCount(id: string): Promise<void>`

### C. Buku Tamu, RSVP, & Ucapan
- `listGuests(invitationId: string): Promise<GuestRecord[]>`
- `saveGuest(guest: GuestRecord): Promise<GuestRecord>`
- `bulkSaveGuests(invitationId: string, newGuests: GuestRecord[]): Promise<GuestRecord[]>`
- `deleteGuest(guestId: string): Promise<void>`
- `listRsvps(invitationId: string): Promise<RsvpRecord[]>`
- `submitRsvp(payload: Omit<RsvpRecord, 'id' | 'createdAt'>): Promise<RsvpRecord>`
- `listWishes(invitationId: string, includeHidden?: boolean): Promise<WishRecord[]>`
- `submitWish(payload: Omit<WishRecord, 'id' | 'createdAt' | 'tersembunyi'>): Promise<WishRecord>`
- `hideWish(wishId: string, hidden: boolean): Promise<void>`
- `deleteWish(wishId: string): Promise<void>`

### D. Autentikasi, Pesanan, & Panel Admin
- `getCurrentUser(): Promise<User | null>`
- `loginMock(email: string, role?: 'user' | 'admin'): Promise<User>`
- `logout(): Promise<void>`
- `listUsers(): Promise<User[]>`
- `updateUserStatus(userId: string, status: User['status']): Promise<void>`
- `listOrders(): Promise<OrderRecord[]>`
- `getOrder(id: string): Promise<OrderRecord | undefined>`
- `createOrder(payload: Omit<OrderRecord, 'id' | 'createdAt'>): Promise<OrderRecord>`
- `markOrderPaid(orderId: string): Promise<OrderRecord | undefined>`
- `listPromoCodes(): Promise<PromoCodeRecord[]>`
- `savePromoCode(promo: PromoCodeRecord): Promise<PromoCodeRecord>`
- `listModerationReports(): Promise<ModerationReport[]>`
- `resolveModerationReport(reportId: string, status: 'ditindak' | 'diabaikan', catatanModerator: string): Promise<void>`
- `takedownInvitation(invitationId: string, alasan: string): Promise<void>`

---

## 6. Hal yang Sengaja Belum Dibuat (Cakupan Frontend-Only)

Sesuai spesifikasi arsitektur tahap ini, fitur-fitur berikut sengaja disimulasikan atau belum diimplementasikan:
1. **Backend & Database Server**: Penyimpanan saat ini berjalan di `localStorage` peramban pengguna.
2. **Payment Gateway Sungguhan (Midtrans / Xendit)**: Alur checkout menggunakan simulasi QRIS, Virtual Account, dan E-Wallet dengan tombol *"Simulasikan Pembayaran Berhasil"*.
3. **Server-Side Open Graph (SSR Meta Tags)**: Pratinjau tautan dinamis per pasangan untuk crawler WhatsApp/Telegram memerlukan rendering sisi server atau edge function.
4. **Pengiriman WhatsApp Massal Otomatis (WhatsApp Business API)**: Pengiriman undangan dilakukan secara aman per tamu melalui tautan resmi `https://wa.me` agar nomor pasangan tidak terkena blokir spam.
5. **QR Check-in Buku Tamu Fisik di Gedung**: Belum mencakup aplikasi pemindai kamera untuk meja penerima tamu di lokasi resepsi.
6. **Manajemen Denah Meja (Seating Chart Interaktif)**: Pengelompokan tamu saat ini berbasis kategori/label (`Keluarga`, `Teman Kantor`, `VIP`, `Umum`).
7. **Konfigurasi Domain Kustom Otomatis (DNS / SSL Provisioning)**: Format URL publik menggunakan pola `/u/:slug`.
