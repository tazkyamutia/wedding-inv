/**
 * Endpoint panel admin (/api/admin/*). Semua rute dilindungi requireAdmin.
 * Dipetakan ke tab halaman admin frontend:
 *   Statistik Platform · Template & Paket Tema · Paket & Kode Promo ·
 *   Pengguna & Transaksi · Moderasi Konten
 */
import { Request, Response } from 'express';
import { db } from '../data/store.js';
import { Paket, Plan, PromoCode, Template, UserStatus } from '../types/index.js';

const PAKET: Paket[] = ['basic', 'premium', 'eksklusif'];
const USER_STATUS: UserStatus[] = ['active', 'suspended'];

const bad = (res: Response, message: string, code = 400) => res.status(code).json({ success: false, message });
const notFound = (res: Response, what: string) => bad(res, `${what} tidak ditemukan`, 404);
const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');

// ============================================================================
// STATISTIK PLATFORM
// ============================================================================
export const getStats = (_req: Request, res: Response) => {
  const users = db.getUsers();
  const invitations = db.getInvitations();
  const orders = db.getOrders();
  const templates = db.getTemplates();
  const reports = db.getReports();
  const wishes = db.getWishes();

  const lunas = orders.filter(o => o.status === 'lunas');
  const pendapatanPerPaket = Object.fromEntries(
    PAKET.map(p => [p, lunas.filter(o => o.paket === p).reduce((sum, o) => sum + o.total, 0)])
  ) as Record<Paket, number>;

  return res.json({
    success: true,
    data: {
      pengguna: {
        total: users.length,
        pasangan: users.filter(u => u.peran === 'user').length,
        kreator: users.filter(u => u.peran === 'kreator').length,
        admin: users.filter(u => u.peran === 'admin').length,
        ditangguhkan: users.filter(u => u.status === 'suspended').length,
      },
      undangan: {
        total: invitations.length,
        terbit: invitations.filter(i => i.status === 'published').length,
        draf: invitations.filter(i => i.status === 'draft').length,
        diarsipkan: invitations.filter(i => i.status === 'archived').length,
      },
      transaksi: {
        total: orders.length,
        lunas: lunas.length,
        menunggu: orders.filter(o => o.status === 'menunggu_pembayaran').length,
        gagal: orders.filter(o => o.status === 'kedaluwarsa' || o.status === 'dibatalkan').length,
        pendapatan: lunas.reduce((sum, o) => sum + o.total, 0),
        pendapatanPerPaket,
      },
      template: {
        total: templates.length,
        aktif: templates.filter(t => t.aktif).length,
        nonaktif: templates.filter(t => !t.aktif).length,
      },
      moderasi: {
        laporanMenunggu: reports.filter(r => r.status === 'menunggu').length,
        ucapanDisembunyikan: wishes.filter(w => !w.tampil).length,
      },
    },
  });
};

// ============================================================================
// TEMPLATE & PAKET TEMA
// ============================================================================
export const listTemplates = (req: Request, res: Response) => {
  const q = str(req.query.q).toLowerCase();
  const status = str(req.query.status); // 'aktif' | 'nonaktif' | ''
  const list = db.getTemplates().filter(t => {
    if (status === 'aktif' && !t.aktif) return false;
    if (status === 'nonaktif' && t.aktif) return false;
    if (q && !`${t.nama} ${t.slug} ${t.kategori}`.toLowerCase().includes(q)) return false;
    return true;
  });
  return res.json({ success: true, count: list.length, data: list });
};

/** Validasi & normalisasi field template; mengembalikan pesan galat bila tidak valid. */
const validateTemplate = (t: Partial<Template>): string | null => {
  if (!str(t.nama)) return 'Nama template wajib diisi';
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(str(t.slug))) return 'Slug wajib diisi (huruf kecil, angka, tanda hubung)';
  if (!str(t.kategori)) return 'Kategori wajib diisi';
  if (!t.paketMinimal || !PAKET.includes(t.paketMinimal)) return 'Paket minimal harus basic, premium, atau eksklusif';
  if (!Array.isArray(t.varianSampul) || t.varianSampul.length === 0) return 'Minimal satu varian sampul';
  return null;
};

export const createTemplate = (req: Request, res: Response) => {
  const body = req.body as Partial<Template>;
  const err = validateTemplate(body);
  if (err) return bad(res, err);
  const slug = str(body.slug);
  if (db.getTemplateBySlug(slug)) return bad(res, `Slug '${slug}' sudah dipakai template lain`, 409);

  const template: Template = {
    id: body.id && !db.getTemplateById(body.id) ? body.id : `tpl-${slug}`,
    slug,
    nama: str(body.nama),
    kategori: str(body.kategori),
    paketMinimal: body.paketMinimal!,
    warnaDominan: Array.isArray(body.warnaDominan) ? body.warnaDominan : [],
    schemaVersion: body.schemaVersion ?? 1,
    thumbnail: str(body.thumbnail) || 'https://picsum.photos/seed/tema-baru/800/1000',
    fitur: Array.isArray(body.fitur) ? body.fitur : [],
    punya3D: body.punya3D ?? body.varianSampul!.some(v => v !== 'classic'),
    varianSampul: body.varianSampul!,
    aktif: body.aktif ?? true,
    populer: 0,
    dibuatPada: new Date().toISOString().slice(0, 10),
    deskripsi: str(body.deskripsi),
    themeSlug: str(body.themeSlug) || slug,
  };
  return res.status(201).json({ success: true, data: db.saveTemplate(template) });
};

export const updateTemplate = (req: Request, res: Response) => {
  const existing = db.getTemplateById(req.params.id);
  if (!existing) return notFound(res, 'Template');
  // id, populer & tanggal dibuat tidak bisa diubah dari form admin
  const merged: Template = { ...existing, ...req.body, id: existing.id, populer: existing.populer, dibuatPada: existing.dibuatPada };
  const err = validateTemplate(merged);
  if (err) return bad(res, err);
  const clash = db.getTemplateBySlug(merged.slug);
  if (clash && clash.id !== existing.id) return bad(res, `Slug '${merged.slug}' sudah dipakai template lain`, 409);
  return res.json({ success: true, data: db.saveTemplate(merged) });
};

export const setTemplateStatus = (req: Request, res: Response) => {
  const existing = db.getTemplateById(req.params.id);
  if (!existing) return notFound(res, 'Template');
  if (typeof req.body?.aktif !== 'boolean') return bad(res, "Field 'aktif' (boolean) wajib diisi");
  return res.json({ success: true, data: db.saveTemplate({ ...existing, aktif: req.body.aktif }) });
};

// ============================================================================
// PAKET & KODE PROMO
// ============================================================================
export const listPlans = (_req: Request, res: Response) => res.json({ success: true, data: db.getPlans() });

export const updatePlan = (req: Request, res: Response) => {
  const existing = db.getPlans().find(p => p.id === req.params.id);
  if (!existing) return notFound(res, 'Paket');
  const merged: Plan = { ...existing, ...req.body, id: existing.id };
  if (!Number.isFinite(merged.harga) || merged.harga <= 0) return bad(res, 'Harga harus angka lebih dari 0');
  if (!Number.isFinite(merged.hargaCoret) || merged.hargaCoret < merged.harga) {
    return bad(res, 'Harga coret harus sama atau lebih besar dari harga');
  }
  // Hanya satu paket yang ditandai "populer"
  if (merged.populer) db.getPlans().forEach(p => p.id !== merged.id && (p.populer = false));
  return res.json({ success: true, data: db.savePlan(merged) });
};

export const listPromoCodes = (_req: Request, res: Response) => {
  const list = db.getPromoCodes();
  return res.json({ success: true, count: list.length, data: list });
};

/** Buat atau perbarui kode promo (kunci: kode, tidak peka huruf besar/kecil). */
export const savePromoCode = (req: Request, res: Response) => {
  const body = req.body as Partial<PromoCode>;
  const kode = str(body.kode).toUpperCase();
  if (!/^[A-Z0-9]{3,20}$/.test(kode)) return bad(res, 'Kode promo 3–20 karakter huruf/angka tanpa spasi');
  const diskon = Number(body.diskonPersen);
  if (!Number.isInteger(diskon) || diskon < 1 || diskon > 100) return bad(res, 'Diskon harus bilangan bulat 1–100 (%)');
  const isNew = !db.getPromoCodes().some(p => p.kode.toUpperCase() === kode);
  const saved = db.savePromoCode({ kode, diskonPersen: diskon, deskripsi: str(body.deskripsi), aktif: body.aktif ?? true });
  return res.status(isNew ? 201 : 200).json({ success: true, data: saved });
};

export const setPromoStatus = (req: Request, res: Response) => {
  const promo = db.getPromoCodes().find(p => p.kode.toUpperCase() === req.params.kode.toUpperCase());
  if (!promo) return notFound(res, 'Kode promo');
  if (typeof req.body?.aktif !== 'boolean') return bad(res, "Field 'aktif' (boolean) wajib diisi");
  return res.json({ success: true, data: db.savePromoCode({ ...promo, aktif: req.body.aktif }) });
};

// ============================================================================
// PENGGUNA & TRANSAKSI
// ============================================================================
export const listUsers = (req: Request, res: Response) => {
  const q = str(req.query.q).toLowerCase();
  const peran = str(req.query.peran);
  const status = str(req.query.status);
  const list = db.getUsers().filter(u => {
    if (peran && u.peran !== peran) return false;
    if (status && u.status !== status) return false;
    if (q && !`${u.nama} ${u.email}`.toLowerCase().includes(q)) return false;
    return true;
  });
  return res.json({ success: true, count: list.length, data: list });
};

export const setUserStatus = (req: Request, res: Response) => {
  const status = req.body?.status as UserStatus;
  if (!USER_STATUS.includes(status)) return bad(res, "Status harus 'active' atau 'suspended'");
  if (req.params.id === res.locals.user.id && status === 'suspended') {
    return bad(res, 'Admin tidak bisa menangguhkan akunnya sendiri');
  }
  const user = db.updateUserStatus(req.params.id, status);
  return user ? res.json({ success: true, data: user }) : notFound(res, 'Pengguna');
};

/** Daftar transaksi terbaru dulu, diperkaya nama pengguna & judul undangan. */
export const listOrders = (req: Request, res: Response) => {
  const status = str(req.query.status);
  const list = db
    .getOrders()
    .filter(o => !status || o.status === status)
    .sort((a, b) => b.dibuatPada.localeCompare(a.dibuatPada))
    .map(o => ({
      ...o,
      namaPengguna: db.getUserById(o.userId)?.nama ?? o.userId,
      judulUndangan: db.getInvitationById(o.undanganId)?.judul ?? o.undanganId,
    }));
  return res.json({ success: true, count: list.length, data: list });
};

// ============================================================================
// MODERASI KONTEN
// ============================================================================
export const listReports = (req: Request, res: Response) => {
  const status = str(req.query.status);
  const list = db
    .getReports()
    .filter(r => !status || r.status === status)
    .sort((a, b) => b.waktu.localeCompare(a.waktu));
  return res.json({ success: true, count: list.length, data: list });
};

export const resolveReport = (req: Request, res: Response) => {
  const status = req.body?.status;
  if (status !== 'ditindak' && status !== 'diabaikan') return bad(res, "Status harus 'ditindak' atau 'diabaikan'");
  const report = db.resolveReport(req.params.id, status, str(req.body?.catatanTindakan) || undefined);
  return report ? res.json({ success: true, data: report }) : notFound(res, 'Laporan');
};

/** Semua ucapan termasuk yang disembunyikan (endpoint publik hanya menampilkan yang tampil). */
export const listAllWishes = (req: Request, res: Response) => {
  const list = db.getWishes(str(req.query.undanganId) || undefined);
  return res.json({ success: true, count: list.length, data: list });
};

export const setWishVisibility = (req: Request, res: Response) => {
  if (typeof req.body?.tampil !== 'boolean') return bad(res, "Field 'tampil' (boolean) wajib diisi");
  const wish = db.setWishVisibility(req.params.id, req.body.tampil);
  return wish ? res.json({ success: true, data: wish }) : notFound(res, 'Ucapan');
};

export const listInvitations = (_req: Request, res: Response) => {
  const list = db.getInvitations();
  return res.json({ success: true, count: list.length, data: list });
};

/** Nonaktifkan undangan (status archived) dan, bila ada, tandai laporannya ditindak. */
export const takedownInvitation = (req: Request, res: Response) => {
  const alasan = str(req.body?.alasan);
  if (!alasan) return bad(res, 'Alasan takedown wajib diisi');
  const inv = db.getInvitationById(req.params.id);
  if (!inv) return notFound(res, 'Undangan');

  const saved = db.saveInvitation({ ...inv, status: 'archived', diperbaruiPada: new Date().toISOString() });
  const reportId = str(req.body?.reportId);
  const report = reportId ? db.resolveReport(reportId, 'ditindak', `Takedown: ${alasan}`) : undefined;
  return res.json({ success: true, data: { undangan: saved, laporan: report ?? null } });
};
