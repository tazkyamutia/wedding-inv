import { SKData, sekarKencanaData } from '../sekar-kencana/data';

/** Data contoh pratinjau mandiri Desa Bahagia 3D. */
export const desaBahagiaData: SKData = {
  ...sekarKencanaData,
  inisial: ['S', 'B'],
  wanita: { ...sekarKencanaData.wanita, namaPanggilan: 'Sekar', namaLengkap: 'Sekar Ayu Lestari, S.Pd.', instagram: 'sekarayu.l' },
  pria: { ...sekarKencanaData.pria, namaPanggilan: 'Bima', namaLengkap: 'Bima Satria Nugraha, S.Kom.', instagram: 'bimasatria.n' },
  ucapanAwal: [
    { id: 'demo-1', nama: 'Pak Kades', pesan: 'Selamat menempuh hidup baru! Seluruh warga desa ikut berbahagia.', waktu: '2026-11-08T09:00:00+07:00' },
    { id: 'demo-2', nama: 'Rina & Dimas', pesan: 'Semoga menjadi keluarga yang sakinah, mawaddah, warahmah 🤍', waktu: '2026-11-09T19:30:00+07:00' },
  ],
};
