export type Vec = [number, number, number];
export type Axis = 0 | 1 | 2;

export const DEG = Math.PI / 180;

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
