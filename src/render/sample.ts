import type { Vec } from "../math";
import type { FaceName, Part } from "../model";
import type { Skin } from "../types";
import type { Rgba } from "./pixel";
import { faceRect } from "./uv";

export function sampleSkin(skin: Skin, part: Part, face: FaceName, p: Vec): Rgba {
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

export function sampleSprite(part: Part, face: FaceName, p: Vec): Rgba {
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

export function isSpriteEdge(part: Part, face: FaceName): boolean {
  if (face === "top" || face === "bottom") return true;
  return part.sprite!.side ? face === "front" || face === "back" : face === "left" || face === "right";
}
