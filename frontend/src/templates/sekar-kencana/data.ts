import type { SambutanSuara } from '../../types';

/**
 * Data contoh untuk template "Sekar Kencana".
 * Semua konten undangan ada di sini — ganti nilai di objek ini untuk
 * pasangan lain tanpa menyentuh komponen.
 */

export interface SKPerson {
  namaPanggilan: string;
  namaLengkap: string;
  keterangan: string; // "Putri kedua dari"
  orangTua: string;
  foto: string;
  instagram?: string;
}

export interface SKEvent {
  id: string;
  jenis: 'akad' | 'resepsi';
  nama: string;
  tanggal: string; // YYYY-MM-DD
  jamMulai: string;
  jamSelesai: string;
  lokasi: string;
  alamat: string;
  /** Kueri yang dipakai Google Maps embed & tombol arah. */
  petaQuery: string;
  /** Tautan peta dari editor; bila ada dipakai untuk tombol "Petunjuk Arah". */
  linkPeta?: string;
}

/** Bagian yang bisa disembunyikan lewat pengaturan section di editor. */
export type SKSectionKey = 'couple' | 'countdown' | 'events' | 'gallery' | 'loveStory' | 'rsvp' | 'gift' | 'wishes' | 'closing';

export interface SKStory {
  tahun: string;
  judul: string;
  cerita: string;
  ikon: 'pertemuan' | 'surat' | 'cincin' | 'janji';
}

export interface SKAccount {
  jenis: 'bank' | 'ewallet';
  penyedia: string;
  nomor: string;
  atasNama: string;
}

export interface SKWish {
  id: string;
  nama: string;
  hadir?: 'hadir' | 'tidak' | 'ragu';
  pesan: string;
  waktu: string; // ISO
}

export interface SKData {
  inisial: [string, string];
  wanita: SKPerson;
  pria: SKPerson;
  /** Tanggal & jam utama untuk hitung mundur (ISO, zona lokal acara). */
  waktuUtama: string;
  zonaWaktu: 'WIB' | 'WITA' | 'WIT';
  kutipan: { teks: string; sumber: string };
  salam: string;
  pembuka: string;
  acara: SKEvent[];
  kisah: SKStory[];
  galeri: { url: string; caption: string }[];
  hadiah: { rekening: SKAccount[]; alamatKado: string };
  ucapanAwal: SKWish[];
  penutup: string;
  musik: { url: string; judul: string; mulaiDetik: number };
  /** Bagian yang dimatikan di editor (default: semua tampil). */
  sembunyikan?: SKSectionKey[];
  /** Bila diisi, RSVP & ucapan disimpan ke dataLayer undangan ini. */
  invitationId?: string;
  /** Sambutan suara pengantin, tampil setelah sampul dibuka (opsional). */
  sambutan?: SambutanSuara;
  /** Foto sampul untuk layar sambutan (opsional). */
  fotoSampul?: string;
}

const foto = (seed: string, w = 800, h = 1000) => `https://picsum.photos/seed/${seed}/${w}/${h}`;

export const sekarKencanaData: SKData = {
  inisial: ['A', 'R'],
  wanita: {
    namaPanggilan: 'Ayudia',
    namaLengkap: 'Ayudia Kirana Putri, S.Ds.',
    keterangan: 'Putri kedua dari',
    orangTua: 'Bapak Hendra Wijaya & Ibu Ratna Sari',
    foto: foto('sekar-bride-portrait'),
    instagram: 'ayudiakirana',
  },
  pria: {
    namaPanggilan: 'Raka',
    namaLengkap: 'Raka Aditya Pratama, S.T.',
    keterangan: 'Putra pertama dari',
    orangTua: 'Bapak Bambang Susilo & Ibu Dewi Lestari',
    foto: foto('sekar-groom-portrait'),
    instagram: 'rakaaditya',
  },
  waktuUtama: '2027-02-14T08:00:00+07:00',
  zonaWaktu: 'WIB',
  salam: 'Assalamu’alaikum Warahmatullahi Wabarakatuh',
  pembuka:
    'Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud menyelenggarakan pernikahan putra-putri kami. Merupakan kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.',
  kutipan: {
    teks:
      'Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup dari jenismu sendiri, supaya kamu merasa tenteram kepadanya, dan dijadikan-Nya di antaramu rasa kasih dan sayang.',
    sumber: 'QS. Ar-Rum : 21',
  },
  acara: [
    {
      id: 'akad',
      jenis: 'akad',
      nama: 'Akad Nikah',
      tanggal: '2027-02-14',
      jamMulai: '08.00',
      jamSelesai: '10.00',
      lokasi: 'Masjid Agung Al-Azhar',
      alamat: 'Jl. Sisingamangaraja, Kebayoran Baru, Jakarta Selatan',
      petaQuery: 'Masjid Agung Al-Azhar Jakarta',
    },
    {
      id: 'resepsi',
      jenis: 'resepsi',
      nama: 'Resepsi Pernikahan',
      tanggal: '2027-02-14',
      jamMulai: '11.00',
      jamSelesai: '14.00',
      lokasi: 'Taman Kencana Ballroom',
      alamat: 'Jl. Taman Kencana No. 3, Bogor Tengah, Kota Bogor',
      petaQuery: 'Taman Kencana Bogor',
    },
  ],
  kisah: [
    {
      tahun: '2019',
      judul: 'Pertemuan Pertama',
      cerita:
        'Sebuah lokakarya ilustrasi di Bandung mempertemukan kami. Satu meja, dua cangkir teh, dan obrolan tentang warna senja yang tak kunjung selesai.',
      ikon: 'pertemuan',
    },
    {
      tahun: '2021',
      judul: 'Surat-Surat Jarak Jauh',
      cerita:
        'Raka bertugas di Balikpapan. Kami saling berkirim kartu pos bergambar setiap bulan — kini tersimpan rapi dalam satu kotak kayu.',
      ikon: 'surat',
    },
    {
      tahun: '2025',
      judul: 'Lamaran di Kebun Teh',
      cerita:
        'Di antara kabut pagi Puncak, Raka berlutut dengan cincin sederhana dan sebuket mawar. Jawabannya, tentu saja, iya.',
      ikon: 'cincin',
    },
    {
      tahun: '2027',
      judul: 'Menuju Janji Suci',
      cerita:
        'Dengan restu kedua keluarga, kami melangkah ke babak baru. Terima kasih telah menjadi bagian dari cerita ini.',
      ikon: 'janji',
    },
  ],
  galeri: [
    { url: foto('sekar-gal-01'), caption: 'Pagi di kebun teh' },
    { url: foto('sekar-gal-02', 800, 600), caption: 'Senja pertama' },
    { url: foto('sekar-gal-03'), caption: 'Bunga untukmu' },
    { url: foto('sekar-gal-04', 800, 600), caption: 'Jalan pulang' },
    { url: foto('sekar-gal-05'), caption: 'Tawa di beranda' },
    { url: foto('sekar-gal-06'), caption: 'Hari lamaran' },
    { url: foto('sekar-gal-07', 800, 600), caption: 'Kartu pos dari jauh' },
    { url: foto('sekar-gal-08'), caption: 'Selamanya' },
  ],
  hadiah: {
    rekening: [
      { jenis: 'bank', penyedia: 'Bank BCA', nomor: '1234567890', atasNama: 'Ayudia Kirana Putri' },
      { jenis: 'bank', penyedia: 'Bank Mandiri', nomor: '1370012345678', atasNama: 'Raka Aditya Pratama' },
      { jenis: 'ewallet', penyedia: 'GoPay', nomor: '081234567890', atasNama: 'Ayudia Kirana Putri' },
    ],
    alamatKado: 'Jl. Melati Putih No. 12, RT 03/RW 05, Bogor Utara, Kota Bogor 16152',
  },
  ucapanAwal: [
    {
      id: 'w1',
      nama: 'Nadia & Fikri',
      hadir: 'hadir',
      pesan: 'Selamat menempuh hidup baru, Ayu & Raka! Semoga menjadi keluarga yang sakinah, mawaddah, warahmah.',
      waktu: '2026-11-02T09:12:00+07:00',
    },
    {
      id: 'w2',
      nama: 'Tante Rina',
      hadir: 'hadir',
      pesan: 'Bahagia sekali melihat kalian berdua. Doa terbaik dari kami sekeluarga di Surabaya.',
      waktu: '2026-11-04T19:40:00+07:00',
    },
    {
      id: 'w3',
      nama: 'Dimas',
      hadir: 'ragu',
      pesan: 'Akhirnya! Kartu posnya jadi saksi ya. Semoga langgeng sampai kakek nenek.',
      waktu: '2026-11-07T21:05:00+07:00',
    },
  ],
  penutup:
    'Merupakan suatu kebahagiaan dan kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir untuk memberikan doa restu. Atas kehadiran dan doanya, kami ucapkan terima kasih.',
  musik: {
    url: '/assets/audio/di-akhir-perang.mp3',
    judul: 'Nadin Amizah — Di Akhir Perang',
    mulaiDetik: 54,
  },
};
