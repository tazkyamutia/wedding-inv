import { Invitation } from '../types';

export const sampleInvitation: Invitation = {
  id: 'inv-laras-bima',
  ownerId: 'usr-01',
  templateId: 'tpl-01',
  slug: 'laras-bima',
  status: 'terbit',
  tanggalAcara: '2026-12-12T08:00:00+07:00',
  privasi: {},
  config: {
    schemaVersion: 1,
    bahasa: 'id',
    zonaWaktu: 'WIB',
    mempelai: {
      wanita: {
        namaLengkap: 'Larasati Ayuningtyas, S.Ars.',
        namaPanggilan: 'Laras',
        orangTua: 'Putri pertama dari Bapak Hendra Wijaya & Ibu Ratna Sari',
        foto: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1200&h=1800&q=85',
        instagram: '@larasati.ayu',
      },
      pria: {
        namaLengkap: 'Bima Sakti Pratama, M.T.',
        namaPanggilan: 'Bima',
        orangTua: 'Putra kedua dari Bapak Surya Pratama & Ibu Dewi Kusuma',
        foto: 'https://picsum.photos/seed/warm-suit-boutonniere/800/1000',
        instagram: '@bimapratama',
      },
    },
    acara: [
      {
        id: 'acr-01',
        nama: 'Akad Nikah',
        tanggal: '2026-12-12',
        jamMulai: '08:00',
        jamSelesai: '10:00',
        lokasi: 'Rumah kaca Botanika Senayan',
        alamat: 'Jl. Asia Afrika No. 18, Gelora, Tanah Abang, Jakarta Pusat',
        linkPeta: 'https://maps.google.com/?q=Senayan+Jakarta',
      },
      {
        id: 'acr-02',
        nama: 'Upacara Panggih & Adat',
        tanggal: '2026-12-12',
        jamMulai: '10:30',
        jamSelesai: '12:00',
        lokasi: 'Pendopo Utama Botanika Senayan',
        alamat: 'Jl. Asia Afrika No. 18, Gelora, Tanah Abang, Jakarta Pusat',
        linkPeta: 'https://maps.google.com/?q=Senayan+Jakarta',
      },
      {
        id: 'acr-03',
        nama: 'Resepsi Malam',
        tanggal: '2026-12-12',
        jamMulai: '18:30',
        jamSelesai: '21:30',
        lokasi: 'Grand Glasshouse Hall',
        alamat: 'Jl. Asia Afrika No. 18, Gelora, Tanah Abang, Jakarta Pusat',
        linkPeta: 'https://maps.google.com/?q=Senayan+Jakarta',
      },
    ],
    kisahCinta: [
      {
        tahun: '2021',
        judul: 'Pertemuan di Pameran Arsitektur',
        cerita:
          'Berawal dari diskusi hangat mengenai ruang terbuka hijau di sebuah pameran desain di Bandung, kami menyadari memiliki ketertarikan yang sama pada seni dan kopi sore.',
        foto: 'https://picsum.photos/seed/architecture-gallery-2021/800/1000',
      },
      {
        tahun: '2022',
        judul: 'Perjalanan Pertama ke Yogyakarta',
        cerita:
          'Menyusuri sudut kota tua dan menikmati senja di perbukitan selatan memperkuat keyakinan bahwa kami saling melengkapi dalam kesederhanaan.',
        foto: 'https://picsum.photos/seed/yogya-sunset-hills/800/1000',
      },
      {
        tahun: '2024',
        judul: 'Komitmen Bersama',
        cerita:
          'Setelah melewati berbagai proyek dan jarak antar kota, kami memutuskan untuk menyatukan langkah dan merencanakan masa depan bersama.',
        foto: 'https://picsum.photos/seed/coffee-ring-journal/800/1000',
      },
      {
        tahun: '2026',
        judul: 'Lamaran Hangat Bersama Keluarga',
        cerita:
          'Di bawah teduhnya halaman rumah keluarga, kedua keluarga besar bertemu dan merestui niat suci kami menuju ikatan pernikahan.',
        foto: 'https://picsum.photos/seed/engagement-flowers-tea/800/1000',
      },
    ],
    galeri: [
      { url: 'https://picsum.photos/seed/larasbima-01/800/1000', caption: 'Senja di Hutan Pinus' },
      { url: 'https://picsum.photos/seed/larasbima-02/800/1000', caption: 'Detail Cincin & Bunga Kering' },
      { url: 'https://picsum.photos/seed/larasbima-03/800/1000', caption: 'Langkah Menuju Hari Bahagia' },
      { url: 'https://picsum.photos/seed/larasbima-04/800/1000', caption: 'Sudut Klasik Kota Tua' },
      { url: 'https://picsum.photos/seed/larasbima-05/800/1000', caption: 'Teduh Pagi Hari' },
      { url: 'https://picsum.photos/seed/larasbima-06/800/1000', caption: 'Harmoni Warna Bumi' },
      { url: 'https://picsum.photos/seed/larasbima-07/800/1000', caption: 'Secangkir Teh Sore' },
      { url: 'https://picsum.photos/seed/larasbima-08/800/1000', caption: 'Buket Mawar Krem' },
      { url: 'https://picsum.photos/seed/larasbima-09/800/1000', caption: 'Siluet Jendela Kayu' },
      { url: 'https://picsum.photos/seed/larasbima-10/800/1000', caption: 'Catatan Tulisan Tangan' },
      { url: 'https://picsum.photos/seed/larasbima-11/800/1000', caption: 'Taman Kaca Saat Senja' },
      { url: 'https://picsum.photos/seed/larasbima-12/800/1000', caption: 'Janji Suci Selamanya' },
    ],
    musik: {
      judul: 'Nadin Amizah - Di Akhir Perang (Reff: Kan Kubisikkan)',
      url: '/assets/audio/di-akhir-perang.mp3',
      mulaiOtomatis: true,
      mulaiDetik: 54,
    },
    amplopDigital: {
      rekening: [
        {
          bank: 'Bank Central Asia (BCA)',
          nomor: '8720194821',
          atasNama: 'Larasati Ayuningtyas',
        },
        {
          bank: 'Bank Mandiri',
          nomor: '1240098271625',
          atasNama: 'Bima Sakti Pratama',
        },
      ],
      qris: 'https://picsum.photos/seed/qris-sample-code/600/600',
      alamatKado: 'Jl. Cempaka Putih Tengah No. 42, Jakarta Pusat 10510 (Penerima: kedua mempelai)',
    },
    sections: [
      { id: 'cover', aktif: true },
      { id: 'couple', aktif: true },
      { id: 'countdown', aktif: true },
      { id: 'events', aktif: true },
      { id: 'loveStory', aktif: true },
      { id: 'gallery', aktif: true },
      { id: 'rsvp', aktif: true },
      { id: 'gift', aktif: true },
      { id: 'wishes', aktif: true },
      { id: 'closing', aktif: true },
    ],
    tampilan: {
      warnaAksen: '#B8665A',
      fontJudul: 'Playfair Display',
      fontIsi: 'Plus Jakarta Sans',
      partikel: 'petals',
      jenisSampul: 'parallax3d',
      efek3D: true,
    },
    teksKustom: {
      salamPembuka:
        'Dengan memohon rahmat dan ridho Tuhan Yang Maha Esa, kami bermaksud mengundang Bapak/Ibu/Saudara/i pada acara pernikahan kami.',
      kutipan:
        'Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup dari jenismu sendiri, supaya kamu cenderung dan merasa tenteram kepadanya.',
      sumberKutipan: 'QS. Ar-Rum: 21',
      penutup:
        'Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir untuk memberikan doa restu kepada kami.',
    },
  },
  versi: [
    {
      id: 'ver-01',
      waktu: '2026-10-15T14:20:00+07:00',
      config: {
        schemaVersion: 1,
        bahasa: 'id',
        zonaWaktu: 'WIB',
        mempelai: {
          wanita: {
            namaLengkap: 'Larasati Ayuningtyas, S.Ars.',
            namaPanggilan: 'Laras',
            orangTua: 'Putri pertama dari Bapak Hendra Wijaya & Ibu Ratna Sari',
            foto: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1200&h=1800&q=85',
          },
          pria: {
            namaLengkap: 'Bima Sakti Pratama, M.T.',
            namaPanggilan: 'Bima',
            orangTua: 'Putra kedua dari Bapak Surya Pratama & Ibu Dewi Kusuma',
            foto: 'https://picsum.photos/seed/warm-suit-boutonniere/800/1000',
          },
        },
        acara: [
          {
            id: 'acr-01',
            nama: 'Akad Nikah',
            tanggal: '2026-12-12',
            jamMulai: '08:00',
            jamSelesai: '10:00',
            lokasi: 'Rumah kaca Botanika Senayan',
            alamat: 'Jl. Asia Afrika No. 18, Gelora, Tanah Abang, Jakarta Pusat',
            linkPeta: 'https://maps.google.com/?q=Senayan+Jakarta',
          },
        ],
        kisahCinta: [],
        galeri: [],
        musik: { judul: 'Alunan Harpa', url: '', mulaiOtomatis: false },
        amplopDigital: { rekening: [] },
        sections: [
          { id: 'cover', aktif: true },
          { id: 'couple', aktif: true },
          { id: 'events', aktif: true },
          { id: 'closing', aktif: true },
        ],
        tampilan: {
          warnaAksen: '#B8665A',
          fontJudul: 'Playfair Display',
          fontIsi: 'Plus Jakarta Sans',
          partikel: 'none',
          jenisSampul: 'parallax3d',
          efek3D: true,
        },
        teksKustom: {
          salamPembuka: 'Kami mengundang Anda di hari bahagia kami.',
          kutipan: 'Cinta menyatukan dua hati dalam satu tujuan.',
          penutup: 'Terima kasih atas doa restu Anda.',
        },
      },
    },
  ],
};
