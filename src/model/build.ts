import { DEG, type Op, type Vec } from "../math";
import type { FullPose } from "../types";
import { buildItemPart } from "./item-part";
import type { ArmBox, BuildOptions, Model, Part } from "./types";

export function buildModel(o: BuildOptions): Model {
  const P = o.proportions;
  const pose: FullPose = { ...o.pose };
  if (o.item) {
    const key = o.item.hand === "right" ? "rightArm" : "leftArm";
    pose[key] += o.item.armAngle;
  }

  const legH = P.leg.height;
  const torsoTop = legH + P.torso.height;
  const headTop = torsoTop + P.head;
  const legW = P.torso.width / 2;
  const armW = o.slim ? P.arm.slimWidth : P.arm.width;
  const armUvW = o.slim ? 3 : 4;
  const parts: Part[] = [];
  const armBoxes: Record<"right" | "left", ArmBox> = {
    right: { min: [0, 0, 0], max: [0, 0, 0], ops: [] },
    left: { min: [0, 0, 0], max: [0, 0, 0], ops: [] },
  };

  const add = (
    min: Vec,
    max: Vec,
    uv: [number, number],
    overlayUv: [number, number],
    dims: Vec,
    inflate: number,
    limb: keyof FullPose | null,
  ): Op[] => {
    const ops: Op[] = [];
    if (limb && pose[limb] !== 0) {
      ops.push({
        axis: 0,
        angle: -pose[limb] * DEG,
        pivot: [(min[0] + max[0]) / 2, max[1], (min[2] + max[2]) / 2],
      });
    }
    parts.push({ min, max, ops, overlay: false, skin: { uv, dims } });
    if (o.overlay) {
      parts.push({
        min: [min[0] - inflate, min[1] - inflate, min[2] - inflate],
        max: [max[0] + inflate, max[1] + inflate, max[2] + inflate],
        ops,
        overlay: true,
        skin: { uv: overlayUv, dims },
      });
    }
    return ops;
  };

  const headInflate = P.head * 0.045;
  const bodyInflate = P.head * 0.03;
  const hd = P.head / 2;
  const td = P.torso.depth / 2;
  const tw = P.torso.width / 2;
  const ad = P.arm.depth / 2;
  const ld = P.leg.depth / 2;

  add([-hd, torsoTop, -hd], [hd, headTop, hd], [0, 0], [32, 0], [8, 8, 8], headInflate, null);
  add([-tw, legH, -td], [tw, torsoTop, td], [16, 16], [16, 32], [8, 12, 4], bodyInflate, null);

  const rMin: Vec = [-tw - armW, torsoTop - P.arm.height, -ad];
  const rMax: Vec = [-tw, torsoTop, ad];
  const rOps = add(rMin, rMax, [40, 16], [40, 32], [armUvW, 12, 4], bodyInflate, "rightArm");
  armBoxes.right = { min: rMin, max: rMax, ops: rOps };

  const lMin: Vec = [tw, torsoTop - P.arm.height, -ad];
  const lMax: Vec = [tw + armW, torsoTop, ad];
  const lOps = add(lMin, lMax, [32, 48], [48, 48], [armUvW, 12, 4], bodyInflate, "leftArm");
  armBoxes.left = { min: lMin, max: lMax, ops: lOps };

  add([-legW, 0, -ld], [0, legH, ld], [0, 16], [0, 32], [4, 12, 4], bodyInflate, "rightLeg");
  add([0, 0, -ld], [legW, legH, ld], [16, 48], [0, 48], [4, 12, 4], bodyInflate, "leftLeg");

  if (o.item) parts.push(buildItemPart(o.item, armBoxes[o.item.hand]));

  return { parts, center: [0, headTop / 2, 0] };
}
