import type { RawImage } from "../types";

export function detectSlim(image: RawImage): boolean {
  const s = image.width / 64;
  const columnEmpty = (x: number, y0: number, y1: number) => {
    for (let y = y0 * s; y < y1 * s; y++) {
      for (let xx = x * s; xx < (x + 1) * s; xx++) {
        if (image.data[(y * image.width + xx) * 4 + 3] !== 0) return false;
      }
    }
    return true;
  };
  return columnEmpty(47, 20, 32) && columnEmpty(39, 52, 64);
}
