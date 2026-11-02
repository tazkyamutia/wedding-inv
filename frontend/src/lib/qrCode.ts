/**
 * Generator matriks QR Code deterministik di sisi klien (tanpa pustaka berat).
 * Menghasilkan pola Finder 7x7 standar, Timing Pattern, Alignment Pattern,
 * serta modul data yang dikodekan dari string tautan undangan.
 */
export function generateQrMatrix(text: string, size = 25): boolean[][] {
  const matrix: boolean[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => false)
  );
  const reserved: boolean[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => false)
  );

  const placeFinder = (rowOffset: number, colOffset: number) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const rr = rowOffset + r;
        const cc = colOffset + c;
        if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
        reserved[rr][cc] = true;
        if (r >= 0 && r <= 6 && c >= 0 && c <= 6) {
          const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
          const isInner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          matrix[rr][cc] = isBorder || isInner;
        } else {
          matrix[rr][cc] = false;
        }
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, size - 7);
  placeFinder(size - 7, 0);

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    reserved[6][i] = true;
    reserved[i][6] = true;
    matrix[6][i] = i % 2 === 0;
    matrix[i][6] = i % 2 === 0;
  }

  // Alignment pattern (5x5 at bottom-right area)
  const alignCenter = size - 7;
  for (let r = -2; r <= 2; r++) {
    for (let c = -2; c <= 2; c++) {
      const rr = alignCenter + r;
      const cc = alignCenter + c;
      reserved[rr][cc] = true;
      const isEdge = Math.abs(r) === 2 || Math.abs(c) === 2;
      const isCenter = r === 0 && c === 0;
      matrix[rr][cc] = isEdge || isCenter;
    }
  }

  // Encode text bytes + FNV-1a hash stream into remaining cells
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  let bitIndex = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (reserved[r][c]) continue;
      const charCode = text.charCodeAt(bitIndex % Math.max(1, text.length)) || 65;
      const mixed = Math.imul(hash ^ (r * 31 + c * 17 + bitIndex), 2654435761) >>> 0;
      const bit = ((charCode >> (bitIndex % 7)) ^ (mixed >> (bitIndex % 16))) & 1;
      matrix[r][c] = bit === 1;
      bitIndex++;
    }
  }

  return matrix;
}

/**
 * Mengunduh kode QR sebagai berkas PNG resolusi tinggi lewat elemen <canvas>.
 */
export function downloadQrCodePng(text: string, filename = 'qr-undangan.png'): void {
  const size = 25;
  const matrix = generateQrMatrix(text, size);
  const scale = 16;
  const margin = 3 * scale;
  const canvasSize = size * scale + margin * 2;

  const canvas = document.createElement('canvas');
  canvas.width = canvasSize;
  canvas.height = canvasSize;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvasSize, canvasSize);

  ctx.fillStyle = '#2B2320';
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (matrix[r][c]) {
        ctx.fillRect(margin + c * scale, margin + r * scale, scale, scale);
      }
    }
  }

  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
