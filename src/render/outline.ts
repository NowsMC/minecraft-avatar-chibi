import { pack } from "./pixel";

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
