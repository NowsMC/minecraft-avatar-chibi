import {
  applyOps,
  prepareParts,
  rotate,
  rotateAbout,
  type FaceName,
  type Model,
  type Part,
  type Vec,
} from "./model";
import type { RawImage, Skin } from "./types";

const DEG = Math.PI / 180;

const SHADE: Record<FaceName, number> = {
  top: 1,
  front: 0.93,
  right: 0.8,
  left: 0.8,
  back: 0.7,
  bottom: 0.5,
};

export interface RasterSpec {
  yaw: number;
  pitch: number;
  size: number;
  samples: number;
  ppu: number;
  shading: boolean;
}

function pack(r: number, g: number, b: number): number {
  return ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
}

function faceRect(
  face: FaceName,
  uv: [number, number],
  dims: Vec,
): [number, number, number, number] {
  const [u, v] = uv;
  const [w, h, d] = dims;
  switch (face) {
    case "top":
      return [u + d, v, w, d];
    case "bottom":
      return [u + d + w, v, w, d];
    case "right":
      return [u, v + d, d, h];
    case "front":
      return [u + d, v + d, w, h];
    case "left":
      return [u + d + w, v + d, d, h];
    case "back":
      return [u + 2 * d + w, v + d, w, h];
  }
}

function sampleSkin(
  skin: Skin,
  part: Part,
  face: FaceName,
  p: Vec,
): [number, number, number, number] {
  const sx = part.max[0] - part.min[0];
  const sy = part.max[1] - part.min[1];
  const sz = part.max[2] - part.min[2];
  let fu: number;
  let fv: number;
  switch (face) {
    case "front":
      fu = (p[0] - part.min[0]) / sx;
      fv = (part.max[1] - p[1]) / sy;
      break;
    case "back":
      fu = (part.max[0] - p[0]) / sx;
      fv = (part.max[1] - p[1]) / sy;
      break;
    case "right":
      fu = (p[2] - part.min[2]) / sz;
      fv = (part.max[1] - p[1]) / sy;
      break;
    case "left":
      fu = (part.max[2] - p[2]) / sz;
      fv = (part.max[1] - p[1]) / sy;
      break;
    case "top":
      fu = (p[0] - part.min[0]) / sx;
      fv = (part.max[2] - p[2]) / sz;
      break;
    case "bottom":
      fu = (p[0] - part.min[0]) / sx;
      fv = (p[2] - part.min[2]) / sz;
      break;
  }
  const { uv, dims } = part.skin!;
  const [rx, ry, rw, rh] = faceRect(face, uv, dims);
  const s = skin.scale;
  const size = skin.image.width;
  const px = rx * s + Math.min(Math.max(Math.floor(fu * rw * s), 0), rw * s - 1);
  const py = ry * s + Math.min(Math.max(Math.floor(fv * rh * s), 0), rh * s - 1);
  const i = (py * size + px) * 4;
  const d = skin.image.data;
  return [d[i], d[i + 1], d[i + 2], d[i + 3]];
}

function sampleSprite(
  part: Part,
  face: FaceName,
  p: Vec,
): [number, number, number, number] {
  const { image, side } = part.sprite!;
  const sy = part.max[1] - part.min[1];
  const v = (part.max[1] - p[1]) / sy;
  let u: number;
  if (side) {
    const ux = (p[2] - part.min[2]) / (part.max[2] - part.min[2]);
    u = face === "left" ? 1 - ux : ux;
  } else {
    const ux = (p[0] - part.min[0]) / (part.max[0] - part.min[0]);
    u = face === "back" ? 1 - ux : ux;
  }
  const tx = Math.min(Math.max(Math.floor(u * image.width), 0), image.width - 1);
  const ty = Math.min(Math.max(Math.floor(v * image.height), 0), image.height - 1);
  const i = (ty * image.width + tx) * 4;
  return [image.data[i], image.data[i + 1], image.data[i + 2], image.data[i + 3]];
}

function isEdge(part: Part, face: FaceName): boolean {
  if (face === "top" || face === "bottom") return true;
  return part.sprite!.side ? face === "front" || face === "back" : face === "left" || face === "right";
}

function castRay(parts: Part[], skin: Skin, o: Vec, d: Vec, shading: boolean): number {
  const hits: { t: number; part: Part; face: FaceName; p: Vec }[] = [];
  for (const part of parts) {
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
    let miss = false;
    for (let a = 0; a < 3; a++) {
      if (Math.abs(ld[a]) < 1e-9) {
        if (lo[a] < part.min[a] || lo[a] > part.max[a]) {
          miss = true;
          break;
        }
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
    if (miss || tMin > tMax || axis < 0) continue;
    let face: FaceName;
    if (axis === 0) face = sign < 0 ? "right" : "left";
    else if (axis === 1) face = sign > 0 ? "top" : "bottom";
    else face = sign > 0 ? "front" : "back";
    hits.push({
      t: tMin,
      part,
      face,
      p: [lo[0] + ld[0] * tMin, lo[1] + ld[1] * tMin, lo[2] + ld[2] * tMin],
    });
  }
  hits.sort((a, b) => a.t - b.t);
  for (const hit of hits) {
    const [r, g, b, a] = hit.part.sprite
      ? sampleSprite(hit.part, hit.face, hit.p)
      : sampleSkin(skin, hit.part, hit.face, hit.p);
    if (a < 128) continue;
    let k = 1;
    if (shading) k = hit.part.sprite ? (isEdge(hit.part, hit.face) ? 0.8 : 1) : SHADE[hit.face];
    return pack(Math.round(r * k), Math.round(g * k), Math.round(b * k));
  }
  return 0;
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
  const total = ss * ss;
  const counts = new Map<number, number>();
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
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
      if (opaque * 2 < total) continue;
      let best = 0;
      let bestCount = 0;
      for (const [c, n] of counts) {
        if (n > bestCount) {
          best = c;
          bestCount = n;
        }
      }
      out[y * size + x] = best;
    }
  }
  return out;
}

export function addOutline(img: Uint32Array, size: number, color: [number, number, number]): void {
  const packed = pack(color[0], color[1], color[2]);
  const src = img.slice();
  const at = (x: number, y: number) =>
    x < 0 || y < 0 || x >= size || y >= size ? 0 : src[y * size + x];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (src[y * size + x] !== 0) continue;
      if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1)) {
        img[y * size + x] = packed;
      }
    }
  }
}

export function toRaw(img: Uint32Array, size: number): RawImage {
  const data = new Uint8Array(size * size * 4);
  for (let i = 0; i < img.length; i++) {
    const c = img[i];
    if (c === 0) continue;
    data[i * 4] = c & 255;
    data[i * 4 + 1] = (c >> 8) & 255;
    data[i * 4 + 2] = (c >> 16) & 255;
    data[i * 4 + 3] = 255;
  }
  return { width: size, height: size, data };
}

export function halfExtent(models: Model[], pitchDeg: number): number {
  const pit = pitchDeg * DEG;
  let half = 0;
  for (const model of models) {
    for (let yd = 0; yd < 360; yd += 15) {
      const yaw = yd * DEG;
      for (const part of prepareParts(model, yd)) {
        for (let i = 0; i < 8; i++) {
          const v = applyOps(
            [
              i & 1 ? part.max[0] : part.min[0],
              i & 2 ? part.max[1] : part.min[1],
              i & 4 ? part.max[2] : part.min[2],
            ],
            part.ops,
          );
          const w = rotate(
            rotate(
              [v[0] - model.center[0], v[1] - model.center[1], v[2] - model.center[2]],
              1,
              yaw,
            ),
            0,
            pit,
          );
          half = Math.max(half, Math.abs(w[0]), Math.abs(w[1]));
        }
      }
    }
  }
  return half;
}
