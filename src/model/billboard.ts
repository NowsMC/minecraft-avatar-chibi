import { DEG, applyOps, type Vec } from "../math";
import type { Model, Part } from "./types";

export function prepareParts(model: Model, yawDeg: number): Part[] {
  const yaw = yawDeg * DEG;
  return model.parts.map((part) => {
    if (!part.billboard) return part;
    const c: Vec = [
      (part.min[0] + part.max[0]) / 2,
      (part.min[1] + part.max[1]) / 2,
      (part.min[2] + part.max[2]) / 2,
    ];
    const pivot = applyOps(c, part.ops);
    return { ...part, ops: [...part.ops, { axis: 1, angle: -yaw, pivot }] };
  });
}
