import { InvitationConfig } from '../../types';

export type SchemaFieldType =
  | 'text'
  | 'textarea'
  | 'date'
  | 'time'
  | 'select'
  | 'toggle'
  | 'color'
  | 'font'
  | 'image'
  | 'imageList'
  | 'repeater'
  | 'music'
  | 'voiceGreeting'
  | 'sectionOrder'
  | 'coverSelector'
  | 'slug';

export type SchemaGroupId =
  | 'mempelai'
  | 'acara'
  | 'galeri'
  | 'kisahCinta'
  | 'musik'
  | 'amplopDigital'
  | 'tampilan'
  | 'pengaturanUndangan';

export interface SchemaFieldOption {
  label: string;
  value: string;
  deskripsi?: string;
}

export interface SchemaSubFieldDefinition {
  key: string;
  label: string;
  tipe: 'text' | 'textarea' | 'date' | 'time' | 'select' | 'image';
  wajib?: boolean;
  placeholder?: string;
  opsi?: SchemaFieldOption[];
}

export interface SchemaFieldDefinition {
  key: string; // dot-separated path in EditorFormValue
  label: string;
  tipe: SchemaFieldType;
  grup: SchemaGroupId;
  wajib?: boolean;
  placeholder?: string;
  bantuan?: string;
  opsi?: SchemaFieldOption[];
  warnaSwatches?: string[];
  itemLabel?: string;
  addButtonLabel?: string;
  defaultItem?: Record<string, unknown>;
  itemFields?: SchemaSubFieldDefinition[];
}

export interface SchemaGroupMetadata {
  id: SchemaGroupId;
  nomor: number;
  judul: string;
  deskripsi: string;
}

export interface InvitationSchema {
  schemaVersion: number;
  groups: SchemaGroupMetadata[];
  fields: SchemaFieldDefinition[];
}

/**
 * Nilai gabungan yang diedit oleh SchemaForm (mencakup InvitationConfig + metadata slug & privasi).
 */
export interface EditorFormValue extends InvitationConfig {
  undanganMeta: {
    slug: string;
    kataSandi?: string;
    kedaluwarsa?: string;
  };
}

export const CURRENT_SCHEMA_VERSION = 1;

export const ALLOWED_HEADING_FONTS: SchemaFieldOption[] = [
  {
    label: 'Playfair Display',
    value: 'Playfair Display',
    deskripsi: 'Serif editorial klasik dengan kontras elegan',
  },
  {
    label: 'Cormorant Garamond',
    value: 'Cormorant Garamond',
    deskripsi: 'Serif puitis bernuansa sastra & adat halus',
  },
  {
    label: 'Great Vibes',
    value: 'Great Vibes',
    deskripsi: 'Kaligrafi tulisan tangan formal nan romantis',
  },
  {
    label: 'Dancing Script',
    value: 'Dancing Script',
    deskripsi: 'Tulisan tangan kasual yang hangat & akrab',
  },
];

export const ALLOWED_BODY_FONTS: SchemaFieldOption[] = [
  {
    label: 'Plus Jakarta Sans',
    value: 'Plus Jakarta Sans',
    deskripsi: 'Sans-serif modern yang bersih & sangat mudah dibaca di HP',
  },
  {
    label: 'Inter',
    value: 'Inter',
    deskripsi: 'Sans-serif netral dengan keterbacaan tinggi',
  },
  {
    label: 'Cormorant Garamond',
    value: 'Cormorant Garamond',
    deskripsi: 'Serif klasik untuk tampilan surat undangan tradisional',
  },
];

export const DEFAULT_COLOR_SWATCHES = [
  '#B8665A', // Rose Clay
  '#C89D54', // Champagne Gold
  '#5A6B5C', // Sage Leaf
  '#7D2027', // Merah Bata Nusantara
  '#1F3A5F', // Midnight Navy
  '#6B4F3B', // Warm Espresso
  '#8C4A5E', // Plum Berry
  '#2B2320', // Deep Charcoal
];

export const SCHEMA_GROUPS: SchemaGroupMetadata[] = [
  {
    id: 'mempelai',
    nomor: 1,
    judul: '1. Data Mempelai',
    deskripsi: 'Profil lengkap mempelai wanita & pria, nama orang tua, foto potret, dan salam pembuka.',
  },
  {
    id: 'acara',
    nomor: 2,
    judul: '2. Acara',
    deskripsi: 'Zona waktu Indonesia (WIB/WITA/WIT) serta daftar rangkaian acara akad, pemberkatan, atau resepsi.',
  },
  {
    id: 'galeri',
    nomor: 3,
    judul: '3. Foto & Galeri',
    deskripsi: 'Unggah foto pre-wedding (otomatis dikompres ke WebP di browser) dan atur urutannya.',
  },
  {
    id: 'kisahCinta',
    nomor: 4,
    judul: '4. Kisah Cinta',
    deskripsi: 'Linimasa perjalanan cinta dari awal bertemu hingga menuju pelaminan.',
  },
  {
    id: 'musik',
    nomor: 5,
    judul: '5. Musik & Sambutan Suara',
    deskripsi: 'Pilih musik latar dan rekam sambutan suara pengantin untuk menyapa tamu.',
  },
  {
    id: 'amplopDigital',
    nomor: 6,
    judul: '6. Amplop Digital',
    deskripsi: 'Daftar nomor rekening bank, kode QRIS, serta alamat pengiriman kado fisik.',
  },
  {
    id: 'tampilan',
    nomor: 7,
    judul: '7. Pengaturan Tampilan',
    deskripsi: 'Warna aksen, tipografi, urutan section, bahasa, partikel, serta jenis sampul 2D/3D.',
  },
  {
    id: 'pengaturanUndangan',
    nomor: 8,
    judul: '8. Pengaturan Undangan',
    deskripsi: 'Tautan unik (slug), kata sandi opsional, tanggal kedaluwarsa, dan kalimat penutup.',
  },
];

export const invitationSchemaV1: InvitationSchema = {
  schemaVersion: CURRENT_SCHEMA_VERSION,
  groups: SCHEMA_GROUPS,
  fields: [
    // ========================================================================
    // 1. DATA MEMPELAI
    // ========================================================================
    {
      key: 'mempelai.wanita.namaLengkap',
      label: 'Nama Lengkap Mempelai Wanita',
      tipe: 'text',
      grup: 'mempelai',
      wajib: true,
      placeholder: 'Contoh: Larasati Ayuningtyas, S.Ars.',
    },
    {
      key: 'mempelai.wanita.namaPanggilan',
      label: 'Nama Panggilan Wanita',
      tipe: 'text',
      grup: 'mempelai',
      wajib: true,
      placeholder: 'Contoh: Laras',
      bantuan: 'Ditampilkan sebagai judul utama pada sampul undangan.',
    },
    {
      key: 'mempelai.wanita.orangTua',
      label: 'Keterangan Orang Tua Wanita',
      tipe: 'text',
      grup: 'mempelai',
      wajib: true,
      placeholder: 'Putri pertama dari Bapak Hendra Wijaya & Ibu Ratna Sari',
    },
    {
      key: 'mempelai.wanita.foto',
      label: 'Foto Potret Mempelai Wanita',
      tipe: 'image',
      grup: 'mempelai',
      bantuan: 'Seret foto ke sini atau klik untuk memilih. Otomatis dikompres ke WebP.',
    },
    {
      key: 'mempelai.wanita.instagram',
      label: 'Akun Instagram Wanita (Opsional)',
      tipe: 'text',
      grup: 'mempelai',
      placeholder: '@larasati.ayu',
    },
    {
      key: 'mempelai.pria.namaLengkap',
      label: 'Nama Lengkap Mempelai Pria',
      tipe: 'text',
      grup: 'mempelai',
      wajib: true,
      placeholder: 'Contoh: Bima Sakti Pratama, M.T.',
    },
    {
      key: 'mempelai.pria.namaPanggilan',
      label: 'Nama Panggilan Pria',
      tipe: 'text',
      grup: 'mempelai',
      wajib: true,
      placeholder: 'Contoh: Bima',
      bantuan: 'Ditampilkan berdampingan dengan nama panggilan wanita.',
    },
    {
      key: 'mempelai.pria.orangTua',
      label: 'Keterangan Orang Tua Pria',
      tipe: 'text',
      grup: 'mempelai',
      wajib: true,
      placeholder: 'Putra kedua dari Bapak Surya Pratama & Ibu Dewi Kusuma',
    },
    {
      key: 'mempelai.pria.foto',
      label: 'Foto Potret Mempelai Pria',
      tipe: 'image',
      grup: 'mempelai',
      bantuan: 'Seret foto ke sini atau klik untuk memilih. Otomatis dikompres ke WebP.',
    },
    {
      key: 'mempelai.pria.instagram',
      label: 'Akun Instagram Pria (Opsional)',
      tipe: 'text',
      grup: 'mempelai',
      placeholder: '@bimapratama',
    },
    {
      key: 'teksKustom.salamPembuka',
      label: 'Teks Salam Pembuka',
      tipe: 'textarea',
      grup: 'mempelai',
      wajib: true,
      placeholder: 'Dengan memohon rahmat dan ridho Tuhan Yang Maha Esa...',
    },
    {
      key: 'teksKustom.kutipan',
      label: 'Kutipan Doa / Ayat Suci (Opsional)',
      tipe: 'textarea',
      grup: 'mempelai',
      placeholder: 'Dan di antara tanda-tanda kekuasaan-Nya...',
    },
    {
      key: 'teksKustom.sumberKutipan',
      label: 'Sumber Kutipan / Ayat',
      tipe: 'text',
      grup: 'mempelai',
      placeholder: 'Contoh: QS. Ar-Rum: 21',
    },

    // ========================================================================
    // 2. ACARA (Zona Waktu + Repeater)
    // ========================================================================
    {
      key: 'zonaWaktu',
      label: 'Zona Waktu Acara',
      tipe: 'select',
      grup: 'acara',
      wajib: true,
      bantuan: 'Menentukan perhitungan waktu mundur (countdown) secara akurat.',
      opsi: [
        { label: 'WIB — Waktu Indonesia Barat (UTC+7)', value: 'WIB' },
        { label: 'WITA — Waktu Indonesia Tengah (UTC+8)', value: 'WITA' },
        { label: 'WIT — Waktu Indonesia Timur (UTC+9)', value: 'WIT' },
      ],
    },
    {
      key: 'acara',
      label: 'Daftar Rangkaian Acara',
      tipe: 'repeater',
      grup: 'acara',
      wajib: true,
      itemLabel: 'Acara',
      addButtonLabel: 'Tambah Jadwal Acara',
      bantuan: 'Anda dapat menambahkan Akad/Pemberkatan, Upacara Adat, maupun Resepsi.',
      defaultItem: {
        id: '',
        nama: 'Resepsi Pernikahan',
        tanggal: '2026-12-12',
        jamMulai: '11:00',
        jamSelesai: '14:00',
        lokasi: 'Gedung Serbaguna / Taman',
        alamat: 'Jl. Jenderal Sudirman No. 10, Jakarta',
        linkPeta: 'https://maps.google.com/?q=Jakarta',
      },
      itemFields: [
        {
          key: 'nama',
          label: 'Nama Acara',
          tipe: 'text',
          wajib: true,
          placeholder: 'Contoh: Akad Nikah / Resepsi Malam',
        },
        {
          key: 'tanggal',
          label: 'Tanggal Acara',
          tipe: 'date',
          wajib: true,
        },
        {
          key: 'jamMulai',
          label: 'Jam Mulai',
          tipe: 'time',
          wajib: true,
        },
        {
          key: 'jamSelesai',
          label: 'Jam Selesai',
          tipe: 'text',
          wajib: true,
          placeholder: 'Contoh: 10:00 atau Selesai',
        },
        {
          key: 'lokasi',
          label: 'Nama Gedung / Tempat',
          tipe: 'text',
          wajib: true,
          placeholder: 'Contoh: Rumah Kaca Botanika Senayan',
        },
        {
          key: 'alamat',
          label: 'Alamat Lengkap',
          tipe: 'textarea',
          wajib: true,
          placeholder: 'Jl. Asia Afrika No. 18, Jakarta Pusat',
        },
        {
          key: 'linkPeta',
          label: 'Tautan Google Maps',
          tipe: 'text',
          placeholder: 'https://maps.google.com/?q=...',
        },
      ],
    },

    // ========================================================================
    // 3. FOTO & GALERI
    // ========================================================================
    {
      key: 'fotoSampul',
      label: 'Foto Sampul Utama / Background Hero',
      tipe: 'image',
      grup: 'galeri',
      bantuan:
        'Foto utama pasangan berbusana adat / pre-wedding untuk latar belakang sampul undangan dan panel layar penuh desktop.',
    },
    {
      key: 'galeri',
      label: 'Album Foto Pre-Wedding & Galeri',
      tipe: 'imageList',
      grup: 'galeri',
      bantuan:
        'Seret beberapa foto sekaligus. Gambar otomatis dikompres ke WebP di browser. Urutkan dengan drag-and-drop atau tombol Naik/Turun.',
    },

    // ========================================================================
    // 4. KISAH CINTA (Repeater)
    // ========================================================================
    {
      key: 'kisahCinta',
      label: 'Momen Perjalanan Cinta',
      tipe: 'repeater',
      grup: 'kisahCinta',
      itemLabel: 'Momen',
      addButtonLabel: 'Tambah Momen Kisah Cinta',
      bantuan: 'Kosongkan daftar ini bila Anda tidak ingin menampilkan section Kisah Cinta.',
      defaultItem: {
        tahun: '2025',
        judul: 'Momen Spesial',
        cerita: 'Ceritakan kisah singkat yang berkesan pada tahun ini.',
        foto: 'https://picsum.photos/seed/momen-spesial/800/1000',
      },
      itemFields: [
        {
          key: 'tahun',
          label: 'Tahun / Periode',
          tipe: 'text',
          wajib: true,
          placeholder: 'Contoh: 2022',
        },
        {
          key: 'judul',
          label: 'Judul Momen',
          tipe: 'text',
          wajib: true,
          placeholder: 'Contoh: Pertemuan Pertama',
        },
        {
          key: 'cerita',
          label: 'Cerita Singkat',
          tipe: 'textarea',
          wajib: true,
          placeholder: 'Tuliskan cerita singkat momen tersebut...',
        },
        {
          key: 'foto',
          label: 'Foto Momen (Opsional)',
          tipe: 'image',
        },
      ],
    },

    // ========================================================================
    // 5. MUSIK
    // ========================================================================
    {
      key: 'musik',
      label: 'Pengaturan Musik Latar',
      tipe: 'music',
      grup: 'musik',
      bantuan:
        'Pilih dari koleksi musik romantis kami (klik "Dengar Dulu") atau unggah berkas MP3 sendiri untuk paket Premium ke atas.',
    },
    {
      key: 'sambutan',
      label: 'Sambutan Suara Pengantin',
      tipe: 'voiceGreeting',
      grup: 'musik',
      bantuan:
        'Rekam ucapan selamat datang dengan suara Anda sendiri (maks. 60 detik). Tamu mendengarnya sesaat setelah membuka sampul, sebelum masuk ke isi undangan; musik latar menyusul setelahnya.',
    },

    // ========================================================================
    // 6. AMPLOP DIGITAL
    // ========================================================================
    {
      key: 'amplopDigital.rekening',
      label: 'Daftar Rekening Bank / E-Wallet',
      tipe: 'repeater',
      grup: 'amplopDigital',
      itemLabel: 'Rekening',
      addButtonLabel: 'Tambah Rekening Baru',
      defaultItem: {
        bank: 'Bank Central Asia (BCA)',
        nomor: '',
        atasNama: '',
      },
      itemFields: [
        {
          key: 'bank',
          label: 'Nama Bank / Dompet Digital',
          tipe: 'select',
          wajib: true,
          opsi: [
            { label: 'Bank Central Asia (BCA)', value: 'Bank Central Asia (BCA)' },
            { label: 'Bank Mandiri', value: 'Bank Mandiri' },
            { label: 'Bank Rakyat Indonesia (BRI)', value: 'Bank Rakyat Indonesia (BRI)' },
            { label: 'Bank Negara Indonesia (BNI)', value: 'Bank Negara Indonesia (BNI)' },
            { label: 'Bank Syariah Indonesia (BSI)', value: 'Bank Syariah Indonesia (BSI)' },
            { label: 'GoPay / OVO / DANA', value: 'GoPay / OVO / DANA' },
          ],
        },
        {
          key: 'nomor',
          label: 'Nomor Rekening / Nomor Tujuan',
          tipe: 'text',
          wajib: true,
          placeholder: 'Contoh: 8720194821',
        },
        {
          key: 'atasNama',
          label: 'Atas Nama Pemilik Rekening',
          tipe: 'text',
          wajib: true,
          placeholder: 'Contoh: Larasati Ayuningtyas',
        },
      ],
    },
    {
      key: 'amplopDigital.qris',
      label: 'Gambar Kode QRIS (Opsional)',
      tipe: 'image',
      grup: 'amplopDigital',
      bantuan: 'Unggah gambar kode QRIS agar tamu dapat memindai langsung dari undangan.',
    },
    {
      key: 'amplopDigital.alamatKado',
      label: 'Alamat Pengiriman Kado Fisik (Opsional)',
      tipe: 'textarea',
      grup: 'amplopDigital',
      placeholder: 'Jl. Cempaka Putih Tengah No. 42, Jakarta Pusat (Penerima: Laras / Bima)',
    },

    // ========================================================================
    // 7. PENGATURAN TAMPILAN
    // ========================================================================
    {
      key: 'tampilan.warnaAksen',
      label: 'Warna Aksen Undangan',
      tipe: 'color',
      grup: 'tampilan',
      warnaSwatches: DEFAULT_COLOR_SWATCHES,
      bantuan: 'Pilih dari palet kurasi atau masukkan kode warna HEX kustom.',
    },
    {
      key: 'tampilan.fontJudul',
      label: 'Tipografi Judul & Nama Mempelai',
      tipe: 'font',
      grup: 'tampilan',
      opsi: ALLOWED_HEADING_FONTS,
      bantuan: 'Setiap kartu di bawah menampilkan pratinjau langsung nama panggilan mempelai.',
    },
    {
      key: 'tampilan.fontIsi',
      label: 'Tipografi Teks Isi',
      tipe: 'font',
      grup: 'tampilan',
      opsi: ALLOWED_BODY_FONTS,
    },
    {
      key: 'tampilan.jenisSampul',
      label: 'Jenis Sampul Pembuka (2D & 3D)',
      tipe: 'coverSelector',
      grup: 'tampilan',
      bantuan:
        'Hanya menampilkan varian sampul yang didukung oleh tema aktif dan sesuai dengan tingkatan paket Anda.',
    },
    {
      key: 'tampilan.efek3D',
      label: 'Aktifkan Efek Interaktif 3D',
      tipe: 'toggle',
      grup: 'tampilan',
      bantuan:
        'Bila dimatikan, sampul akan otomatis menggunakan mode 2D klasik yang hemat baterai.',
    },
    {
      key: 'tampilan.partikel',
      label: 'Efek Partikel Latar',
      tipe: 'select',
      grup: 'tampilan',
      opsi: [
        { label: 'Tanpa Partikel (Bersih)', value: 'none' },
        { label: 'Kelopak Bunga Gugur (Petals)', value: 'petals' },
        { label: 'Kilau Cahaya Emas (Sparkles)', value: 'sparkles' },
        { label: 'Dedaunan Botanikal (Leaves)', value: 'leaves' },
      ],
    },
    {
      key: 'bahasa',
      label: 'Bahasa Antarmuka Undangan',
      tipe: 'select',
      grup: 'tampilan',
      opsi: [
        { label: 'Bahasa Indonesia (ID)', value: 'id' },
        { label: 'English (EN)', value: 'en' },
      ],
    },
    {
      key: 'sections',
      label: 'Urutan & Visibilitas Section',
      tipe: 'sectionOrder',
      grup: 'tampilan',
      bantuan:
        'Seret (drag-and-drop) atau gunakan tombol panah untuk mengubah urutan section, serta sakelar untuk menyembunyikan section tertentu.',
    },

    // ========================================================================
    // 8. PENGATURAN UNDANGAN
    // ========================================================================
    {
      key: 'undanganMeta.slug',
      label: 'Slug Tautan Unik Undangan',
      tipe: 'slug',
      grup: 'pengaturanUndangan',
      wajib: true,
      placeholder: 'laras-bima',
      bantuan: 'Gunakan 3–60 karakter: huruf kecil, angka, dan tanda hubung (-). Contoh: sakralin.id/s/laras-bima',
    },
    {
      key: 'undanganMeta.kataSandi',
      label: 'Kata Sandi Undangan (Opsional)',
      tipe: 'text',
      grup: 'pengaturanUndangan',
      placeholder: 'Kosongkan bila undangan terbuka untuk umum',
      bantuan: 'Bila diisi, tamu harus memasukkan kata sandi ini sebelum membuka undangan.',
    },
    {
      key: 'undanganMeta.kedaluwarsa',
      label: 'Tanggal Kedaluwarsa Tautan (Opsional)',
      tipe: 'date',
      grup: 'pengaturanUndangan',
      bantuan: 'Setelah melewati tanggal ini, undangan akan menampilkan pemberitahuan masa aktif berakhir.',
    },
    {
      key: 'teksKustom.penutup',
      label: 'Kalimat Penutup & Ucapan Terima Kasih',
      tipe: 'textarea',
      grup: 'pengaturanUndangan',
      wajib: true,
      placeholder: 'Merupakan suatu kehormatan dan kebahagiaan bagi kami...',
    },
  ],
};
