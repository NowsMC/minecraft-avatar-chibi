import type { RawImage, SheetOptions } from "../types";
import { parseColor } from "./color";
import { scaleNearest } from "./transform";

export function composeSheet(images: RawImage[], options: SheetOptions = {}): RawImage {
  if (images.length === 0) throw new Error("composeSheet needs at least one image");
  const columns = Math.max(1, Math.min(options.columns ?? images.length, images.length));
  const rows = Math.ceil(images.length / columns);
  const gap = Math.max(0, options.gap ?? 1);
  const scale = Math.max(1, Math.floor(options.scale ?? 1));
  const cellW = Math.max(...images.map((i) => i.width));
  const cellH = Math.max(...images.map((i) => i.height));
  const width = gap + columns * (cellW + gap);
  const height = gap + rows * (cellH + gap);
  const data = new Uint8Array(width * height * 4);
  if (options.background) {
    const [r, g, b] = parseColor(options.background);
    for (let i = 0; i < width * height; i++) {
      data[i * 4] = r;
      data[i * 4 + 1] = g;
      data[i * 4 + 2] = b;
      data[i * 4 + 3] = 255;
    }
  }
  images.forEach((img, idx) => {
    const ox = gap + (idx % columns) * (cellW + gap) + Math.floor((cellW - img.width) / 2);
    const oy = gap + Math.floor(idx / columns) * (cellH + gap) + Math.floor((cellH - img.height) / 2);
    for (let y = 0; y < img.height; y++) {
      for (let x = 0; x < img.width; x++) {
        const si = (y * img.width + x) * 4;
        if (img.data[si + 3] === 0) continue;
        const di = ((oy + y) * width + ox + x) * 4;
        data.set(img.data.subarray(si, si + 4), di);
      }
    }
  });
  const sheet: RawImage = { width, height, data };
  return scale === 1 ? sheet : scaleNearest(sheet, scale);
}
