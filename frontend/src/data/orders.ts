import { Order } from '../types';

export const mockOrders: Order[] = [
  { id: 'ord-2601', userId: 'usr-01', invitationId: 'inv-laras-bima', planId: 'premium', jumlah: 179000, status: 'lunas', metode: 'QRIS', waktu: '2026-10-10T10:15:00+07:00' },
  { id: 'ord-2602', userId: 'usr-02', invitationId: 'inv-02', planId: 'eksklusif', jumlah: 299000, status: 'lunas', metode: 'BCA Virtual Account', waktu: '2026-10-14T14:22:00+07:00' },
  { id: 'ord-2603', userId: 'usr-03', invitationId: 'inv-03', planId: 'basic', jumlah: 99000, status: 'lunas', metode: 'GoPay', waktu: '2026-10-18T09:05:00+07:00' },
  { id: 'ord-2604', userId: 'usr-04', invitationId: 'inv-04', planId: 'premium', jumlah: 179000, status: 'menunggu', metode: 'Mandiri Virtual Account', waktu: '2026-10-26T16:40:00+07:00' },
  { id: 'ord-2605', userId: 'usr-05', invitationId: 'inv-05', planId: 'eksklusif', jumlah: 299000, status: 'lunas', metode: 'QRIS', waktu: '2026-10-27T11:30:00+07:00' },
  { id: 'ord-2606', userId: 'usr-06', invitationId: 'inv-06', planId: 'basic', jumlah: 99000, status: 'gagal', metode: 'OVO', waktu: '2026-10-28T08:12:00+07:00' },
];
