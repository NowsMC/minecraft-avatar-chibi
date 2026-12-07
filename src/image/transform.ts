import type { RawImage } from "../types";

export function flipHorizontal(image: RawImage): RawImage {
  const data = new Uint8Array(image.data.length);
  for (let y = 0; y < image.height; y++) {
    for (let x = 0; x < image.width; x++) {
      const si = (y * image.width + x) * 4;
      const di = (y * image.width + (image.width - 1 - x)) * 4;
      data.set(image.data.subarray(si, si + 4), di);
    }
  }
  return { width: image.width, height: image.height, data };
}

export function scaleNearest(image: RawImage, scale: number): RawImage {
  const s = Math.max(1, Math.floor(scale));
  if (s === 1) return image;
  const width = image.width * s;
  const height = image.height * s;
  const data = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y++) {
    const sy = Math.floor(y / s);
    for (let x = 0; x < width; x++) {
      const si = (sy * image.width + Math.floor(x / s)) * 4;
      data.set(image.data.subarray(si, si + 4), (y * width + x) * 4);
    }
  }
  return { width, height, data };
}
