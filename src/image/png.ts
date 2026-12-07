import fs from "node:fs";
import path from "node:path";
import pngjs from "pngjs";
import type { RawImage } from "../types";
import { checkRaw } from "./raw";

const { PNG } = pngjs;

export function decodePng(bytes: Uint8Array): RawImage {
  const png = PNG.sync.read(Buffer.from(bytes));
  return { width: png.width, height: png.height, data: Uint8Array.from(png.data) };
}

export function encodePng(image: RawImage, options: { scale?: number } = {}): Buffer {
  checkRaw(image);
  const scale = Math.max(1, Math.floor(options.scale ?? 1));
  const out = new PNG({ width: image.width * scale, height: image.height * scale });
  for (let y = 0; y < out.height; y++) {
    const sy = Math.floor(y / scale);
    for (let x = 0; x < out.width; x++) {
      const si = (sy * image.width + Math.floor(x / scale)) * 4;
      const di = (y * out.width + x) * 4;
      out.data[di] = image.data[si];
      out.data[di + 1] = image.data[si + 1];
      out.data[di + 2] = image.data[si + 2];
      out.data[di + 3] = image.data[si + 3];
    }
  }
  return PNG.sync.write(out);
}

export async function savePng(
  file: string,
  image: RawImage,
  options: { scale?: number } = {},
): Promise<void> {
  await fs.promises.mkdir(path.dirname(path.resolve(file)), { recursive: true });
  await fs.promises.writeFile(file, encodePng(image, options));
}
