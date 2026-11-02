export interface Guest {
  id: string;
  name: string;
  category: 'VIP' | 'Keluarga' | 'Teman Kuliah' | 'Rekan Kerja' | 'Tetangga';
  phone: string;
  pax: number;
  status: 'Hadir' | 'Tidak Hadir' | 'Belum Menjawab';
  wishes?: string;
  sentAt?: string;
  notes?: string;
}

export const INITIAL_GUESTS: Guest[] = [
  {
    id: 'gst-1',
    name: 'Bpk. Prof. Dr. Irwan Hidayat & Istri',
    category: 'VIP',
    phone: '6281234567891',
    pax: 2,
    status: 'Hadir',
    wishes: 'Selamat menempuh hidup baru untuk kedua mempelai. Semoga menjadi keluarga sakinah mawaddah warahmah.',
    sentAt: '2026-10-18 09:30',
  },
  {
    id: 'gst-2',
    name: 'Keluarga Besar Bpk. H. Bambang',
    category: 'Keluarga',
    phone: '6281298765432',
    pax: 3,
    status: 'Hadir',
    wishes: 'Barakallahu lakuma, selamat berbahagia ananda berdua. Insya Allah kami sekeluarga hadir.',
    sentAt: '2026-10-18 10:15',
  },
  {
    id: 'gst-3',
    name: 'Rian Anggara, S.Kom & Partner',
    category: 'Teman Kuliah',
    phone: '6285712345678',
    pax: 2,
    status: 'Hadir',
    wishes: 'Congrats bro! Akhirnya berlabuh juga di pelaminan. Sukses acaranya bro!',
    sentAt: '2026-10-19 14:20',
  },
  {
    id: 'gst-4',
    name: 'Anindita Kirana, M.Psi',
    category: 'Teman Kuliah',
    phone: '6287812349999',
    pax: 1,
    status: 'Hadir',
    wishes: 'Terharu banget liat perjalanan cinta kalian berdua. Samawa ya Laras & Bima cantik!',
    sentAt: '2026-10-19 16:00',
  },
  {
    id: 'gst-5',
    name: 'Ibu Ratna Dewi (Divisi Marketing)',
    category: 'Rekan Kerja',
    phone: '6281355554321',
    pax: 1,
    status: 'Belum Menjawab',
  },
  {
    id: 'gst-6',
    name: 'Bpk. Ahmad Fauzi & Keluarga',
    category: 'Tetangga',
    phone: '6281988887777',
    pax: 2,
    status: 'Belum Menjawab',
  },
  {
    id: 'gst-7',
    name: 'Gilang Ramadhan',
    category: 'Teman Kuliah',
    phone: '6285211223344',
    pax: 0,
    status: 'Tidak Hadir',
    wishes: 'Mohon maaf belum bisa hadir karena dinas luar pulau. Doa terbaik selalu untuk kalian!',
    sentAt: '2026-10-20 08:45',
  },
];
