import { addOutline, rasterize, toRaw } from "../render";
import type { FullPose, RawImage, Skin } from "../types";
import { modelFor } from "./fit";
import type { ResolvedOptions } from "./options";

export function draw(skin: Skin, n: ResolvedOptions, pose: FullPose, yaw: number, ppu: number): RawImage {
  const model = modelFor(skin, n, pose);
  const img = rasterize(model, skin, {
    yaw,
    pitch: n.pitch,
    size: n.size,
    samples: n.samples,
    ppu,
    shading: n.shading,
  });
  if (n.outline) addOutline(img, n.size, n.outline);
  return toRaw(img, n.size);
}
