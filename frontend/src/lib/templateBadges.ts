import { Template } from '../types';

/**
 * Label "3D" di kartu template hanya ditampilkan untuk kategori Animasi & Game.
 * Desain lain juga bisa punya efek 3D ringan, tapi labelnya disembunyikan agar
 * "3D" tetap jadi penanda khusus desain animasi/game.
 */
export const tampilkanLabel3D = (t: Pick<Template, 'punya3D' | 'kategori'>): boolean =>
  Boolean(t.punya3D) && t.kategori === 'Animasi & Game';
