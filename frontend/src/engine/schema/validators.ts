import { InvitationConfig, PlanTier, Template } from '../../types';
import { canAccessCoverVariant, mockPlans } from '../../data/plans';
import { getThemeBySlug } from '../../themes';
import { EditorFormValue, SchemaGroupId } from './invitationSchema';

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

export function isSlugFormatValid(slug: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug.trim()) && slug.trim().length >= 3;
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
        pesan: 'Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung (minimal 3 karakter).',
      });
    } else if (!isSlugAvailableMock(slug, currentOriginalSlug)) {
      issues.push({
        field: 'undanganMeta.slug',
        grup: 'pengaturanUndangan',
        pesan: `Slug "${slug}" sudah dipakai pasangan lain. Silakan pilih kombinasi lain.`,
      });
    }
  }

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
