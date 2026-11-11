import { User } from '../types';

/** Akun demo untuk mencoba aplikasi. Hanya data uji di mode demo, bukan akun sungguhan. */
export const DEMO_ACCOUNTS: Array<{ label: string; peran: 'pasangan' | 'admin'; email: string; password: string }> = [
  { label: 'Pasangan', peran: 'pasangan', email: 'laras.bima@contoh.id', password: 'demo1234' },
  { label: 'Admin', peran: 'admin', email: 'admin.utama@undangin.id', password: 'admin1234' },
];

export const mockUsers: User[] = [
  { id: 'usr-01', email: 'laras.bima@contoh.id', nama: 'Laras & Bima', peran: 'pasangan', status: 'aktif', dibuatPada: '2026-10-01' },
  { id: 'usr-02', email: 'adia.raka@contoh.id', nama: 'Adia & Raka', peran: 'pasangan', status: 'aktif', dibuatPada: '2026-10-03' },
  { id: 'usr-03', email: 'nina.farhan@contoh.id', nama: 'Nina & Farhan', peran: 'pasangan', status: 'aktif', dibuatPada: '2026-10-05' },
  { id: 'usr-04', email: 'siska.dion@contoh.id', nama: 'Siska & Dion', peran: 'pasangan', status: 'aktif', dibuatPada: '2026-10-08' },
  { id: 'usr-05', email: 'maya.kevin@contoh.id', nama: 'Maya & Kevin', peran: 'pasangan', status: 'aktif', dibuatPada: '2026-10-11' },
  { id: 'usr-06', email: 'putri.reza@contoh.id', nama: 'Putri & Reza', peran: 'pasangan', status: 'aktif', dibuatPada: '2026-10-12' },
  { id: 'usr-07', email: 'intan.bagus@contoh.id', nama: 'Intan & Bagus', peran: 'pasangan', status: 'aktif', dibuatPada: '2026-10-15' },
  { id: 'usr-08', email: 'dewi.satria@contoh.id', nama: 'Dewi & Satria', peran: 'pasangan', status: 'aktif', dibuatPada: '2026-10-17' },
  { id: 'usr-09', email: 'hana.gilang@contoh.id', nama: 'Hana & Gilang', peran: 'pasangan', status: 'ditangguhkan', dibuatPada: '2026-10-19' },
  { id: 'usr-10', email: 'kiara.ariel@contoh.id', nama: 'Kiara & Ariel', peran: 'pasangan', status: 'aktif', dibuatPada: '2026-10-21' },
  { id: 'usr-11', email: 'studio.senja@contoh.id', nama: 'Studio Senja Desain', peran: 'kreator', status: 'aktif', dibuatPada: '2026-09-10' },
  { id: 'usr-12', email: 'atelier.kembang@contoh.id', nama: 'Atelier Kembang', peran: 'kreator', status: 'aktif', dibuatPada: '2026-09-14' },
  { id: 'usr-13', email: 'nusantara.motif@contoh.id', nama: 'Nusantara Motif Kreatif', peran: 'kreator', status: 'aktif', dibuatPada: '2026-09-20' },
  { id: 'usr-14', email: 'admin.utama@undangin.id', nama: 'Rani Prameswari (Admin)', peran: 'admin', status: 'aktif', dibuatPada: '2026-08-01' },
  { id: 'usr-15', email: 'ops.moderator@undangin.id', nama: 'Arga Wijaya (Admin)', peran: 'admin', status: 'aktif', dibuatPada: '2026-08-15' },
];
