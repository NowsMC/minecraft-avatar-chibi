import type { RawImage } from "../src/index";

export function fixtureSkin(width = 64, height = 64, slim = false): RawImage {
  const data = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      data[i] = (x * 37 + 40) & 255;
      data[i + 1] = (y * 53 + 90) & 255;
      data[i + 2] = ((x + y) * 29 + 20) & 255;
      data[i + 3] = 255;
    }
  }
  if (slim) {
    for (let y = 20; y < 32; y++) data[(y * width + 47) * 4 + 3] = 0;
    for (let y = 52; y < 64; y++) data[(y * width + 39) * 4 + 3] = 0;
  }
  return { width, height, data };
}

export function sprite(): RawImage {
  const data = new Uint8Array(8 * 8 * 4);
  for (let i = 0; i < 8; i++) {
    const p = (i * 8 + i) * 4;
    data[p] = 255;
    data[p + 1] = 40;
    data[p + 2] = 40;
    data[p + 3] = 255;
  }
  return { width: 8, height: 8, data };
}

export function opaque(image: RawImage): number {
  let n = 0;
  for (let i = 3; i < image.data.length; i += 4) if (image.data[i] > 0) n++;
  return n;
}

export function same(a: RawImage, b: RawImage): boolean {
  return Buffer.from(a.data).equals(Buffer.from(b.data));
}
