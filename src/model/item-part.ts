import { DEG, type Op, type Vec } from "../math";
import type { ArmBox, Part, ResolvedItem } from "./types";

export function buildItemPart(item: ResolvedItem, arm: ArmBox): Part {
  const iw = item.image.width;
  const ih = item.image.height;
  const k = item.size / Math.max(iw, ih);
  const w = iw * k;
  const h = ih * k;
  const t = item.thickness;
  const [ax, ay] = item.anchor;
  const [ox, oy, oz] = item.offset;
  const gripY = arm.min[1] + (arm.max[1] - arm.min[1]) * 0.12 + oy;
  const cx = (arm.min[0] + arm.max[0]) / 2;
  const cz = (arm.min[2] + arm.max[2]) / 2;

  if (item.mode === "side") {
    const outer = item.hand === "right" ? arm.min[0] - 0.05 - t / 2 : arm.max[0] + 0.05 + t / 2;
    const xc = outer + ox;
    const pz = cz + oz;
    const min: Vec = [xc - t / 2, gripY - ay * h, pz - ax * w];
    const max: Vec = [xc + t / 2, min[1] + h, min[2] + w];
    const roll = (item.hand === "right" ? -item.rotation : item.rotation) * DEG;
    const ops: Op[] = [];
    if (roll !== 0) ops.push({ axis: 0, angle: roll, pivot: [xc, gripY, pz] });
    return {
      min,
      max,
      ops: [...ops, ...arm.ops],
      overlay: false,
      sprite: { image: item.image, side: true },
    };
  }

  const px = cx + ox;
  const zc = arm.max[2] + oz + t / 2 + 0.05;
  const min: Vec = [px - ax * w, gripY - ay * h, zc - t / 2];
  const max: Vec = [min[0] + w, min[1] + h, zc + t / 2];
  const ops: Op[] = [];
  if (item.rotation !== 0) ops.push({ axis: 2, angle: item.rotation * DEG, pivot: [px, gripY, zc] });
  return {
    min,
    max,
    ops: [...ops, ...arm.ops],
    overlay: false,
    sprite: { image: item.image, side: false },
    billboard: item.mode === "billboard",
  };
}
