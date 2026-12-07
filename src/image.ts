import fs from "node:fs";
import path from "node:path";
import pngjs from "pngjs";
import type { Color, ImageInput, RawImage, SheetOptions } from "./types";

const { PNG } = pngjs;

const URL_PATTERN = /^https?:\/\//i;

export function isRawImage(value: unknown): value is RawImage {
  return (
    typeof value === "object" &&
    value !== null &&
    !(value instanceof Uint8Array) &&
    typeof (value as RawImage).width === "number" &&
    typeof (value as RawImage).height === "number" &&
    (value as RawImage).data instanceof Uint8Array
  );
}

function checkRaw(image: RawImage): RawImage {
  if (image.width <= 0 || image.height <= 0) {
    throw new Error("image must have a positive width and height");
  }
  if (image.data.length !== image.width * image.height * 4) {
    throw new Error("image data must be RGBA with length width * height * 4");
  }
  return image;
}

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

export function loadImageSync(input: ImageInput): RawImage {
  if (typeof input === "string") {
    if (URL_PATTERN.test(input)) {
      throw new Error("URL inputs need the async loader, use loadImage or loadSkin");
    }
    return decodePng(fs.readFileSync(input));
  }
  if (isRawImage(input)) return checkRaw(input);
  return decodePng(input);
}

export async function loadImage(input: ImageInput): Promise<RawImage> {
  if (typeof input === "string" && URL_PATTERN.test(input)) {
    const res = await fetch(input);
    if (!res.ok) throw new Error(`failed to fetch ${input}: ${res.status}`);
    return decodePng(new Uint8Array(await res.arrayBuffer()));
  }
  return loadImageSync(input);
}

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

export function parseColor(color: Color): [number, number, number] {
  if (typeof color !== "string") return [color[0], color[1], color[2]];
  const m = /^#?([0-9a-f]{6})$/i.exec(color.trim());
  if (!m) throw new Error(`invalid color ${color}, expected #rrggbb`);
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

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
