import { flipHorizontal, loadImageSync } from "./image";
import type {
  HeldItem,
  ItemMode,
  Pose,
  Proportions,
  ProportionsInput,
  RawImage,
} from "./types";

export type Vec = [number, number, number];
export type FaceName = "top" | "bottom" | "right" | "front" | "left" | "back";
export type Axis = 0 | 1 | 2;

export interface Op {
  axis: Axis;
  angle: number;
  pivot: Vec;
}

export interface Part {
  min: Vec;
  max: Vec;
  ops: Op[];
  overlay: boolean;
  skin?: { uv: [number, number]; dims: Vec };
  sprite?: { image: RawImage; side: boolean };
  billboard?: boolean;
}

export interface Model {
  parts: Part[];
  center: Vec;
}

export interface ResolvedItem {
  image: RawImage;
  hand: "right" | "left";
  size: number;
  mode: ItemMode;
  rotation: number;
  anchor: [number, number];
  offset: Vec;
  thickness: number;
  armAngle: number;
}

export type FullPose = Required<Pose>;

const DEG = Math.PI / 180;

const PRESETS: Record<"chibi" | "classic", Proportions> = {
  chibi: {
    head: 10,
    torso: { width: 7, height: 6, depth: 4 },
    arm: { width: 3, slimWidth: 2.6, height: 6, depth: 3 },
    leg: { height: 5, depth: 3.5 },
  },
  classic: {
    head: 8,
    torso: { width: 8, height: 12, depth: 4 },
    arm: { width: 4, slimWidth: 3, height: 12, depth: 4 },
    leg: { height: 12, depth: 4 },
  },
};

export function resolveProportions(input: ProportionsInput | undefined): Proportions {
  if (input === undefined) return PRESETS.chibi;
  if (typeof input === "string") {
    const preset = PRESETS[input];
    if (!preset) throw new Error(`unknown proportions preset ${input}`);
    return preset;
  }
  const base = PRESETS[input.preset ?? "chibi"];
  return {
    head: input.head ?? base.head,
    torso: { ...base.torso, ...input.torso },
    arm: { ...base.arm, ...input.arm },
    leg: { ...base.leg, ...input.leg },
  };
}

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

export function fullPose(pose: Pose | undefined): FullPose {
  return {
    rightArm: pose?.rightArm ?? 0,
    leftArm: pose?.leftArm ?? 0,
    rightLeg: pose?.rightLeg ?? 0,
    leftLeg: pose?.leftLeg ?? 0,
  };
}

export function rotate(v: Vec, axis: Axis, a: number): Vec {
  const c = Math.cos(a);
  const s = Math.sin(a);
  if (axis === 0) return [v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c];
  if (axis === 1) return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c];
  return [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]];
}

export function rotateAbout(v: Vec, axis: Axis, a: number, pivot: Vec): Vec {
  const r = rotate([v[0] - pivot[0], v[1] - pivot[1], v[2] - pivot[2]], axis, a);
  return [r[0] + pivot[0], r[1] + pivot[1], r[2] + pivot[2]];
}

export function applyOps(v: Vec, ops: Op[]): Vec {
  let out = v;
  for (const op of ops) out = rotateAbout(out, op.axis, op.angle, op.pivot);
  return out;
}

export interface BuildOptions {
  slim: boolean;
  overlay: boolean;
  pose: FullPose;
  proportions: Proportions;
  item: ResolvedItem | null;
}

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
  const armBoxes: Record<"right" | "left", { min: Vec; max: Vec; ops: Op[] }> = {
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

function buildItemPart(
  item: ResolvedItem,
  arm: { min: Vec; max: Vec; ops: Op[] },
): Part {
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
