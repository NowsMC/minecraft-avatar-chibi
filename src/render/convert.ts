import type { RawImage } from "../types";

export function toRaw(img: Uint32Array, size: number): RawImage {
  const data = new Uint8Array(size * size * 4);
  for (let i = 0; i < img.length; i++) {
    const c = img[i];
    if (c === 0) continue;
    data[i * 4] = c & 255;
    data[i * 4 + 1] = (c >> 8) & 255;
    data[i * 4 + 2] = (c >> 16) & 255;
    data[i * 4 + 3] = 255;
  }
  return { width: size, height: size, data };
}
