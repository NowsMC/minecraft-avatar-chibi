import { loadImage, loadImageSync } from "../image";
import type { ImageInput, Skin, SkinModel, SkinSource } from "../types";
import { createSkin, isSkin } from "./create";

export function loadSkinSync(input: ImageInput, model: SkinModel = "auto"): Skin {
  return createSkin(loadImageSync(input), model);
}

export async function loadSkin(input: ImageInput, model: SkinModel = "auto"): Promise<Skin> {
  return createSkin(await loadImage(input), model);
}

export function toSkin(source: SkinSource, model: SkinModel = "auto"): Skin {
  return isSkin(source) ? source : loadSkinSync(source, model);
}
