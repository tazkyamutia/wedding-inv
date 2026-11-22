import nodemailer, { type Transporter } from 'nodemailer';

/**
 * Pengiriman email (reset kata sandi). Diaktifkan dengan SMTP_URL, mis.
 * smtps://user:sandi@smtp.contoh.com:465. Bila kosong, email tidak dikirim:
 * saat pengembangan isinya dicetak ke konsol; di produksi admin bisa membuat
 * tautan reset dari panel admin dan mengirimkannya manual.
 */
let transporter: Transporter | null | undefined;

function getTransporter(): Transporter | null {
  if (transporter !== undefined) return transporter;
  const url = (process.env.SMTP_URL || '').trim();
  transporter = url ? nodemailer.createTransport(url) : null;
  return transporter;
}

export const mailEnabled = () => Boolean((process.env.SMTP_URL || '').trim());

export async function sendMail(to: string, subject: string, text: string): Promise<boolean> {
  const t = getTransporter();
  if (!t) {
    if (process.env.NODE_ENV !== 'production') {
      console.log(`\n[email belum aktif — isi SMTP_URL] Kepada: ${to}\nSubjek: ${subject}\n${text}\n`);
    }
    return false;
  }
  try {
    await t.sendMail({ from: process.env.MAIL_FROM || 'Sakralin <no-reply@sakralin.id>', to, subject, text });
    return true;
  } catch (err) {
    console.error('Gagal mengirim email:', (err as Error).message);
    return false;
  }
}

/** Alamat aplikasi web untuk tautan di email & halaman bagikan. */
export const appUrl = (): string =>
  (process.env.APP_URL || (process.env.CLIENT_URL || 'http://localhost:3000').split(',')[0]).trim().replace(/\/$/, '');
