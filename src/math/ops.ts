import { rotateAbout, type Axis, type Vec } from "./vec";

export interface Op {
  axis: Axis;
  angle: number;
  pivot: Vec;
}

export function applyOps(v: Vec, ops: Op[]): Vec {
  let out = v;
  for (const op of ops) out = rotateAbout(out, op.axis, op.angle, op.pivot);
  return out;
}
