import type { Color } from "../types";

export function parseColor(color: Color): [number, number, number] {
  if (typeof color !== "string") return [color[0], color[1], color[2]];
  const m = /^#?([0-9a-f]{6})$/i.exec(color.trim());
  if (!m) throw new Error(`invalid color ${color}, expected #rrggbb`);
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
