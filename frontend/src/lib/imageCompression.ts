export interface CompressedImageResult {
  dataUrl: string;
  originalBytes: number;
  compressedBytes: number;
  width: number;
  height: number;
  format: 'WebP' | 'JPEG';
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

/**
 * Mengompres berkas gambar di sisi klien (browser) menjadi format WebP
 * menggunakan elemen <canvas> sebelum disimpan ke state / localStorage.
 */
export async function compressImageToWebP(
  file: File,
  options: { maxDimension?: number; quality?: number; maxFileSizeMB?: number } = {}
): Promise<CompressedImageResult> {
  const maxDimension = options.maxDimension ?? 1080;
  const quality = options.quality ?? 0.8;
  const maxFileSizeMB = options.maxFileSizeMB ?? 8;

  if (!file.type.startsWith('image/')) {
    throw new Error('Format berkas tidak didukung. Pilih gambar JPG, PNG, atau WebP.');
  }

  const maxBytes = maxFileSizeMB * 1024 * 1024;
  if (file.size > maxBytes) {
    throw new Error(
      `Ukuran gambar (${formatFileSize(file.size)}) melebihi batas maksimal ${maxFileSizeMB} MB.`
    );
  }

  const dataUrlSource = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Gagal membaca berkas gambar.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const element = new Image();
    element.onload = () => resolve(element);
    element.onerror = () => reject(new Error('Berkas gambar rusak atau tidak dapat dimuat.'));
    element.src = dataUrlSource;
  });

  let targetWidth = img.naturalWidth || img.width || 800;
  let targetHeight = img.naturalHeight || img.height || 1000;

  if (targetWidth > maxDimension || targetHeight > maxDimension) {
    if (targetWidth >= targetHeight) {
      targetHeight = Math.round((targetHeight * maxDimension) / targetWidth);
      targetWidth = maxDimension;
    } else {
      targetWidth = Math.round((targetWidth * maxDimension) / targetHeight);
      targetHeight = maxDimension;
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Gagal menginisialisasi kanvas kompresi gambar.');
  }

  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  let outputDataUrl = canvas.toDataURL('image/webp', quality);
  let format: 'WebP' | 'JPEG' = 'WebP';

  if (!outputDataUrl.startsWith('data:image/webp')) {
    outputDataUrl = canvas.toDataURL('image/jpeg', quality);
    format = 'JPEG';
  }

  // Perkiraan ukuran byte dari string base64
  const base64Body = outputDataUrl.split(',')[1] || '';
  const compressedBytes = Math.round((base64Body.length * 3) / 4);

  return {
    dataUrl: outputDataUrl,
    originalBytes: file.size,
    compressedBytes,
    width: targetWidth,
    height: targetHeight,
    format,
  };
}
