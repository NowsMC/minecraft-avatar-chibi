import type { RawImage, Skin, SkinModel } from "../types";
import { detectSlim } from "./detect";
import { upgradeLegacy } from "./legacy";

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
