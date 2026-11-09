import { useMemo } from 'react';
import { flatten, readableOn } from '../themes/contrast';

/**
 * Varian aksen yang aman dipakai sebagai warna TEKS di atas latar tema.
 *
 * Aksen dipilih demi karakter budaya (emas songket, sage, gading), bukan
 * keterbacaan; dipakai mentah sebagai teks, sebagian gagal ambang 4.5:1.
 * Hook ini menurunkan varian sewarna yang lolos, tanpa mengubah warna bidang.
 */
export function useInkAccent(accent: string, background: string): string {
  return useMemo(
    () => readableOn(flatten(accent, background), background),
    [accent, background]
  );
}
