# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Calon Pasangan Pengantin**: Pasangan yang merencanakan pernikahan mereka di Indonesia dan membutuhkan platform pembuatan undangan digital yang estetik, bebas iklan, elegan, serta mudah dibagikan kepada keluarga dan ribuan tamu via WhatsApp.
- **Wedding Organizer & Planner**: Profesional perencana pernikahan yang mengelola banyak undangan klien dengan kebutuhan kustomisasi tema, manajemen daftar tamu, dan pelacakan RSVP terpusat.
- **Tamu Undangan (Penerima)**: Penerima undangan yang mengakses undangan melalui perangkat seluler (smartphone), mengisi RSVP, menulis ucapan doa, melihat peta lokasi/QR code, dan menyimpan jadwal ke kalender.

## Product Purpose

Menyediakan platform SaaS undangan pernikahan digital berestetika editorial haute couture dan kaya fitur interaktif (termasuk pengalaman visual 2D & 3D WebGL cover) yang menggantikan undangan fisik maupun undangan digital pasaran yang penuh iklan komersial. Keberhasilan diukur dari kemudahan pembuatan, kepuasan pasangan atas estetika undangan, keandalan akses bagi tamu undangan, dan tingginya tingkat konfirmasi RSVP.

## Positioning

Atelier undangan pernikahan digital eksklusif bebas iklan dengan perpaduan teknologi visual modern (Three.js/WebGL 3D interactive cover, gesture parallax) dan sistem tema modular adat nusantara serta modern luxury, dengan workflow terintegrasi pengiriman pesan personal WhatsApp dan ekspor-impor data tamu.

## Operating Context

- Digunakan calon pengantin atau perencana pernikahan melalui browser desktop/laptop untuk mendesain dan mengelola undangan via editor skema deklaratif dan dasbor manajemen.
- Dibuka oleh ribuan tamu undangan mayoritas melalui peramban mobile (smartphone) dari tautan personal WhatsApp.
- Mengintegrasikan pembagian tautan instan, integrasi kalender (.ics & Google Calendar), QR Code check-in, dan pemutar musik latar lembut.

## Capabilities and Constraints

- **Platform & Arsitektur**: Arsitektur frontend modular berbasis React 19, Vite, Tailwind CSS v4, Lucide Icons, Framer Motion, dan Three.js (@react-three/fiber).
- **Backend API**: REST API mandiri (Express, TypeScript) untuk autentikasi, manajemen undangan, template, dan tamu/RSVP.
- **Render Engine Modular**: Pemisahan tegas antara Invitation Render Engine, Theme Token System (tanpa `if/else` tema di engine), Cover Registry (2D Classic, 3D Parallax, 3D Gate, 3D Envelope Three.js), dan Data Layer.
- **Manajemen Tamu & RSVP**: Fitur import/export spreadsheet (.xlsx / .csv), pemetaan kolom, generator link WhatsApp personal, formulir RSVP kehadiran, serta feed ucapan doa.
- **Dukungan Aksesibilitas & Fallback**: Deteksi kemampuan perangkat (`useCapability3D`) dan preferensi gerakan sistem (`prefers-reduced-motion`) dengan fallback otomatis ke versi 2D yang ringan.
- **Fase Rebranding**: Saat ini proyek dalam masa transisi/kombinasi identitas antara nama awal (Dendang) dan nama atelier saat ini (Undangin).

## Brand Commitments

- **Identitas Brand**: Transisi kombinasi antara **Undangin** (Undangin Wedding Atelier) dan **Dendang** (Dendang Wedding Platform).
- **Karakter Visual & Persona**: Elegan, editorial haute couture, romantis, bersih, dan bebas iklan promosi pihak ketiga.
- **Palet Warna Utama**: Deva Studio Wedding Romance — Deep Wine (`#850F37`), Coral Rose (`#E7627D`), Peach Blossom (`#FDBEC0`), Lilac Blush (`#F5D9E5`), dan Ivory Cream (`#FFF9E8`).

## Evidence on Hand

- Frontend lengkap di `frontend/` dengan 4 preset tema (`minimal-ivory`, `jawa-watercolor`, `midnight-luxe`, `gerbang-nusantara-3d`), sistem editor skema, dan cover 3D.
- Backend REST API server mandiri di `backend/` dengan modul autentikasi, undangan, dan manajemen tamu.
- Mock data lengkap di `frontend/src/data/` (`mockInvitations.ts`, `mockPlans.ts`, `mockTemplates.ts`, `ASUMSI.md`).

## Product Principles

1. **Estetika Tanpa Kompromi**: Tampilan undangan harus terasa personal, mewah, dan bebas distraksi iklan komersial.
2. **Performa & Kompatibilitas Mobile**: Undangan harus dapat dibuka secara instan dan mulus pada berbagai tingkatan spesifikasi ponsel tamu, dengan graceful degradation untuk efek 3D/WebGL.
3. **Pemisahan Logika & Tema**: Penambahan tema atau varian sampul baru tidak boleh merusak atau menambahkan percabangan khusus di dalam render engine.
4. **Alur Kerja Pemilik yang Intuitif**: Pengantin dan wedding organizer dapat mengatur data, jadwal, dan daftar tamu semudah mengedit formulir tanpa perlu kemampuan koding.

## Accessibility & Inclusion

- Dukungan preferensi `prefers-reduced-motion` untuk menonaktifkan atau memperhalus animasi 3D dan partikel.
- Kontras teks yang memadai pada setiap token tema untuk keterbacaan tamu segala usia.
- Kompatibilitas fallback 2D yang mulus bagi perangkat yang tidak mendukung WebGL atau perangkat dengan daya hemat baterai.

