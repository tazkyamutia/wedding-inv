# Daftar Angka, Harga, & Asumsi Placeholder (`ASUMSI.md`)

Seluruh angka statistik kepercayaan, harga paket, kuota fitur, biaya layanan checkout, dan kode promo pada platform **Undangin** disimpan secara terpusat agar mudah diganti oleh tim produk/bisnis tanpa harus menelusuri komponen UI.

---

## 1. Strip Angka Kepercayaan (Landing Page)
- **Lokasi Berkas**: `src/data/mockPlans.ts` (`TRUST_METRICS`)
- **Nilai Placeholder Saat Ini**:
  - **Pasangan Terbantu**: `12.400+` *(Catatan: Data simulasi pratinjau)*
  - **Tamu Menerima Undangan**: `1,8 Juta+` *(Catatan: Estimasi distribusi tautan)*
  - **Pilihan Tema Kurasi**: `24 Desain` *(Catatan: Lintas 6 kategori adat & modern)*
  - **Rata-rata Waktu Pembuatan**: `< 15 Menit` *(Catatan: Dari pilih tema hingga terbit)*

---

## 2. Harga & Kuota Paket (`Basic`, `Premium`, `Eksklusif`)
- **Lokasi Berkas**: `src/data/mockPlans.ts` (`MOCK_PLANS`) & dapat diedit langsung melalui **Panel Admin (`/admin` -> Paket & Kode Promo)**.
- **Rincian Placeholder**:

| Paket | Harga Jual | Harga Coret (Asli) | Masa Aktif | Maks. Foto Galeri | Maks. Tamu | Musik Kustom | Sampul 3D | Tanpa Watermark |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Basic** | Rp 79.000 | Rp 129.000 | 3 bulan | 4 foto | 50 tamu | Tidak | Tidak | Tidak |
| **Premium** *(Rekomendasi)* | Rp 149.000 | Rp 249.000 | 6 bulan | 12 foto | 300 tamu | Tidak | Ya | Ya |
| **Eksklusif** | Rp 249.000 | Rp 399.000 | 12 bulan | 24 foto | 1.000 tamu | Ya | Ya | Ya |

---

## 3. Kode Promo & Biaya Layanan Checkout
- **Lokasi Berkas**:
  - Seed & CRUD Kode Promo: `src/lib/dataLayer.ts` (`SEED_PROMO_CODES`)
  - Biaya Layanan Pembayaran: `src/pages/CheckoutPage.tsx` (`SERVICE_FEE = 2500`)
- **Kode Promo Bawaan**:
  - `HEMAT20`: Potongan **20%** untuk seluruh paket (Status: **Aktif**)
  - `NIKAHBAHAGIA`: Potongan **15%** promo musim pernikahan (Status: **Aktif**)
  - `AWALTAHUN`: Potongan **10%** promo awal tahun (Status: **Nonaktif**)
- **Biaya Layanan Transaksi**:
  - Rp 2.500 flat per transaksi untuk paket berbayar (Rp 0 bila total tagihan Rp 0).

---

## 4. Batas Kompresi Gambar & Ukuran Berkas di Klien
- **Lokasi Berkas**: `src/lib/imageCompression.ts` & `src/components/editor/SchemaForm.tsx`
- **Asumsi Teknis**:
  - Ukuran berkas mentah maksimal sebelum dikompresi: **8 MB** per foto.
  - Resolusi dimensi maksimal hasil kompresi Canvas: **1200 px** (lebar/tinggi terpanjang).
  - Format keluaran: `image/webp` (fallback otomatis ke `image/jpeg` kualitas `0.82` bila peramban tidak mendukung enkoder WebP).

---

## 5. Ambang Deteksi Kemampuan Perangkat 3D (`useCapability3D`)
- **Lokasi Berkas**: `src/hooks/useCapability3D.ts`
- **Asumsi & Aturan Fallback**:
  - `navigator.deviceMemory < 4` (RAM di bawah 4 GB) -> **Otomatis turun ke sampul 2D (`classic`)**.
  - `navigator.hardwareConcurrency < 4` (CPU di bawah 4 core logis) -> **Otomatis turun ke sampul 2D (`classic`)**.
  - `navigator.connection.saveData === true` atau `effectiveType` bernilai `slow-2g` / `2g` -> **Otomatis turun ke sampul 2D (`classic`)**.
  - `prefers-reduced-motion: reduce` aktif di OS -> **Seluruh efek gerak 3D & partikel dimatikan**.
  - Batas rasio piksel WebGL (`Envelope3DCanvas`): `dpr={[1, 1.5]}` agar konsumsi GPU di layar ponsel beresolusi tinggi tetap ringan.

---

## 6. Catatan Tinjauan Budaya & Adat Nusantara
- **Lokasi Berkas**: `src/themes/jawa-watercolor/theme.ts` & `src/themes/gerbang-nusantara-3d/theme.ts`
- **Catatan Penting**:
  - Ornamen SVG dan istilah kehormatan pada tema kategori **Adat Nusantara** menggunakan motif dekoratif netral yang terinspirasi ragam hias Nusantara. Sebelum dipasarkan untuk upacara adat spesifik (mis. Jawa Solo/Yogyakarta, Sunda, Minang, Bugis, Bali, Batak), penulisan gelar, tata urutan acara adat, dan ragam hias perlu ditinjau bersama narasumber budaya terkait.
