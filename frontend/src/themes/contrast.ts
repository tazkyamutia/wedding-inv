/**
 * Util kontras WCAG untuk token tema.
 *
 * Aksen tema dipilih karena karakter budayanya (emas, sage, krem gading), bukan
 * karena keterbacaannya. Dipakai langsung sebagai warna teks, sebagian gagal 4.5:1.
 * Fungsi di sini menurunkan varian yang tetap sewarna tetapi lolos ambang baca.
 */

type Rgb = [number, number, number];

function parse(color: string): Rgb {
  if (color.startsWith('#')) {
    const h = color.slice(1);
    const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const m = color.match(/[\d.]+/g);
  return m ? [Number(m[0]), Number(m[1]), Number(m[2])] : [0, 0, 0];
}

/**
 * Ratakan warna semi-transparan ke latarnya. Token `textMuted` tema berupa
 * rgba(); mengukur kontrasnya tanpa mencampur latar memberi angka yang salah.
 */
export function flatten(color: string, bg: string): string {
  const m = color.match(/[\d.]+/g);
  if (!color.startsWith('rgba') || !m || m.length < 4) return color;
  const alpha = Number(m[3]);
  const fg = [Number(m[0]), Number(m[1]), Number(m[2])] as Rgb;
  const back = parse(bg);
  return toHex([0, 1, 2].map(i => fg[i] * alpha + back[i] * (1 - alpha)) as Rgb);
}

function luminance(color: string): number {
  const [r, g, b] = parse(color).map(v => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a: string, b: string): number {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

function toHex([r, g, b]: Rgb): string {
  return `#${[r, g, b].map(v => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
}

function mix(a: string, b: string, t: number): string {
  const pa = parse(a);
  const pb = parse(b);
  return toHex([0, 1, 2].map(i => pa[i] + (pb[i] - pa[i]) * t) as Rgb);
}

/**
 * Varian `color` yang terbaca di atas `bg`: dicampur bertahap ke arah hitam atau
 * putih (mana pun yang menjauh dari latar) sampai mencapai `min`.
 */
export function readableOn(color: string, bg: string, min = 4.5): string {
  if (contrastRatio(color, bg) >= min) return color;
  // Coba kedua arah: warna bisa sudah mentok di satu ujung (putih di atas latar
  // sedang), sehingga mencampur ke arah itu lagi tidak mengubah apa pun.
  let best = color;
  let bestRatio = contrastRatio(color, bg);
  for (const target of ['#FFFFFF', '#000000']) {
    for (let t = 0.1; t <= 1.0001; t += 0.1) {
      const candidate = mix(color, target, t);
      const r = contrastRatio(candidate, bg);
      if (r >= min) return candidate;
      if (r > bestRatio) {
        bestRatio = r;
        best = candidate;
      }
    }
  }
  return best;
}

/** Warna teks paling kontras di atas bidang `bg`, dari kandidat yang diberikan. */
export function bestOn(bg: string, candidates: string[]): string {
  return candidates
    .map(c => [c, contrastRatio(bg, c)] as const)
    .sort((a, b) => b[1] - a[1])[0][0];
}
