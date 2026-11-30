import { newId } from './http.js';
import { db } from './store.js';

interface NotifyInput {
  judul: string;
  isi: string;
  /** Rute frontend tanpa "#", mis. "/app/bantuan?tiket=tkt-123". */
  tautan?: string;
}

/**
 * Kirim notifikasi lonceng ke satu pengguna. Kegagalan hanya dicatat di log:
 * notifikasi tidak boleh menggagalkan aksi utamanya (RSVP, verifikasi, dll.).
 */
export async function notify(userId: string, input: NotifyInput): Promise<void> {
  try {
    await db.notifications.put({
      id: newId('ntf'),
      userId,
      judul: input.judul.slice(0, 120),
      isi: input.isi.slice(0, 300),
      tautan: input.tautan,
      dibaca: false,
      waktu: new Date().toISOString(),
    });
  } catch (err) {
    console.error('[notifikasi] gagal disimpan:', (err as Error).message);
  }
}

/** Kirim notifikasi ke semua akun admin aktif. */
export async function notifyAdmins(input: NotifyInput): Promise<void> {
  try {
    const admins = (await db.users.where('peran', 'admin')).filter((u) => u.status !== 'ditangguhkan');
    await Promise.all(admins.map((a) => notify(a.id, input)));
  } catch (err) {
    console.error('[notifikasi] gagal mengirim ke admin:', (err as Error).message);
  }
}
