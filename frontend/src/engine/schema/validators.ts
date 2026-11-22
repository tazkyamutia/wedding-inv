import { InvitationConfig, PlanTier, Template } from '../../types';
import { canAccessCoverVariant, mockPlans } from '../../data/plans';
import { getThemeBySlug } from '../../themes';
import { EditorFormValue, SchemaGroupId } from './invitationSchema';
import { sampleInvitation } from '../../data/sampleInvitation';

export interface ValidationIssue {
  field: string;
  grup: SchemaGroupId;
  pesan: string;
}

export interface CompletionTask {
  id: string;
  label: string;
  grup: SchemaGroupId;
  fieldKey: string;
  selesai: boolean;
}

export interface CompletionReport {
  persentase: number;
  tasks: CompletionTask[];
}

export const TAKEN_MOCK_SLUGS = ['romeo-juliet', 'andi-siti', 'undangan-contoh', 'admin', 'test'];

/** Aturan slug yang sama dengan backend: 3–60 karakter, huruf kecil, angka, dan tanda hubung. */
export const SLUG_PATTERN = /^[a-z0-9](?:[a-z0-9-]{1,58}[a-z0-9])?$/;

export function isSlugFormatValid(slug: string): boolean {
  const clean = slug.trim();
  return clean.length >= 3 && clean.length <= 60 && SLUG_PATTERN.test(clean);
}

/** Pesan kesalahan format slug yang spesifik (untuk validasi saat mengetik); null bila valid. */
export function slugFormatError(slug: string): string | null {
  const clean = slug.trim();
  if (!clean) return 'Slug tautan undangan wajib diisi.';
  if (/[^a-z0-9-]/.test(clean)) return 'Hanya boleh huruf kecil (a–z), angka, dan tanda hubung (-).';
  if (clean.length < 3) return `Minimal 3 karakter (sekarang ${clean.length}).`;
  if (clean.length > 60) return `Maksimal 60 karakter (sekarang ${clean.length}).`;
  if (clean.startsWith('-') || clean.endsWith('-')) return 'Tidak boleh diawali atau diakhiri tanda hubung.';
  return SLUG_PATTERN.test(clean) ? null : 'Format slug tidak valid.';
}

export function isSlugAvailableMock(slug: string, currentInvitationSlug?: string): boolean {
  const clean = slug.trim().toLowerCase();
  if (!clean) return false;
  if (currentInvitationSlug && clean === currentInvitationSlug.toLowerCase()) {
    return true;
  }
  return !TAKEN_MOCK_SLUGS.includes(clean);
}

/**
 * Foto contoh berasal dari layanan stok (unsplash/picsum). Foto unggahan pengguna
 * selalu berupa data URL hasil kompresi atau file di server, jadi tidak tertangkap.
 */
const SAMPLE_PHOTO_HOSTS = ['images.unsplash.com', 'picsum.photos'];
export function isSamplePhoto(url: string | undefined): boolean {
  if (!url) return false;
  try {
    return SAMPLE_PHOTO_HOSTS.includes(new URL(url).hostname);
  } catch {
    return false;
  }
}

const SAMPLE = sampleInvitation.config;
const SAMPLE_ACCOUNT_NUMBERS = new Set(SAMPLE.amplopDigital.rekening.map((r) => r.nomor.replace(/\D/g, '')));
const SAMPLE_VENUES = new Set(SAMPLE.acara.map((a) => a.lokasi.trim().toLowerCase()).filter(Boolean));
const SAMPLE_STORY_TITLES = new Set(SAMPLE.kisahCinta.map((k) => k.judul.trim().toLowerCase()));
const SAMPLE_GIFT_ADDRESS = (SAMPLE.amplopDigital.alamatKado || '').trim().toLowerCase();

/**
 * Isi contoh yang tidak boleh ikut terbit. Rekening/QRIS contoh paling berbahaya
 * (tamu bisa salah transfer), venue contoh menyesatkan, foto & kisah contoh bukan
 * milik mempelai. Bagian yang dinonaktifkan tidak diperiksa.
 */
export function findSampleContentIssues(config: InvitationConfig): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const aktif = (id: string) => config.sections?.find((s) => s.id === id)?.aktif !== false;
  const amplop = config.amplopDigital || { rekening: [] };

  if (aktif('gift')) {
    (amplop.rekening || []).forEach((r, idx) => {
      if (SAMPLE_ACCOUNT_NUMBERS.has(String(r.nomor || '').replace(/\D/g, ''))) {
        issues.push({
          field: `amplopDigital.rekening.${idx}.nomor`,
          grup: 'amplopDigital',
          pesan: `Rekening ke-${idx + 1} masih nomor contoh (a.n. ${r.atasNama}). Ganti dengan rekening Anda atau hapus.`,
        });
      }
    });
    if (isSamplePhoto(amplop.qris)) {
      issues.push({
        field: 'amplopDigital.qris',
        grup: 'amplopDigital',
        pesan: 'Gambar QRIS masih contoh. Unggah QRIS Anda atau kosongkan.',
      });
    }
    if (SAMPLE_GIFT_ADDRESS && (amplop.alamatKado || '').trim().toLowerCase() === SAMPLE_GIFT_ADDRESS) {
      issues.push({
        field: 'amplopDigital.alamatKado',
        grup: 'amplopDigital',
        pesan: 'Alamat pengiriman kado masih alamat contoh. Ganti atau kosongkan.',
      });
    }
  }

  (config.acara || []).forEach((a, idx) => {
    if (SAMPLE_VENUES.has((a.lokasi || '').trim().toLowerCase())) {
      issues.push({
        field: `acara.${idx}.lokasi`,
        grup: 'acara',
        pesan: `Lokasi acara "${a.nama || idx + 1}" masih lokasi contoh. Isi dengan tempat acara Anda.`,
      });
    }
  });

  if (isSamplePhoto(config.mempelai.wanita.foto)) {
    issues.push({ field: 'mempelai.wanita.foto', grup: 'mempelai', pesan: 'Foto mempelai wanita masih foto contoh. Unggah foto Anda.' });
  }
  if (isSamplePhoto(config.mempelai.pria.foto)) {
    issues.push({ field: 'mempelai.pria.foto', grup: 'mempelai', pesan: 'Foto mempelai pria masih foto contoh. Unggah foto Anda.' });
  }
  if (isSamplePhoto(config.fotoSampul)) {
    issues.push({ field: 'fotoSampul', grup: 'galeri', pesan: 'Foto sampul masih foto contoh. Unggah foto Anda.' });
  }

  if (aktif('gallery')) {
    const contoh = (config.galeri || []).filter((g) => isSamplePhoto(g.url)).length;
    if (contoh > 0) {
      issues.push({
        field: 'galeri',
        grup: 'galeri',
        pesan: `Galeri masih berisi ${contoh} foto contoh. Ganti dengan foto Anda atau hapus.`,
      });
    }
  }

  if (aktif('loveStory')) {
    const contoh = (config.kisahCinta || []).filter(
      (k) => SAMPLE_STORY_TITLES.has((k.judul || '').trim().toLowerCase()) || isSamplePhoto(k.foto)
    ).length;
    if (contoh > 0) {
      issues.push({
        field: 'kisahCinta',
        grup: 'kisahCinta',
        pesan: `Kisah Cinta masih berisi ${contoh} cerita contoh. Tulis kisah Anda, hapus, atau nonaktifkan bagian ini.`,
      });
    }
  }

  return issues;
}

/**
 * Validasi menyeluruh terhadap data undangan dengan pesan galat Bahasa Indonesia
 * serta pemetaan ke grup accordion untuk auto-scroll.
 */
export function validateInvitationConfig(
  config: InvitationConfig,
  undanganMeta?: { slug: string; kataSandi?: string; kedaluwarsa?: string },
  currentOriginalSlug?: string
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  if (!config.mempelai.wanita.namaLengkap.trim()) {
    issues.push({
      field: 'mempelai.wanita.namaLengkap',
      grup: 'mempelai',
      pesan: 'Nama lengkap mempelai wanita wajib diisi.',
    });
  }

  if (!config.mempelai.wanita.namaPanggilan.trim()) {
    issues.push({
      field: 'mempelai.wanita.namaPanggilan',
      grup: 'mempelai',
      pesan: 'Nama panggilan mempelai wanita wajib diisi.',
    });
  }

  if (!config.mempelai.wanita.orangTua.trim()) {
    issues.push({
      field: 'mempelai.wanita.orangTua',
      grup: 'mempelai',
      pesan: 'Keterangan orang tua mempelai wanita wajib diisi.',
    });
  }

  if (!config.mempelai.pria.namaLengkap.trim()) {
    issues.push({
      field: 'mempelai.pria.namaLengkap',
      grup: 'mempelai',
      pesan: 'Nama lengkap mempelai pria wajib diisi.',
    });
  }

  if (!config.mempelai.pria.namaPanggilan.trim()) {
    issues.push({
      field: 'mempelai.pria.namaPanggilan',
      grup: 'mempelai',
      pesan: 'Nama panggilan mempelai pria wajib diisi.',
    });
  }

  if (!config.mempelai.pria.orangTua.trim()) {
    issues.push({
      field: 'mempelai.pria.orangTua',
      grup: 'mempelai',
      pesan: 'Keterangan orang tua mempelai pria wajib diisi.',
    });
  }

  if (!config.teksKustom.salamPembuka.trim()) {
    issues.push({
      field: 'teksKustom.salamPembuka',
      grup: 'mempelai',
      pesan: 'Teks salam pembuka wajib diisi.',
    });
  }

  if (!config.acara || config.acara.length === 0) {
    issues.push({
      field: 'acara',
      grup: 'acara',
      pesan: 'Minimal satu jadwal acara harus ditambahkan.',
    });
  } else {
    config.acara.forEach((item, idx) => {
      if (!item.nama.trim()) {
        issues.push({
          field: `acara.${idx}.nama`,
          grup: 'acara',
          pesan: `Nama acara ke-${idx + 1} wajib diisi.`,
        });
      }
      if (!item.tanggal.trim()) {
        issues.push({
          field: `acara.${idx}.tanggal`,
          grup: 'acara',
          pesan: `Tanggal acara ke-${idx + 1} wajib diisi.`,
        });
      }
      if (!item.lokasi.trim()) {
        issues.push({
          field: `acara.${idx}.lokasi`,
          grup: 'acara',
          pesan: `Lokasi acara ke-${idx + 1} wajib diisi.`,
        });
      }
    });
  }

  if (!/^#[0-9A-Fa-f]{6}$/.test(config.tampilan.warnaAksen.trim())) {
    issues.push({
      field: 'tampilan.warnaAksen',
      grup: 'tampilan',
      pesan: 'Format warna aksen harus berupa kode HEX 6 digit (contoh: #B8665A).',
    });
  }

  if (undanganMeta) {
    const slug = undanganMeta.slug.trim();
    if (!slug) {
      issues.push({
        field: 'undanganMeta.slug',
        grup: 'pengaturanUndangan',
        pesan: 'Slug tautan undangan wajib diisi.',
      });
    } else if (!isSlugFormatValid(slug)) {
      issues.push({
        field: 'undanganMeta.slug',
        grup: 'pengaturanUndangan',
        pesan: `Slug tidak valid: ${slugFormatError(slug) ?? 'gunakan huruf kecil, angka, dan tanda hubung (3–60 karakter).'}`,
      });
    } else if (!isSlugAvailableMock(slug, currentOriginalSlug)) {
      issues.push({
        field: 'undanganMeta.slug',
        grup: 'pengaturanUndangan',
        pesan: `Slug "${slug}" sudah dipakai pasangan lain. Silakan pilih kombinasi lain.`,
      });
    }
  }

  issues.push(...findSampleContentIssues(config));

  if (!config.teksKustom.penutup.trim()) {
    issues.push({
      field: 'teksKustom.penutup',
      grup: 'pengaturanUndangan',
      pesan: 'Kalimat penutup wajib diisi.',
    });
  }

  return issues;
}

/**
 * Menghitung persentase kesiapan undangan beserta daftar tugas yang masih tersisa.
 */
export function computeEditorCompletion(
  value: EditorFormValue,
  currentOriginalSlug?: string
): CompletionReport {
  const tasks: CompletionTask[] = [
    {
      id: 'tsk-mempelai',
      label: 'Lengkapi profil & nama panggilan kedua mempelai',
      grup: 'mempelai',
      fieldKey: 'mempelai.wanita.namaLengkap',
      selesai: Boolean(
        value.mempelai.wanita.namaLengkap.trim() &&
          value.mempelai.wanita.namaPanggilan.trim() &&
          value.mempelai.pria.namaLengkap.trim() &&
          value.mempelai.pria.namaPanggilan.trim()
      ),
    },
    {
      id: 'tsk-foto-mempelai',
      label: 'Pasang foto potret mempelai wanita & pria',
      grup: 'mempelai',
      fieldKey: 'mempelai.wanita.foto',
      selesai: Boolean(value.mempelai.wanita.foto.trim() && value.mempelai.pria.foto.trim()),
    },
    {
      id: 'tsk-acara',
      label: 'Isi minimal 1 jadwal & lokasi acara pernikahan',
      grup: 'acara',
      fieldKey: 'acara',
      selesai: Boolean(
        value.acara.length > 0 &&
          value.acara[0].nama.trim() &&
          value.acara[0].tanggal.trim() &&
          value.acara[0].lokasi.trim()
      ),
    },
    {
      id: 'tsk-galeri',
      label: 'Unggah minimal 3 foto ke album galeri',
      grup: 'galeri',
      fieldKey: 'galeri',
      selesai: value.galeri.length >= 3,
    },
    {
      id: 'tsk-kisah',
      label: 'Ceritakan minimal 1 momen di Kisah Cinta',
      grup: 'kisahCinta',
      fieldKey: 'kisahCinta',
      selesai: value.kisahCinta.length >= 1,
    },
    {
      id: 'tsk-musik',
      label: 'Pilih musik latar undangan',
      grup: 'musik',
      fieldKey: 'musik',
      selesai: Boolean(value.musik.judul.trim() && value.musik.url.trim()),
    },
    {
      id: 'tsk-amplop',
      label: 'Tambahkan rekening atau QRIS di Amplop Digital',
      grup: 'amplopDigital',
      fieldKey: 'amplopDigital.rekening',
      selesai: Boolean(
        value.amplopDigital.rekening.length > 0 || value.amplopDigital.qris?.trim()
      ),
    },
    {
      id: 'tsk-slug',
      label: 'Pastikan slug tautan unik valid & tersedia',
      grup: 'pengaturanUndangan',
      fieldKey: 'undanganMeta.slug',
      selesai:
        isSlugFormatValid(value.undanganMeta.slug) &&
        isSlugAvailableMock(value.undanganMeta.slug, currentOriginalSlug),
    },
  ];

  const completedCount = tasks.filter((t) => t.selesai).length;
  const persentase = Math.round((completedCount / tasks.length) * 100);

  return { persentase, tasks };
}

export interface TemplateMigrationPreview {
  nextConfig: InvitationConfig;
  compatibleSummary: string[];
  untransferredItems: string[];
}

/**
 * Memetakan konfigurasi undangan saat pengguna mengganti template tanpa kehilangan data,
 * sekaligus mendeteksi pengaturan yang perlu disesuaikan (mis. jenisSampul atau efek3D).
 */
export function mapConfigToNewTemplate(
  currentConfig: InvitationConfig,
  targetTemplate: Template,
  userPlan: PlanTier
): TemplateMigrationPreview {
  const newTheme = getThemeBySlug(targetTemplate.themeSlug || targetTemplate.slug);
  const compatibleSummary: string[] = [
    `Data kedua mempelai (${currentConfig.mempelai.wanita.namaPanggilan} & ${currentConfig.mempelai.pria.namaPanggilan})`,
    `${currentConfig.acara.length} jadwal rangkaian acara & zona waktu ${currentConfig.zonaWaktu}`,
    `${currentConfig.galeri.length} foto galeri & ${currentConfig.kisahCinta.length} momen kisah cinta`,
    `${currentConfig.amplopDigital.rekening.length} rekening amplop digital & musik latar`,
  ];
  const untransferredItems: string[] = [];

  // Cek dukungan jenisSampul pada tema baru dan paket
  let nextCover = currentConfig.tampilan.jenisSampul;
  const supportedByNewTheme = newTheme.supportedCovers.includes(
    nextCover as 'classic' | 'parallax3d' | 'gate3d' | 'envelope3d'
  );
  const allowedByPlan = canAccessCoverVariant(userPlan, nextCover);

  if (!supportedByNewTheme) {
    untransferredItems.push(
      `Jenis sampul "${nextCover}" tidak didukung oleh tema "${targetTemplate.nama}", sehingga otomatis disesuaikan ke sampul bawaan tema ("${newTheme.defaultCover}").`
    );
    nextCover = newTheme.defaultCover;
  } else if (!allowedByPlan) {
    untransferredItems.push(
      `Jenis sampul "${nextCover}" membutuhkan paket yang lebih tinggi, sehingga disesuaikan ke "classic".`
    );
    nextCover = 'classic';
  }

  // Cek efek 3D
  let nextEfek3D = currentConfig.tampilan.efek3D;
  if (nextEfek3D && !targetTemplate.punya3D) {
    untransferredItems.push(
      `Efek interaktif 3D dinonaktifkan karena template "${targetTemplate.nama}" merupakan template 2D.`
    );
    nextEfek3D = false;
  } else if (!nextEfek3D && targetTemplate.punya3D && nextCover !== 'classic') {
    nextEfek3D = true;
  }

  // Cek warna aksen & tipografi bawaan tema baru
  if (currentConfig.tampilan.warnaAksen !== newTheme.colors.accent) {
    untransferredItems.push(
      `Warna aksen sebelumnya (${currentConfig.tampilan.warnaAksen}) disesuaikan ke palet bawaan tema baru (${newTheme.colors.accent}) agar tetap selaras (dapat Anda ubah kembali).`
    );
  }

  const planObj = mockPlans.find((p) => p.id === userPlan) || mockPlans[0];
  if (currentConfig.galeri.length > planObj.batas.foto) {
    untransferredItems.push(
      `Jumlah foto galeri saat ini (${currentConfig.galeri.length} foto) melebihi kuota Paket ${planObj.nama} (${planObj.batas.foto} foto). Foto tetap tersimpan namun disarankan merapikan galeri.`
    );
  }

  const nextConfig: InvitationConfig = {
    ...currentConfig,
    tampilan: {
      ...currentConfig.tampilan,
      warnaAksen: newTheme.colors.accent,
      fontJudul: newTheme.fonts.heading,
      fontIsi: newTheme.fonts.body,
      partikel: newTheme.defaultParticles,
      jenisSampul: nextCover,
      efek3D: nextEfek3D,
    },
  };

  return {
    nextConfig,
    compatibleSummary,
    untransferredItems,
  };
}
