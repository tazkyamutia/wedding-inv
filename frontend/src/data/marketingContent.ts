/**
 * Seluruh konten teks marketing, angka kepercayaan (placeholder), keunggulan,
 * langkah cara kerja, showcase fitur tamu, testimoni (contoh), FAQ, dan matriks harga.
 * Dipusatkan di satu file konstanta agar mudah diganti tanpa menyentuh JSX.
 */

export interface TrustStatItem {
  id: string;
  angka: string;
  label: string;
  keterangan: string;
}

export interface FeatureHighlightItem {
  id: string;
  nomor: string;
  judul: string;
  deskripsi: string;
  ikon: 'palette' | 'sliders' | 'link' | 'message' | 'wallet' | 'zap';
}

export interface HowItWorksStep {
  id: string;
  langkah: string;
  judul: string;
  deskripsi: string;
  ilustrasi: 'template' | 'form' | 'share';
}

export interface GuestShowcaseTab {
  id: 'rsvp' | 'gift' | 'wishes' | 'map';
  label: string;
  judul: string;
  deskripsi: string;
  poinUtama: string[];
  cuplikanLayar: {
    header: string;
    subHeader: string;
    badge: string;
    kontenUtama: string;
    aksiLabel: string;
  };
}

export interface TestimonialItem {
  id: string;
  namaPasangan: string;
  kotaDanTanggal: string;
  temaDipakai: string;
  kutipan: string;
  hasilKonkret: string;
}

export interface FaqItem {
  id: string;
  pertanyaan: string;
  jawaban: string;
}

export interface PlanComparisonRow {
  id: string;
  fitur: string;
  keterangan?: string;
  basic: string | boolean;
  premium: string | boolean;
  eksklusif: string | boolean;
  utama: boolean; // ditampilkan saat "Lihat semua fitur" mati
}

export interface PromoCodeItem {
  kode: string;
  diskonPersen: number;
  deskripsi: string;
}

export interface ScrollStoryStep {
  id: 'story-template' | 'story-editor' | 'story-share' | 'story-rsvp';
  langkah: string;
  badge: string;
  judul: string;
  deskripsi: string;
  sorotanLayar: string;
  poin: string[];
  themeSlug: string;
  sectionTarget: 'cover' | 'couple' | 'events' | 'rsvp';
  rotasi: { x: number; y: number; z: number };
}

export const HERO_CONTENT = {
  kicker: 'Platform Undangan Pernikahan Digital Indonesia',
  headline: 'Undangan pernikahan digital yang cantik, selesai kurang dari 15 menit',
  subjudul:
    'Pilih dari koleksi tema editorial dan adat Nusantara, sesuaikan detail acara dengan pratinjau langsung, lalu bagikan tautan personal untuk setiap tamu lewat WhatsApp.',
  ctaUtama: 'Buat Undangan Gratis',
  ctaSekunder: 'Lihat Template',
  floatingCards: {
    rsvp: {
      label: 'RSVP masuk',
      isi: 'dr. Nadia Maharani · Hadir (2 orang)',
      waktu: 'Baru saja',
    },
    ucapan: {
      label: 'Ucapan baru',
      isi: '“Semoga sakinah, mawaddah, warahmah Laras & Bima!”',
      pengirim: 'Bapak Ir. Budi Santoso',
    },
  },
};

export const SCROLL_STORY_STEPS: ScrollStoryStep[] = [
  {
    id: 'story-template',
    langkah: 'Langkah 01',
    badge: 'Koleksi Kurasi & Sampul 3D',
    judul: 'Pilih template yang mewakili cerita cinta Anda',
    deskripsi:
      'Mulai dari estetika Minimalis modern, sapuan cat air Adat Nusantara, hingga kemewahan Midnight Luxe dengan sampul interaktif 3D yang memukau sejak pandangan pertama.',
    sorotanLayar: 'Menampilkan tema Jawa Watercolor dengan sampul Parallax 3D',
    poin: [
      '14 tema siap pakai lintas adat dan gaya modern',
      'Bebas berganti tema kapan saja tanpa kehilangan data',
    ],
    themeSlug: 'jawa-watercolor',
    sectionTarget: 'cover',
    rotasi: { x: 6, y: -14, z: -1 },
  },
  {
    id: 'story-editor',
    langkah: 'Langkah 02',
    badge: 'Editor Real-time',
    judul: 'Isi data dengan live preview di samping layar',
    deskripsi:
      'Ketik nama mempelai, jadwal akad & resepsi (WIB/WITA/WIT), unggah galeri foto terkompresi WebP otomatis, dan sesuaikan warna aksen sambil melihat hasilnya detik itu juga.',
    sorotanLayar: 'Profil mempelai & rangkaian acara diperbarui secara langsung',
    poin: [
      'Form otomatis terstruktur dengan fitur Undo/Redo & Riwayat Versi',
      'Kompresi foto otomatis di perangkat agar undangan tetap ringan',
    ],
    themeSlug: 'minimal-ivory',
    sectionTarget: 'couple',
    rotasi: { x: 2, y: 12, z: 1 },
  },
  {
    id: 'story-share',
    langkah: 'Langkah 03',
    badge: 'Tautan Personal',
    judul: 'Bagikan link bernama khusus untuk setiap tamu',
    deskripsi:
      'Impor daftar tamu dari Excel/CSV, hasilkan ratusan tautan personal dengan nama tamu tertera rapi di sampul, lalu kirimkan lewat WhatsApp dalam sekali sentuh.',
    sorotanLayar: 'Tautan personal untuk Bapak Ir. Budi Santoso & Ibu beserta lokasi peta',
    poin: [
      'Deteksi duplikat otomatis saat impor daftar tamu CSV/Excel',
      'Template pesan WhatsApp sopan yang dapat disesuaikan',
    ],
    themeSlug: 'botanical-sage',
    sectionTarget: 'events',
    rotasi: { x: -4, y: -12, z: 0 },
  },
  {
    id: 'story-rsvp',
    langkah: 'Langkah 04',
    badge: 'Dasbor Kehadiran & Doa',
    judul: 'Pantau RSVP & ucapan doa secara langsung',
    deskripsi:
      'Ketahui jumlah pasti tamu yang hadir, ragu, atau berhalangan hadir lengkap dengan grafik harian, moderasi buku tamu ucapan, serta ekspor rekapitulasi ke Excel/CSV.',
    sorotanLayar: 'Formulir RSVP interaktif & untaian doa restu sahabat',
    poin: [
      'Statistik kursi hadir real-time untuk koordinasi katering & gedung',
      'Moderasi tampilkan/sembunyikan ucapan dalam satu klik',
    ],
    themeSlug: 'midnight-luxe',
    sectionTarget: 'rsvp',
    rotasi: { x: 5, y: 10, z: -1 },
  },
];

export const MARKETING_SECTION_COPY = {
  scrollStory: {
    kicker: 'Alur Kerja Terpadu 3D',
    judul: 'Dari Draf Pertama hingga Hari Bahagia dalam 4 Tahap',
    subjudul:
      'Gulir ke bawah untuk melihat bagaimana layar undangan bertransformasi mengikuti setiap tahap persiapan pernikahan Anda.',
  },
  features: {
    judul: 'Semua Kebutuhan Undangan Digital dalam Satu Ruang Kerja',
    subjudul:
      'Dirancang khusus untuk menjawab kebiasaan dan kebutuhan resepsi pernikahan di Indonesia.',
  },
  howItWorks: {
    judul: 'Cara Kerja dalam 3 Langkah Mudah',
    subjudul:
      'Tidak perlu keahlian desain atau pemrograman. Undangan siap disebarkan hari ini juga.',
  },
  featuredTemplates: {
    judul: 'Template Unggulan Pilihan Pasangan',
    subjudul:
      'Geser carousel 3D di bawah atau klik "Coba langsung" pada kartu tengah untuk membuka pratinjau penuh.',
    ctaSemua: 'Lihat Semua 14 Template',
    ctaCobaLangsung: 'Coba langsung',
  },
  guestShowcase: {
    judul: 'Pengalaman Terbaik Saat Dibuka oleh Tamu',
    subjudul:
      'Pilih tab untuk memutar perangkat 3D dan melihat tampilan bagian undangan yang dirasakan langsung oleh tamu.',
    ctaDemo: 'Buka Undangan Contoh Penuh',
  },
  pricingPreview: {
    judul: 'Investasi Sekali Bayar untuk Momen Sekali Seumur Hidup',
    subjudul:
      'Mulai buat draf gratis. Bayar hanya ketika undangan siap disebarkan ke tamu.',
    badgeRekomendasi: 'Rekomendasi',
    ctaTabelLengkap: 'Lihat Tabel Perbandingan Fitur Lengkap & Kode Promo →',
  },
  testimonials: {
    judul: 'Cerita dari Pasangan yang Telah Merayakan',
    catatanContoh: '*Seluruh ulasan di bawah ini merupakan data contoh simulasi.',
  },
  faq: {
    judul: 'Pertanyaan yang Sering Diajukan',
    subjudul:
      'Jawaban lengkap seputar masa aktif, perubahan data, jumlah tamu, dan privasi.',
  },
  finalCta: {
    judul: 'Siap Menyusun Undangan Pernikahan Impian Anda?',
    subjudul:
      'Coba buat draf undangan sekarang tanpa biaya. Pilih tema favorit Anda dan rasakan kemudahan mengelola tamu dalam satu tempat.',
    ctaUtama: 'Buat Undangan Gratis Sekarang',
    ctaSekunder: 'Jelajahi Katalog Template',
  },
};

/**
 * Strip angka kepercayaan — nilai placeholder contoh yang mudah diperbarui.
 */
export const TRUST_STATS_PLACEHOLDER: TrustStatItem[] = [
  {
    id: 'stat-pasangan',
    angka: '4.800+',
    label: 'Pasangan Terbantu (Contoh)',
    keterangan: 'Menyebarkan kabar bahagia di 38 provinsi Indonesia',
  },
  {
    id: 'stat-tamu',
    angka: '620.000+',
    label: 'Undangan Terkirim (Contoh)',
    keterangan: 'Tautan personal dengan nama tamu dibuka lancar di HP',
  },
  {
    id: 'stat-waktu',
    angka: '< 15 Menit',
    label: 'Rata-rata Waktu Buat',
    keterangan: 'Dari memilih tema hingga siap kirim ke WhatsApp',
  },
  {
    id: 'stat-kecepatan',
    angka: '99,4%',
    label: 'Skor Kemudahan Tamu',
    keterangan: 'Tamu langsung paham lokasi peta, RSVP, dan amplop',
  },
];

export const FEATURE_HIGHLIGHTS: FeatureHighlightItem[] = [
  {
    id: 'feat-1',
    nomor: '01',
    judul: 'Template Berkategori',
    deskripsi:
      'Tersedia 14 desain orisinal mulai dari Minimalis, Floral & Elegan, Vintage, Adat Nusantara, Luxury, hingga Animasi interaktif.',
    ikon: 'palette',
  },
  {
    id: 'feat-2',
    nomor: '02',
    judul: 'Editor Live Preview',
    deskripsi:
      'Ubah nama mempelai, jadwal akad, galeri foto, hingga warna aksen dan lihat perubahannya secara instan tanpa memuat ulang halaman.',
    ikon: 'sliders',
  },
  {
    id: 'feat-3',
    nomor: '03',
    judul: 'Link Bernama per Tamu',
    deskripsi:
      'Hasilkan ratusan tautan unik dengan nama masing-masing tamu pada sampul undangan, lengkap dengan template pesan WhatsApp.',
    ikon: 'link',
  },
  {
    id: 'feat-4',
    nomor: '04',
    judul: 'RSVP & Ucapan Real-time',
    deskripsi:
      'Pantau jumlah tamu yang hadir, ragu, atau berhalangan beserta buku tamu berisi doa restu yang dapat Anda moderasi kapan saja.',
    ikon: 'message',
  },
  {
    id: 'feat-5',
    nomor: '05',
    judul: 'Amplop Digital & Kado',
    deskripsi:
      'Memudahkan keluarga dan sahabat mengirimkan tanda kasih melalui salin nomor rekening sekali sentuh, QRIS, atau alamat kirim kado.',
    ikon: 'wallet',
  },
  {
    id: 'feat-6',
    nomor: '06',
    judul: 'Cepat Dibuka di HP',
    deskripsi:
      'Dirancang mobile-first dengan optimasi aset dan deteksi perangkat otomatis agar tetap ringan dibuka di berbagai jaringan seluler.',
    ikon: 'zap',
  },
];

export const HOW_IT_WORKS_STEPS: HowItWorksStep[] = [
  {
    id: 'step-1',
    langkah: 'Langkah 01',
    judul: 'Pilih Template',
    deskripsi:
      'Jelajahi katalog tema berdasarkan kategori adat, nuansa warna, atau efek sampul 3D yang paling mewakili karakter Anda dan pasangan.',
    ilustrasi: 'template',
  },
  {
    id: 'step-2',
    langkah: 'Langkah 02',
    judul: 'Isi Data Acara',
    deskripsi:
      'Masukkan profil mempelai, lokasi akad & resepsi, kisah cinta, foto galeri, serta nomor rekening amplop digital lewat form otomatis.',
    ilustrasi: 'form',
  },
  {
    id: 'step-3',
    langkah: 'Langkah 03',
    judul: 'Bagikan ke Tamu',
    deskripsi:
      'Impor daftar nama tamu dan kirimkan undangan personal melalui WhatsApp dalam sekali klik. Pantau RSVP langsung dari dasbor.',
    ilustrasi: 'share',
  },
];

export const GUEST_SHOWCASE_TABS: GuestShowcaseTab[] = [
  {
    id: 'rsvp',
    label: 'RSVP Kehadiran',
    judul: 'Konfirmasi Kehadiran Tanpa Ribet',
    deskripsi:
      'Tamu cukup memilih status kehadiran, menentukan jumlah orang yang datang, dan menambahkan catatan khusus hanya dalam beberapa detik.',
    poinUtama: [
      'Pilihan status Hadir, Ragu-ragu, atau Berhalangan',
      'Perhitungan otomatis total kursi tamu di dasbor pasangan',
      'Tersimpan langsung dan dapat diekspor ke CSV',
    ],
    cuplikanLayar: {
      header: 'Konfirmasi Kehadiran (RSVP)',
      subHeader: 'Mohon konfirmasi kehadiran Anda sebelum 5 Desember 2026',
      badge: '28 Tamu Telah Mengonfirmasi',
      kontenUtama: 'Hadir · 2 Orang · "InsyaAllah hadir tepat waktu saat akad."',
      aksiLabel: 'Kirim Konfirmasi Kehadiran',
    },
  },
  {
    id: 'gift',
    label: 'Amplop Digital',
    judul: 'Tanda Kasih via Transfer, QRIS & Kado Fisik',
    deskripsi:
      'Tampilan kartu rekening yang rapi dan sopan. Tamu dapat menyalin nomor rekening dengan satu sentuhan tanpa takut salah ketik.',
    poinUtama: [
      'Mendukung berbagai bank nasional & dompet digital',
      'Tombol salin nomor rekening dengan umpan balik instan',
      'Tampilan kode QRIS dan informasi alamat pengiriman kado',
    ],
    cuplikanLayar: {
      header: 'Tanda Kasih & Amplop Digital',
      subHeader: 'Doa restu Anda merupakan karunia terindah bagi kami',
      badge: 'BCA & Mandiri Tersedia',
      kontenUtama: 'Bank Central Asia (BCA) · 8720194821 a.n. Larasati Ayuningtyas',
      aksiLabel: 'Salin Nomor Rekening',
    },
  },
  {
    id: 'wishes',
    label: 'Ucapan & Doa',
    judul: 'Untaian Doa Restu yang Hangat',
    deskripsi:
      'Setiap tamu yang membuka undangan dapat menuliskan ucapan selamat dan doa terbaik yang langsung tampil di lini masa undangan.',
    poinUtama: [
      'Tampil langsung dengan waktu pengiriman yang jelas',
      'Dilengkapi fitur sembunyikan/moderasi spam di dasbor',
      'Menjadi kenang-kenangan digital yang manis bagi mempelai',
    ],
    cuplikanLayar: {
      header: 'Ucapan & Doa Restu (20)',
      subHeader: 'Tuliskan doa dan harapan terbaik untuk kedua mempelai',
      badge: 'Moderasi Aktif',
      kontenUtama:
        '“Selamat menempuh hidup baru Laras & Bima! Semoga selalu diberkahi kebahagiaan.” — dr. Nadia Maharani',
      aksiLabel: 'Kirim Ucapan & Doa',
    },
  },
  {
    id: 'map',
    label: 'Peta & Kalender',
    judul: 'Navigasi Akurat & Pengingat Kalender',
    deskripsi:
      'Hindari tamu tersasar atau lupa jadwal. Setiap rangkaian acara dilengkapi tombol penunjuk arah Google Maps dan unduhan pengingat kalender (.ics).',
    poinUtama: [
      'Mendukung multi-acara (Akad, Upacara Adat, Resepsi)',
      'Penyesuaian zona waktu otomatis WIB, WITA, atau WIT',
      'Simpan jadwal sekali klik ke Google Calendar / Apple Calendar',
    ],
    cuplikanLayar: {
      header: 'Rangkaian Acara Pernikahan',
      subHeader: 'Sabtu, 12 Desember 2026 · Rumah Kaca Botanika Senayan',
      badge: 'Akad 08:00 WIB · Resepsi 18:30 WIB',
      kontenUtama: 'Jl. Asia Afrika No. 18, Gelora, Tanah Abang, Jakarta Pusat',
      aksiLabel: 'Buka Google Maps & Simpan .ICS',
    },
  },
];

/**
 * Data testimoni pasangan — ditandai sebagai CONTOH (fiktif) sesuai instruksi.
 */
export const MOCK_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'testi-1',
    namaPasangan: 'Rania & Dimas (Contoh Testimoni)',
    kotaDanTanggal: 'Bandung · Menikah September 2026',
    temaDipakai: 'Botanical Whisper',
    kutipan:
      'Awalnya kami khawatir orang tua kesulitan membagikan link undangan ke grup keluarga. Ternyata fitur daftar tamu dan kirim WhatsApp otomatis di Sakralin sangat membantu.',
    hasilKonkret: '340 tautan tamu terkirim dalam 1 sore, 92% mengisi RSVP',
  },
  {
    id: 'testi-2',
    namaPasangan: 'Sekar & Bagaskara (Contoh Testimoni)',
    kotaDanTanggal: 'Yogyakarta · Menikah Oktober 2026',
    temaDipakai: 'Sekar Kedhaton (3D)',
    kutipan:
      'Tema adat Jawa dengan sampul gerbang 3D-nya elegan sekali dan tidak terasa berlebihan. Saat dibuka di HP kerabat yang lebih tua juga tetap cepat dan tulisannya jelas.',
    hasilKonkret: '215 ucapan doa terkumpul rapi tanpa gangguan spam',
  },
  {
    id: 'testi-3',
    namaPasangan: 'Clarissa & Kevin (Contoh Testimoni)',
    kotaDanTanggal: 'Surabaya · Menikah Agustus 2026',
    temaDipakai: 'Serenity Ivory',
    kutipan:
      'Sempat ada perubahan jam resepsi H-7 acara. Untung pakai Sakralin, kami cukup ubah jam di editor dan detik itu juga seluruh link tamu menampilkan jadwal terbaru.',
    hasilKonkret: 'Selesai diedit dalam 12 menit, 0 biaya cetak ulang',
  },
];

export const LANDING_FAQ_ITEMS: FaqItem[] = [
  {
    id: 'lfaq-1',
    pertanyaan: 'Berapa lama masa aktif undangan digital saya?',
    jawaban:
      'Masa aktif mengikuti paket yang Anda pilih: 3 bulan untuk paket Basic, 6 bulan untuk paket Premium, dan 12 bulan penuh untuk paket Eksklusif terhitung sejak tanggal dibuat.',
  },
  {
    id: 'lfaq-2',
    pertanyaan: 'Apakah saya masih bisa mengedit data setelah undangan diterbitkan?',
    jawaban:
      'Bisa kapan saja. Selama masa aktif masih berlangsung, Anda bebas mengubah jam acara, lokasi peta, foto galeri, hingga teks kutipan tanpa mengubah tautan yang sudah terlanjur dibagikan ke tamu.',
  },
  {
    id: 'lfaq-3',
    pertanyaan: 'Bagaimana cara pembayaran paket undangan?',
    jawaban:
      'Anda dapat mencoba membuat draf undangan secara gratis terlebih dahulu. Saat siap diterbitkan, pembayaran dilakukan sekali bayar (tanpa langganan) melalui QRIS, Virtual Account bank, atau dompet digital.',
  },
  {
    id: 'lfaq-4',
    pertanyaan: 'Berapa banyak nama tamu yang bisa saya tambahkan?',
    jawaban:
      'Paket Basic mendukung hingga 100 nama tamu khusus, Paket Premium hingga 500 nama tamu, sedangkan Paket Eksklusif memberikan kuota nama tamu tanpa batas beserta fitur impor CSV.',
  },
  {
    id: 'lfaq-5',
    pertanyaan: 'Bisakah saya mengganti template setelah mengisi semua data?',
    jawaban:
      'Sangat bisa. Karena sistem kami memisahkan data acara dari tema tampilan, Anda dapat berganti-ganti dari tema Minimalis ke Adat Nusantara atau Luxury dalam satu klik tanpa mengetik ulang.',
  },
  {
    id: 'lfaq-6',
    pertanyaan: 'Bagaimana keamanan data tamu dan privasi undangan saya?',
    jawaban:
      'Data daftar tamu dan nomor kontak hanya dapat dilihat oleh pemilik undangan. Pada paket Eksklusif, Anda juga dapat mengaktifkan fitur Kata Sandi (PIN) agar undangan hanya bisa dibuka oleh tamu berwenang.',
  },
  {
    id: 'lfaq-7',
    pertanyaan: 'Apakah undangan mendukung Bahasa Inggris untuk tamu mancanegara?',
    jawaban:
      'Ya. Setiap tema di Sakralin telah mendukung pengaturan dwibahasa (Bahasa Indonesia & Bahasa Inggris) serta pilihan zona waktu WIB, WITA, dan WIT.',
  },
  {
    id: 'lfaq-8',
    pertanyaan: 'Apakah bisa menggunakan domain sendiri (custom domain)?',
    jawaban:
      'Tautan standar berbentuk sakralin.id/#/u/nama-pasangan yang sudah rapi dan mudah diingat. Untuk penggunaan domain pribadi, fitur pengaturan domain kustom tersedia pada paket Eksklusif.',
  },
];

export const PRICING_COMPARISON_ROWS: PlanComparisonRow[] = [
  {
    id: 'cmp-tamu',
    fitur: 'Jumlah Tamu Khusus',
    keterangan: 'Tautan personal dengan nama masing-masing tamu di sampul',
    basic: '100 Tamu',
    premium: '500 Tamu',
    eksklusif: 'Tak Terbatas',
    utama: true,
  },
  {
    id: 'cmp-foto',
    fitur: 'Kuota Foto Galeri',
    keterangan: 'Jumlah foto pre-wedding di bagian galeri',
    basic: '6 Foto',
    premium: '12 Foto',
    eksklusif: '24 Foto',
    utama: false,
  },
  {
    id: 'cmp-template',
    fitur: 'Template yang Bisa Diakses',
    keterangan: 'Koleksi tema desain yang dapat dipilih',
    basic: 'Tema Basic',
    premium: 'Basic & Premium',
    eksklusif: 'Semua Tema + Luxury 3D',
    utama: true,
  },
  {
    id: 'cmp-3d',
    fitur: 'Sampul Interaktif 3D',
    keterangan: 'Varian sampul Gerbang 3D, Amplop 3D, dan Parallax 3D',
    basic: false,
    premium: 'Parallax Dasar',
    eksklusif: 'Penuh (Gerbang, Amplop, Parallax)',
    utama: false,
  },
  {
    id: 'cmp-musik',
    fitur: 'Musik Latar',
    keterangan: 'Pemutar musik otomatis saat undangan dibuka',
    basic: 'Koleksi Standar',
    premium: 'Bebas Pilih & Kustom',
    eksklusif: 'Bebas Pilih & Kustom',
    utama: false,
  },
  {
    id: 'cmp-amplop',
    fitur: 'Amplop Digital & QRIS',
    keterangan: 'Rekening transfer bank, kode QRIS, dan alamat kirim kado',
    basic: false,
    premium: '2 Rekening + QRIS',
    eksklusif: 'Tak Terbatas + QRIS + Kado',
    utama: true,
  },
  {
    id: 'cmp-ekspor',
    fitur: 'Ekspor Data Tamu & RSVP (CSV)',
    keterangan: 'Unduh rekapitulasi kehadiran dan buku tamu ke Excel/CSV',
    basic: false,
    premium: true,
    eksklusif: true,
    utama: false,
  },
  {
    id: 'cmp-domain',
    fitur: 'Domain Kustom & Proteksi Sandi',
    keterangan: 'Kunci undangan dengan kata sandi & opsi domain khusus',
    basic: false,
    premium: false,
    eksklusif: true,
    utama: false,
  },
  {
    id: 'cmp-masa-aktif',
    fitur: 'Masa Aktif Undangan',
    keterangan: 'Durasi tayangan undangan publik sejak diterbitkan',
    basic: '3 Bulan',
    premium: '6 Bulan',
    eksklusif: '12 Bulan',
    utama: true,
  },
  {
    id: 'cmp-rsvp',
    fitur: 'Konfirmasi Kehadiran (RSVP) & Ucapan',
    keterangan: 'Tamu mengisi kehadiran dan menulis ucapan langsung di undangan',
    basic: 'Tersedia',
    premium: 'Dengan Moderasi',
    eksklusif: 'Dengan Moderasi',
    utama: false,
  },
  {
    id: 'cmp-countdown',
    fitur: 'Hitung Mundur & Google Maps',
    keterangan: 'Penghitung waktu menuju acara dan tautan lokasi',
    basic: true,
    premium: true,
    eksklusif: true,
    utama: false,
  },
  {
    id: 'cmp-kisah',
    fitur: 'Bagian Kisah Cinta',
    keterangan: 'Linimasa perjalanan cinta pasangan',
    basic: false,
    premium: true,
    eksklusif: true,
    utama: false,
  },
  {
    id: 'cmp-kalender',
    fitur: 'Simpan ke Kalender (.ics)',
    keterangan: 'Tamu menyimpan jadwal acara ke kalender HP',
    basic: false,
    premium: true,
    eksklusif: true,
    utama: false,
  },
  {
    id: 'cmp-versi',
    fitur: 'Riwayat Versi Undangan',
    keterangan: 'Kembalikan undangan ke versi sebelumnya',
    basic: false,
    premium: false,
    eksklusif: true,
    utama: false,
  },
];

export const PRICING_FAQ_ITEMS: FaqItem[] = [
  {
    id: 'pfaq-1',
    pertanyaan: 'Apakah harga yang tertera sudah final atau ada biaya bulanan?',
    jawaban:
      'Harga bersifat sekali bayar untuk satu acara pernikahan sesuai masa aktif paket. Tidak ada biaya perpanjangan otomatis ataupun potongan komisi dari amplop digital tamu Anda.',
  },
  {
    id: 'pfaq-2',
    pertanyaan: 'Apakah saya bisa upgrade dari paket Basic ke Premium di kemudian hari?',
    jawaban:
      'Tentu. Anda dapat memulai dari paket Basic atau draf gratis, lalu melakukan upgrade ke paket Premium atau Eksklusif kapan saja hanya dengan membayar selisih harganya.',
  },
  {
    id: 'pfaq-3',
    pertanyaan: 'Bagaimana cara menggunakan kode promo?',
    jawaban:
      'Masukkan kode promo (contoh: HEMAT10) pada kolom kode promo di halaman Harga atau saat proses Checkout untuk mendapatkan potongan langsung sebesar 10%.',
  },
  {
    id: 'pfaq-4',
    pertanyaan: 'Apa yang terjadi jika masa aktif undangan berakhir?',
    jawaban:
      'Sebelum masa aktif berakhir, Anda tetap dapat mengunduh seluruh data RSVP dan kenangan ucapan doa tamu dalam format CSV. Tautan publik kemudian akan menampilkan halaman pemberitahuan bahwa acara telah selesai.',
  },
];

export const MOCK_PROMO_CODES: Record<string, PromoCodeItem> = {
  HEMAT10: {
    kode: 'HEMAT10',
    diskonPersen: 10,
    deskripsi: 'Potongan 10% untuk seluruh paket undangan pernikahan.',
  },
};

export const FILTER_COLOR_SWATCHES: Array<{ id: string; label: string; hex: string }> = [
  { id: 'all', label: 'Semua Warna', hex: 'transparent' },
  { id: 'ivory', label: 'Ivory & Krem', hex: '#FBF7F2' },
  { id: 'rose', label: 'Rose Clay & Terakota', hex: '#B8665A' },
  { id: 'sage', label: 'Sage & Hijau Daun', hex: '#7C8F7A' },
  { id: 'gold', label: 'Emas & Klasik', hex: '#C9A66B' },
  { id: 'dark', label: 'Gelap & Marun', hex: '#2B2320' },
];
