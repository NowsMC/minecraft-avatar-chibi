import { loadImage, loadImageSync } from "./image";
import type { ImageInput, RawImage, Skin, SkinModel, SkinSource } from "./types";

function upgradeLegacy(image: RawImage): RawImage {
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

function detectSlim(image: RawImage): boolean {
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

export function createSkin(image: RawImage, model: SkinModel = "auto"): Skin {
  const { width, height } = image;
  const legacy = width === height * 2;
  if ((!legacy && width !== height) || width % 64 !== 0) {
    throw new Error(`unsupported skin size ${width}x${height}, expected 64x64, 64x32 or a multiple of them`);
  }
  const normalized = legacy ? upgradeLegacy(image) : image;
  const slim = model === "auto" ? !legacy && detectSlim(normalized) : model === "slim";
  return { image: normalized, scale: normalized.width / 64, slim };
}

export function isSkin(value: unknown): value is Skin {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as Skin).scale === "number" &&
    typeof (value as Skin).slim === "boolean" &&
    typeof (value as Skin).image === "object"
  );
}

export function loadSkinSync(input: ImageInput, model: SkinModel = "auto"): Skin {
  return createSkin(loadImageSync(input), model);
}

export async function loadSkin(input: ImageInput, model: SkinModel = "auto"): Promise<Skin> {
  return createSkin(await loadImage(input), model);
}

export function toSkin(source: SkinSource, model: SkinModel = "auto"): Skin {
  return isSkin(source) ? source : loadSkinSync(source, model);
}
