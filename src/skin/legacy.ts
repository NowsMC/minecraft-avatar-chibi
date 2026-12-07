import type { RawImage } from "../types";

export function upgradeLegacy(image: RawImage): RawImage {
  const size = image.width;
  const s = size / 64;
  const data = new Uint8Array(size * size * 4);
  data.set(image.data);
  const copyFlipped = (sx: number, sy: number, dx: number, dy: number, w: number, h: number) => {
    for (let y = 0; y < h * s; y++) {
      for (let x = 0; x < w * s; x++) {
        const si = ((sy * s + y) * size + sx * s + (w * s - 1 - x)) * 4;
        const di = ((dy * s + y) * size + dx * s + x) * 4;
        data.copyWithin(di, si, si + 4);
      }
    }
  };
  const mirrorLimb = (su: number, sv: number, du: number, dv: number) => {
    const w = 4;
    const h = 12;
    const d = 4;
    copyFlipped(su + d, sv, du + d, dv, w, d);
    copyFlipped(su + d + w, sv, du + d + w, dv, w, d);
    copyFlipped(su + d, sv + d, du + d, dv + d, w, h);
    copyFlipped(su + 2 * d + w, sv + d, du + 2 * d + w, dv + d, w, h);
    copyFlipped(su, sv + d, du + d + w, dv + d, d, h);
    copyFlipped(su + d + w, sv + d, du, dv + d, d, h);
  };
  mirrorLimb(0, 16, 16, 48);
  mirrorLimb(40, 16, 32, 48);
  return { width: size, height: size, data };
}
