import { ADAT_INPUTS } from '../themes/adat';

export interface SampleCouple {
  wanita: string;
  pria: string;
  /** Sapaan pembuka khas daerah, dipakai sebagai salam pratinjau. */
  salam: string;
}

const DEFAULT_COUPLE: SampleCouple = {
  wanita: 'Laras',
  pria: 'Bima',
  salam: 'The Wedding Of',
};

/**
 * Nama mempelai contoh per daerah, supaya pratinjau katalog tidak seragam
 * "Laras & Bima" untuk semua adat.
 */
const ADAT_COUPLES: Record<string, SampleCouple> = {
  'adat-aceh-serambi': { wanita: 'Cut Rahmah', pria: 'Teuku Iskandar', salam: 'Peunikah' },
  'adat-batak-ulos': { wanita: 'Rohani Sianturi', pria: 'Parulian Siregar', salam: 'Pesta Unjuk' },
  'adat-minang-songket': { wanita: 'Rangkayo Syafira', pria: 'Sutan Hamdani', salam: 'Baralek Gadang' },
  'adat-melayu-riau': { wanita: 'Wan Zahara', pria: 'Tengku Arifin', salam: 'Majlis Persandingan' },
  'adat-palembang-songket': { wanita: 'Raden Ayu Salsabila', pria: 'Kemas Fadhil', salam: 'Munggah' },
  'adat-lampung-tapis': { wanita: 'Minak Seruni', pria: 'Radin Wira', salam: 'Nayuh' },
  'adat-betawi-abang-none': { wanita: 'Siti Maemunah', pria: 'Bang Ridwan', salam: 'Kawinan' },
  'adat-sunda-priangan': { wanita: 'Nyi Mayasari', pria: 'Raden Gumilar', salam: 'Nikahan' },
  'adat-jawa-solo-putri': { wanita: 'Rr. Larasati', pria: 'R. Bagaskara', salam: 'Pawiwahan' },
  'adat-jogja-paes-ageng': { wanita: 'GRAj. Kusuma Dewi', pria: 'RM. Danuraja', salam: 'Pahargyan' },
  'adat-madura-pesisir': { wanita: 'Nur Aisyah', pria: 'Hasan Baderi', salam: 'Walimatul Ursy' },
  'adat-bali-puri': { wanita: 'Ni Luh Dayu', pria: 'I Gede Arya', salam: 'Pawiwahan' },
  'adat-sasak-lombok': { wanita: 'Baiq Nuraini', pria: 'Lalu Satria', salam: 'Nyongkolan' },
  'adat-dayak-borneo': { wanita: 'Intan Jelawai', pria: 'Bujang Anyie', salam: 'Hajat Perkawinan' },
  'adat-banjar-kalsel': { wanita: 'Galuh Marhamah', pria: 'Anang Taufik', salam: 'Batatai' },
  'adat-bugis-makassar': { wanita: 'Andi Besse Nurul', pria: 'Andi Mappanyukki', salam: 'Mappabotting' },
  'adat-toraja-tongkonan': { wanita: 'Rante Allo', pria: 'Pongtiku Palulun', salam: 'Rampanan Kapa' },
  'adat-minahasa-sulut': { wanita: 'Grace Lumintang', pria: 'Ferdinand Rorimpandey', salam: 'Pernikahan' },
  'adat-nusa-tenggara-timur': { wanita: 'Rambu Kahi', pria: 'Umbu Ndapa', salam: 'Pernikahan Adat' },
  'adat-maluku-pala': { wanita: 'Fenny Latuconsina', pria: 'Johan Pattinama', salam: 'Kawin Adat' },
  'adat-papua-asmat': { wanita: 'Yuliana Mambrasar', pria: 'Yosef Wamebu', salam: 'Pesta Perkawinan' },
};

/**
 * Pasangan contoh non-adat: tetap variatif supaya katalog tidak terasa satu template.
 */
const THEME_COUPLES: Record<string, SampleCouple> = {
  'minimal-ivory': { wanita: 'Alya', pria: 'Raka', salam: 'The Wedding Of' },
  'jawa-watercolor': { wanita: 'Sekar', pria: 'Danu', salam: 'Pawiwahan' },
  'midnight-luxe': { wanita: 'Clarissa', pria: 'Nathan', salam: 'The Wedding Of' },
  'gerbang-nusantara-3d': { wanita: 'Kirana', pria: 'Baskara', salam: 'Pernikahan Adat' },
  'rosewood-garden': { wanita: 'Amara', pria: 'Gilang', salam: 'The Wedding Of' },
  'sekar-kencana': { wanita: 'Ayudia', pria: 'Raka', salam: 'The Wedding Of' },
  'vintage-parchment': { wanita: 'Eleonora', pria: 'Wilhelm', salam: 'Save The Date' },
  'storybook-meadow': { wanita: 'Hawa', pria: 'Adam', salam: 'Our Story Begins' },
  ...ADAT_COUPLES,
};

/** Pastikan setiap adat punya pasangan contoh (gagal cepat saat daerah baru ditambah). */
export const MISSING_ADAT_COUPLES: string[] = ADAT_INPUTS.filter(
  (a) => !ADAT_COUPLES[a.slug]
).map((a) => a.slug);

export function getSampleCouple(themeSlug?: string): SampleCouple {
  return (themeSlug && THEME_COUPLES[themeSlug]) || DEFAULT_COUPLE;
}
