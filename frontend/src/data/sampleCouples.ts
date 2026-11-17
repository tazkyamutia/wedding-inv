import { ADAT_INPUTS } from '../themes/adat';

export interface SampleCouple {
  wanita: string;
  pria: string;
  /** Sapaan pembuka khas daerah, dipakai sebagai salam pratinjau. */
  salam: string;
  /** Deskripsi busana & riasan pengantin adat khas daerah */
  deskripsiAdat?: string;
  /** Foto pasangan pengantin berbusana adat lengkap (sampul / background hero) */
  fotoSampul?: string;
  /** Foto potret mempelai wanita berhiaskan riasan & mahkota adat */
  fotoWanita?: string;
  /** Foto potret mempelai pria berbusana adat */
  fotoPria?: string;
  /** Galeri foto momen dan busana adat */
  galeri?: Array<{ url: string; caption: string }>;
}

const DEFAULT_COUPLE: SampleCouple = {
  wanita: 'Larasati',
  pria: 'Bima',
  salam: 'The Wedding Of',
  deskripsiAdat: 'Busana Pengantin Modern Indonesia Bernuansa Klasik & Elegan',
  fotoSampul: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1600&q=85',
  fotoWanita: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=85',
  fotoPria: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=85',
  galeri: [
    { url: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=85', caption: 'Momen Bahagia Bersama' },
    { url: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1000&q=85', caption: 'Janji Suci Akad Nikah' },
    { url: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=1000&q=85', caption: 'Resepsi Penuh Kehangatan' },
  ],
};

/**
 * Data mempelai contoh per daerah dengan nama, busana adat, dan foto-foto
 * autentik sesuai kekayaan budaya Nusantara.
 */
const ADAT_COUPLES: Record<string, SampleCouple> = {
  'adat-nusa-tenggara-timur': {
    wanita: 'Rambu Kahi',
    pria: 'Umbu Ndapa',
    salam: 'Pernikahan Adat',
    deskripsiAdat: 'Busana Pengantin Tenun Ikat Sumba NTT (Kain Hinggi & Lau) dengan perhiasan dahi Marapu Mamuli',
    fotoSampul: 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=1600&q=85',
    fotoWanita: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=85',
    fotoPria: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=85',
    galeri: [
      { url: 'https://images.unsplash.com/photo-1591604466107-ec97de577aff?auto=format&fit=crop&w=1000&q=85', caption: 'Keindahan Motif Tenun Ikat Sumba' },
      { url: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1000&q=85', caption: 'Kebersamaan Mempelai Adat Sumba' },
      { url: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1000&q=85', caption: 'Prosesi Adat Belis Penuh Restu' },
      { url: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=1000&q=85', caption: 'Senyum Bahagia di Hari Pernikahan' },
    ],
  },
  'adat-aceh-serambi': {
    wanita: 'Cut Rahmah',
    pria: 'Teuku Iskandar',
    salam: 'Peunikah',
    deskripsiAdat: 'Busana Meukasah & Mahkota Mahligai Suntiang Aceh Hijau Zamrud Emas',
    fotoSampul: 'https://images.unsplash.com/photo-1583939411023-14783179e581?auto=format&fit=crop&w=1600&q=85',
    fotoWanita: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=85',
    fotoPria: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=85',
    galeri: [
      { url: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=85', caption: 'Adat Peusijuek Restu Tetua' },
      { url: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=1000&q=85', caption: 'Pesona Mahkota Suntiang Aceh' },
      { url: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1000&q=85', caption: 'Kemegahan Pelaminan Serambi Mekkah' },
    ],
  },
  'adat-batak-ulos': {
    wanita: 'Rohani Sianturi',
    pria: 'Parulian Siregar',
    salam: 'Pesta Unjuk',
    deskripsiAdat: 'Busana Pengantin Batak Toba dengan Kain Ulos Ragi Hotang & Sortali Emas di Dahi',
    fotoSampul: 'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=1600&q=85',
    fotoWanita: 'https://images.unsplash.com/photo-1522383225653-ed111181a951?auto=format&fit=crop&w=800&q=85',
    fotoPria: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=85',
    galeri: [
      { url: 'https://images.unsplash.com/photo-1591604466107-ec97de577aff?auto=format&fit=crop&w=1000&q=85', caption: 'Pemberian Ulos Hela Pengantin' },
      { url: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1000&q=85', caption: 'Tortor Somba Penuh Hormat' },
      { url: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1000&q=85', caption: 'Pesta Unjuk Adat Batak Toba' },
    ],
  },
  'adat-minang-songket': {
    wanita: 'Rangkayo Syafira',
    pria: 'Sutan Hamdani',
    salam: 'Baralek Gadang',
    deskripsiAdat: 'Busana Pengantin Minang Swarna dengan Mahkota Suntiang Emas & Songket Pandai Sikek Marun',
    fotoSampul: 'https://images.unsplash.com/photo-1522383225653-ed111181a951?auto=format&fit=crop&w=1600&q=85',
    fotoWanita: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=85',
    fotoPria: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=85',
    galeri: [
      { url: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=1000&q=85', caption: 'Keagungan Suntiang Minang Emas' },
      { url: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=85', caption: 'Detail Tenun Songket Benang Emas' },
      { url: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1000&q=85', caption: 'Baralek Gadang Ranah Minang' },
    ],
  },
  'adat-melayu-riau': {
    wanita: 'Wan Zahara',
    pria: 'Tengku Arifin',
    salam: 'Majlis Persandingan',
    deskripsiAdat: 'Baju Kurung Teluk Belanga & Cekak Musang dengan Tanjak Melayu & Songket Kuning Emas',
    fotoSampul: 'https://images.unsplash.com/photo-1583939411023-14783179e581?auto=format&fit=crop&w=1600&q=85',
    fotoWanita: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=85',
    fotoPria: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=85',
    galeri: [
      { url: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=85', caption: 'Tepuk Tepung Tawar Penuh Doa' },
      { url: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=1000&q=85', caption: 'Persandingan Raja Sehari Melayu' },
    ],
  },
  'adat-palembang-songket': {
    wanita: 'Raden Ayu Salsabila',
    pria: 'Kemas Fadhil',
    salam: 'Munggah',
    deskripsiAdat: 'Busana Pengantin Aesan Gede Palembang dengan Mahkota Karsuhun & Kain Songket Lepus Emas',
    fotoSampul: 'https://images.unsplash.com/photo-1529636798458-92182e662485?auto=format&fit=crop&w=1600&q=85',
    fotoWanita: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=85',
    fotoPria: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=85',
    galeri: [
      { url: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=1000&q=85', caption: 'Kemegahan Mahkota Emas Kesultanan' },
      { url: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1000&q=85', caption: 'Songket Lepus Berlapis Emas Murni' },
    ],
  },
  'adat-lampung-tapis': {
    wanita: 'Minak Seruni',
    pria: 'Radin Wira',
    salam: 'Nayuh',
    deskripsiAdat: 'Busana Pengantin Adat Lampung Pepadun dengan Mahkota Siger Emas Bertingkat & Kain Sulam Tapis',
    fotoSampul: 'https://images.unsplash.com/photo-1591604466107-ec97de577aff?auto=format&fit=crop&w=1600&q=85',
    fotoWanita: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=85',
    fotoPria: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=85',
    galeri: [
      { url: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=1000&q=85', caption: 'Mahkota Siger Megah Berlekuk Sembilan' },
      { url: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=85', caption: 'Keelokan Sulaman Benang Emas Tapis' },
    ],
  },
  'adat-betawi-abang-none': {
    wanita: 'Siti Maemunah',
    pria: 'Bang Ridwan',
    salam: 'Kawinan',
    deskripsiAdat: 'Rias Besar Dandanan Care None Bercadar Manik Siangko & Busana Pria Dandanan Care Haji',
    fotoSampul: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1600&q=85',
    fotoWanita: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=85',
    fotoPria: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=85',
    galeri: [
      { url: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=1000&q=85', caption: 'Tradisi Palang Pintu Pengantin Betawi' },
      { url: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1000&q=85', caption: 'Keceriaan Rias Busana Pengantin Betawi' },
    ],
  },
  'adat-sunda-priangan': {
    wanita: 'Nyi Mayasari',
    pria: 'Raden Gumilar',
    salam: 'Nikahan',
    deskripsiAdat: 'Busana Pengantin Sunda Siger Perak dengan Ronce Melati Kuncup Tiba Dada & Kebaya Priangan',
    fotoSampul: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1600&q=85',
    fotoWanita: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=85',
    fotoPria: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=85',
    galeri: [
      { url: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=1000&q=85', caption: 'Anggunnya Siger Sunda & Rangkaian Melati' },
      { url: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1000&q=85', caption: 'Saweran & Huap Lingkup Sakral' },
    ],
  },
  'adat-jawa-solo-putri': {
    wanita: 'Rr. Larasati',
    pria: 'R. Bagaskara',
    salam: 'Pawiwahan',
    deskripsiAdat: 'Busana Pengantin Jawa Solo Putri dengan Paes Hitam Lembut, Cunduk Mentul & Ronce Melati Tibo Dodo',
    fotoSampul: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1600&q=85',
    fotoWanita: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=85',
    fotoPria: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=85',
    galeri: [
      { url: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=1000&q=85', caption: 'Kelembutan Rias Paes Solo Putri' },
      { url: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=85', caption: 'Upacara Panggih Adat Jawa Keraton' },
    ],
  },
  'adat-jogja-paes-ageng': {
    wanita: 'GRAj. Kusuma Dewi',
    pria: 'RM. Danuraja',
    salam: 'Pahargyan',
    deskripsiAdat: 'Busana Pengantin Paes Ageng Yogyakarta dengan Dodot Cinde Emas, Pradaning Paes & Kalung Tanggalan',
    fotoSampul: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=1600&q=85',
    fotoWanita: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=85',
    fotoPria: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=85',
    galeri: [
      { url: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1000&q=85', caption: 'Prada Emas Murni Hiasan Dahi Paes Ageng' },
      { url: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1000&q=85', caption: 'Pahargyan Agung Kraton Yogyakarta' },
    ],
  },
  'adat-madura-pesisir': {
    wanita: 'Nur Aisyah',
    pria: 'Hasan Baderi',
    salam: 'Walimatul Ursy',
    deskripsiAdat: 'Busana Pengantin Madura Lilin Otok dengan Kebaya Beludru Merah & Perhiasan Emas Pesisir',
    fotoSampul: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1600&q=85',
    fotoWanita: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=85',
    fotoPria: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=85',
    galeri: [
      { url: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=1000&q=85', caption: 'Kekayaan Budaya & Perhiasan Emas Madura' },
    ],
  },
  'adat-bali-puri': {
    wanita: 'Ni Luh Dayu',
    pria: 'I Gede Arya',
    salam: 'Pawiwahan',
    deskripsiAdat: 'Busana Pengantin Bali Payas Agung dengan Mahkota Gelungan Bunga Emas Tinggi & Songket Prada Bali',
    fotoSampul: 'https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=1600&q=85',
    fotoWanita: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=85',
    fotoPria: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=85',
    galeri: [
      { url: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=1000&q=85', caption: 'Keagungan Gelungan Emas Payas Agung' },
      { url: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=85', caption: 'Upacara Pawiwahan Yadnya Dewa Sakral' },
    ],
  },
  'adat-sasak-lombok': {
    wanita: 'Baiq Nuraini',
    pria: 'Lalu Satria',
    salam: 'Nyongkolan',
    deskripsiAdat: 'Busana Pengantin Sasak Lombok dengan Kain Tenun Songket Sukarara & Baju Lambung Pegon',
    fotoSampul: 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=1600&q=85',
    fotoWanita: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=85',
    fotoPria: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=85',
    galeri: [
      { url: 'https://images.unsplash.com/photo-1591604466107-ec97de577aff?auto=format&fit=crop&w=1000&q=85', caption: 'Kain Tenun Tradisional Sukarara Lombok' },
      { url: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=1000&q=85', caption: 'Pawai Nyongkolan Pengantin Sasak' },
    ],
  },
  'adat-dayak-borneo': {
    wanita: 'Intan Jelawai',
    pria: 'Bujang Anyie',
    salam: 'Hajat Perkawinan',
    deskripsiAdat: 'Busana Pengantin Dayak Kenyah dengan Mahkota Bulu Burung Enggang & Rompi Manik Berukir Tameng',
    fotoSampul: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=1600&q=85',
    fotoWanita: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=85',
    fotoPria: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=85',
    galeri: [
      { url: 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=1000&q=85', caption: 'Pancaran Mahkota Bulu Burung Enggang Dayak' },
    ],
  },
  'adat-banjar-kalsel': {
    wanita: 'Galuh Marhamah',
    pria: 'Anang Taufik',
    salam: 'Batatai',
    deskripsiAdat: 'Busana Pengantin Banjar Bagajah Gamuling Baular Lulut dengan Mahkota Beruntai Karang Mawar Melati',
    fotoSampul: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1600&q=85',
    fotoWanita: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=85',
    fotoPria: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=85',
    galeri: [
      { url: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=1000&q=85', caption: 'Tradisi Batatai Duduk Bersanding Pengantin Banjar' },
    ],
  },
  'adat-bugis-makassar': {
    wanita: 'Andi Besse Nurul',
    pria: 'Andi Mappanyukki',
    salam: 'Mappabotting',
    deskripsiAdat: 'Busana Pengantin Bugis Makassar Baju Bodo Sutera Halus, Mahkota Bando Saloko & Gelang Ponto Nagang',
    fotoSampul: 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=1600&q=85',
    fotoWanita: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=85',
    fotoPria: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=85',
    galeri: [
      { url: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=1000&q=85', caption: 'Kemilau Emas Perhiasan Baju Bodo Bugis' },
      { url: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=85', caption: 'Mappaci Pensucian Diri Jelang Ijab' },
    ],
  },
  'adat-toraja-tongkonan': {
    wanita: 'Rante Allo',
    pria: 'Pongtiku Palulun',
    salam: 'Rampanan Kapa',
    deskripsiAdat: 'Busana Pengantin Toraja dengan Hiasan Manik-Manik Dada Kandore & Mahkota Tanduk Sa\'pi',
    fotoSampul: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1600&q=85',
    fotoWanita: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=85',
    fotoPria: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=85',
    galeri: [
      { url: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=1000&q=85', caption: 'Keunikan Riasan Manik-Manik Kandore Toraja' },
    ],
  },
  'adat-minahasa-sulut': {
    wanita: 'Grace Lumintang',
    pria: 'Ferdinand Rorimpandey',
    salam: 'Pernikahan',
    deskripsiAdat: 'Busana Pengantin Minahasa Ikan Duyung Satin Perak & Mahkota Mahligai Nuansa Bahari',
    fotoSampul: 'https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=1600&q=85',
    fotoWanita: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=85',
    fotoPria: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=85',
    galeri: [
      { url: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=85', caption: 'Pernikahan Adat Minahasa Penuh Sukacita' },
    ],
  },
  'adat-maluku-pala': {
    wanita: 'Fenny Latuconsina',
    pria: 'Johan Pattinama',
    salam: 'Kawin Adat',
    deskripsiAdat: 'Busana Pengantin Maluku Baju Cele Merah Kotak dengan Kain Lenso & Selendang Rempah',
    fotoSampul: 'https://images.unsplash.com/photo-1529636798458-92182e662485?auto=format&fit=crop&w=1600&q=85',
    fotoWanita: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=85',
    fotoPria: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=85',
    galeri: [
      { url: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=1000&q=85', caption: 'Hangatnya Tradisi Pernikahan Baileo Maluku' },
    ],
  },
  'adat-papua-asmat': {
    wanita: 'Yuliana Mambrasar',
    pria: 'Yosef Wamebu',
    salam: 'Pesta Perkawinan',
    deskripsiAdat: 'Busana Pengantin Adat Papua dengan Rumbai Serat Kayu Alami, Mahkota Kasuari & Kalung Taring',
    fotoSampul: 'https://images.unsplash.com/photo-1606216794074-735e91aa2c92?auto=format&fit=crop&w=1600&q=85',
    fotoWanita: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=85',
    fotoPria: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=85',
    galeri: [
      { url: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=1000&q=85', caption: 'Kemurnian Adat Pengantin Papua Bumi Cendrawasih' },
    ],
  },
};

/**
 * Pasangan contoh non-adat: tetap variatif supaya katalog tidak terasa satu template.
 */
const THEME_COUPLES: Record<string, SampleCouple> = {
  'minimal-ivory': {
    wanita: 'Alya',
    pria: 'Raka',
    salam: 'The Wedding Of',
    deskripsiAdat: 'Busana Pengantin Minimalis Modern Bernuansa Ivory & Putih Bersih',
    fotoSampul: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1600&q=85',
    fotoWanita: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=85',
    fotoPria: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=85',
  },
  'jawa-watercolor': {
    ...ADAT_COUPLES['adat-jawa-solo-putri'],
    wanita: 'Sekar Ayu',
    pria: 'Danu Pratama',
  },
  'midnight-luxe': {
    wanita: 'Clarissa',
    pria: 'Nathan',
    salam: 'The Wedding Of',
    deskripsiAdat: 'Busana Pengantin Haute Couture Glamour Navy & Sentuhan Emas Mewah',
    fotoSampul: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=1600&q=85',
    fotoWanita: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=85',
    fotoPria: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=85',
  },
  'gerbang-nusantara-3d': {
    wanita: 'Kirana',
    pria: 'Baskara',
    salam: 'Pernikahan Adat',
    deskripsiAdat: 'Busana Pengantin Tradisional Nusantara dengan Ornamen Gerbang Adat Megah',
    fotoSampul: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1600&q=85',
    fotoWanita: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=85',
    fotoPria: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=85',
  },
  'rosewood-garden': {
    wanita: 'Amara',
    pria: 'Gilang',
    salam: 'The Wedding Of',
    deskripsiAdat: 'Busana Pengantin Romantis Botanical Garden dengan Nuansa Bunga Mawar Rosewood',
    fotoSampul: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1600&q=85',
  },
  'sekar-kencana': {
    wanita: 'Ayudia',
    pria: 'Raka',
    salam: 'The Wedding Of',
    deskripsiAdat: 'Busana Pengantin Keraton Sekar Kencana Bernuansa Emas & Daun Emas Khas Jawa',
    fotoSampul: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=1600&q=85',
  },
  'desa-bahagia-3d': {
    wanita: 'Sekar',
    pria: 'Bima',
    salam: 'The Wedding Of',
    deskripsiAdat: 'Desa Isometrik 3D Bergaya Game dengan Rumah Limasan, Sungai & Pelaminan Bunga',
    fotoSampul: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=1600&q=85',
  },
  'vintage-parchment': {
    wanita: 'Eleonora',
    pria: 'Wilhelm',
    salam: 'Save The Date',
    deskripsiAdat: 'Busana Pengantin Vintage Klasik dengan Sentuhan Renda Retro & Kertas Tua',
    fotoSampul: 'https://images.unsplash.com/photo-1522383225653-ed111181a951?auto=format&fit=crop&w=1600&q=85',
  },
  'storybook-meadow': {
    wanita: 'Hawa',
    pria: 'Adam',
    salam: 'Our Story Begins',
    deskripsiAdat: 'Busana Pengantin Fairy Tale Padang Rumput dengan Bunga Liar Indah',
    fotoSampul: 'https://images.unsplash.com/photo-1532712938310-34cb3982ef74?auto=format&fit=crop&w=1600&q=85',
  },
  'palais-dor': {
    wanita: 'Adeline',
    pria: 'Rafael',
    salam: 'Le Mariage de',
    deskripsiAdat: 'Busana Pengantin Ballroom Art-Deco Hitam & Emas',
    fotoSampul: 'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=1600&q=85',
  },
  'pearl-atelier': {
    wanita: 'Kirana',
    pria: 'Dimas',
    salam: 'Bersatu dalam Cinta',
    deskripsiAdat: 'Busana Pengantin Sutra Putih dengan Untaian Mutiara',
    fotoSampul: 'https://images.unsplash.com/photo-1525258946800-98cfd641d0de?auto=format&fit=crop&w=1600&q=85',
  },
  'terracotta-sol': {
    wanita: 'Laras',
    pria: 'Arya',
    salam: 'Sotto il Sole',
    deskripsiAdat: 'Pernikahan Taman Mediterania Bernuansa Terakota Hangat',
    fotoSampul: 'https://images.unsplash.com/photo-1591604466107-ec97de577aff?auto=format&fit=crop&w=1600&q=85',
  },
  'sepia-sonnet': {
    wanita: 'Senja',
    pria: 'Bagas',
    salam: 'Sebuah Soneta',
    deskripsiAdat: 'Pernikahan Klasik Bernuansa Sepia & Lembar Puisi',
    fotoSampul: 'https://images.unsplash.com/photo-1544078751-58fee2d8a03b?auto=format&fit=crop&w=1600&q=85',
  },
  'pixel-quest': {
    wanita: 'Nara',
    pria: 'Dimas',
    salam: 'A Love Quest',
    deskripsiAdat: 'Petualangan Cinta Bergaya Game 8-Bit dengan Level, Quest & Peti Harta',
    fotoSampul: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1600&q=85',
  },
  ...ADAT_COUPLES,
};

/** Pastikan setiap adat punya pasangan contoh (gagal cepat saat daerah baru ditambah). */
export const MISSING_ADAT_COUPLES: string[] = ADAT_INPUTS.filter(
  (a) => !ADAT_COUPLES[a.slug]
).map((a) => a.slug);

export function getSampleCouple(themeSlug?: string): SampleCouple {
  return (themeSlug && THEME_COUPLES[themeSlug]) || DEFAULT_COUPLE;
}
