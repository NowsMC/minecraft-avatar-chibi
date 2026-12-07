import { rotate, rotateAbout, type Vec } from "../math";
import type { FaceName, Part } from "../model";
import type { Skin } from "../types";
import { pack } from "./pixel";
import { isSpriteEdge, sampleSkin, sampleSprite } from "./sample";
import { SHADE, SPRITE_EDGE_SHADE } from "./shade";

interface Hit {
  t: number;
  part: Part;
  face: FaceName;
  p: Vec;
}

function intersect(part: Part, o: Vec, d: Vec): Hit | null {
  let lo = o;
  let ld = d;
  for (let i = part.ops.length - 1; i >= 0; i--) {
    const op = part.ops[i];
    lo = rotateAbout(lo, op.axis, -op.angle, op.pivot);
    ld = rotate(ld, op.axis, -op.angle);
  }
  let tMin = -Infinity;
  let tMax = Infinity;
  let axis = -1;
  let sign = 0;
  for (let a = 0; a < 3; a++) {
    if (Math.abs(ld[a]) < 1e-9) {
      if (lo[a] < part.min[a] || lo[a] > part.max[a]) return null;
      continue;
    }
    let t1 = (part.min[a] - lo[a]) / ld[a];
    let t2 = (part.max[a] - lo[a]) / ld[a];
    let n = -1;
    if (t1 > t2) {
      [t1, t2] = [t2, t1];
      n = 1;
    }
    if (t1 > tMin) {
      tMin = t1;
      axis = a;
      sign = n;
    }
    if (t2 < tMax) tMax = t2;
  }
  if (tMin > tMax || axis < 0) return null;
  let face: FaceName;
  if (axis === 0) face = sign < 0 ? "right" : "left";
  else if (axis === 1) face = sign > 0 ? "top" : "bottom";
  else face = sign > 0 ? "front" : "back";
  return {
    t: tMin,
    part,
    face,
    p: [lo[0] + ld[0] * tMin, lo[1] + ld[1] * tMin, lo[2] + ld[2] * tMin],
  };
}

function shadeFactor(hit: Hit): number {
  if (!hit.part.sprite) return SHADE[hit.face];
  return isSpriteEdge(hit.part, hit.face) ? SPRITE_EDGE_SHADE : 1;
}

export function castRay(parts: Part[], skin: Skin, o: Vec, d: Vec, shading: boolean): number {
  const hits: Hit[] = [];
  for (const part of parts) {
    const hit = intersect(part, o, d);
    if (hit) hits.push(hit);
  }
  hits.sort((a, b) => a.t - b.t);
  for (const hit of hits) {
    const [r, g, b, a] = hit.part.sprite
      ? sampleSprite(hit.part, hit.face, hit.p)
      : sampleSkin(skin, hit.part, hit.face, hit.p);
    if (a < 128) continue;
    const k = shading ? shadeFactor(hit) : 1;
    return pack(Math.round(r * k), Math.round(g * k), Math.round(b * k));
  }
  return 0;
}
