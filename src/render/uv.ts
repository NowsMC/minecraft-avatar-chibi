import type { Vec } from "../math";
import type { FaceName } from "../model";

export function faceRect(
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
