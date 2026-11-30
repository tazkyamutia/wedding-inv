import { Router, type Request } from 'express';
import { handle } from '../http.js';
import { isPlanExpired } from '../entitlements.js';
import { appUrl } from '../mailer.js';
import { db } from '../store.js';

/**
 * Tautan bagikan undangan: /s/<slug>?to=Nama.
 * Aplikasi web memakai HashRouter, jadi crawler WhatsApp/Facebook tidak bisa
 * membaca judul undangan dari /#/u/<slug>. Halaman ini mengirim tag Open Graph
 * per undangan, lalu langsung mengarahkan tamu ke halaman undangan.
 */
const router = Router();

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

function formatTanggal(iso: string | undefined): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || '');
  return m ? `${Number(m[3])} ${BULAN[Number(m[2]) - 1]} ${m[1]}` : '';
}

/** URL gambar absolut untuk og:image (foto data URL tidak bisa dipakai crawler). */
function absoluteImage(req: Request, url: string | undefined): string | undefined {
  if (!url || url.startsWith('data:') || url.startsWith('blob:')) return undefined;
  if (/^https?:\/\//.test(url)) return url;
  if (url.startsWith('/api/')) {
    const base = (process.env.PUBLIC_API_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
    return `${base}${url}`;
  }
  return undefined;
}

router.get(
  '/:slug',
  handle(async (req, res) => {
    const slug = String(req.params.slug || '').toLowerCase();
    const to = typeof req.query.to === 'string' ? req.query.to.slice(0, 100) : '';
    const target = `${appUrl()}/#/u/${encodeURIComponent(slug)}${to ? `?to=${encodeURIComponent(to).replace(/%20/g, '+')}` : ''}`;

    const inv = await db.invitations.findOne('slug', slug);
    const available = inv && inv.status === 'terbit' && !(await isPlanExpired(inv));
    let title = 'Undangan Pernikahan | Sakralin';
    let description = 'Anda menerima undangan pernikahan digital. Buka untuk melihat detail acara.';
    let image: string | undefined;

    if (available) {
      const m = inv.config?.mempelai;
      const pasangan = [m?.wanita?.namaPanggilan, m?.pria?.namaPanggilan].filter(Boolean).join(' & ');
      if (pasangan) title = `Undangan Pernikahan ${pasangan}`;
      const tanggal = formatTanggal(inv.config?.acara?.[0]?.tanggal || inv.tanggalAcara);
      description = [
        to ? `Kepada Yth. ${to}.` : '',
        tanggal ? `Kami mengundang Anda pada ${tanggal}.` : 'Kami mengundang Anda ke hari bahagia kami.',
        'Buka undangan untuk detail acara & konfirmasi kehadiran.',
      ]
        .filter(Boolean)
        .join(' ');
      // Undangan berkata sandi: jangan bocorkan foto lewat pratinjau.
      if (!inv.privasi?.kataSandi) {
        image = absoluteImage(req, inv.config?.fotoSampul) || absoluteImage(req, inv.config?.galeri?.[0]?.url);
      }
    }

    const meta = [
      `<meta property="og:type" content="website">`,
      `<meta property="og:site_name" content="Sakralin">`,
      `<meta property="og:title" content="${esc(title)}">`,
      `<meta property="og:description" content="${esc(description)}">`,
      `<meta property="og:url" content="${esc(target)}">`,
      image ? `<meta property="og:image" content="${esc(image)}">` : '',
      `<meta name="twitter:card" content="${image ? 'summary_large_image' : 'summary'}">`,
      `<meta name="description" content="${esc(description)}">`,
    ].join('\n    ');

    res
      .set({
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'public, max-age=300',
        'Content-Security-Policy': "default-src 'none'; img-src * data:; style-src 'unsafe-inline'; frame-ancestors 'none'",
      })
      .send(`<!doctype html>
<html lang="id">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${esc(title)}</title>
    ${meta}
    <meta http-equiv="refresh" content="0; url=${esc(target)}">
  </head>
  <body style="font-family:system-ui,sans-serif;text-align:center;padding:48px 16px;color:#5b4636">
    <p>Membuka undangan…</p>
    <p><a href="${esc(target)}">Klik di sini bila tidak terbuka otomatis</a></p>
  </body>
</html>`);
  })
);

export default router;
