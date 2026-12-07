import { flipHorizontal, loadImageSync } from "../image";
import type { HeldItem } from "../types";
import type { ResolvedItem } from "./types";

export function resolveItem(item: HeldItem): ResolvedItem {
  const image = loadImageSync(item.image);
  return {
    image: item.flip ? flipHorizontal(image) : image,
    hand: item.hand ?? "right",
    size: item.size ?? 9,
    mode: item.mode ?? "billboard",
    rotation: item.rotation ?? 0,
    anchor: item.anchor ? [item.anchor[0], item.anchor[1]] : [0.5, 0.25],
    offset: item.offset ? [item.offset[0], item.offset[1], item.offset[2]] : [0, 0, 0],
    thickness: item.thickness ?? 0.8,
    armAngle: item.armAngle ?? 0,
  };
}
