import { DEG, rotate, type Vec } from "../math";
import { prepareParts, type Model } from "../model";
import type { Skin } from "../types";
import { castRay } from "./raycast";

export interface RasterSpec {
  yaw: number;
  pitch: number;
  size: number;
  samples: number;
  ppu: number;
  shading: boolean;
}

function dominantColor(
  hi: Uint32Array,
  big: number,
  ss: number,
  x: number,
  y: number,
  counts: Map<number, number>,
): number {
  counts.clear();
  let opaque = 0;
  for (let sy = 0; sy < ss; sy++) {
    for (let sx = 0; sx < ss; sx++) {
      const c = hi[(y * ss + sy) * big + x * ss + sx];
      if (c === 0) continue;
      opaque++;
      counts.set(c, (counts.get(c) ?? 0) + 1);
    }
  }
  if (opaque * 2 < ss * ss) return 0;
  let best = 0;
  let bestCount = 0;
  for (const [c, n] of counts) {
    if (n > bestCount) {
      best = c;
      bestCount = n;
    }
  }
  return best;
}

export function rasterize(model: Model, skin: Skin, spec: RasterSpec): Uint32Array {
  const { size, samples: ss, ppu, shading } = spec;
  const parts = prepareParts(model, spec.yaw);
  const yaw = spec.yaw * DEG;
  const pit = spec.pitch * DEG;
  const toModel = (v: Vec): Vec => rotate(rotate(v, 0, -pit), 1, -yaw);
  const dir = toModel([0, 0, -1]);
  const big = size * ss;
  const hi = new Uint32Array(big * big);
  for (let y = 0; y < big; y++) {
    for (let x = 0; x < big; x++) {
      const wx = (x + 0.5 - big / 2) / (ppu * ss);
      const wy = (big / 2 - (y + 0.5)) / (ppu * ss);
      const q = toModel([wx, wy, 80]);
      const o: Vec = [q[0] + model.center[0], q[1] + model.center[1], q[2] + model.center[2]];
      hi[y * big + x] = castRay(parts, skin, o, dir, shading);
    }
  }
  const out = new Uint32Array(size * size);
  const counts = new Map<number, number>();
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      out[y * size + x] = dominantColor(hi, big, ss, x, y, counts);
    }
  }
  return out;
}
