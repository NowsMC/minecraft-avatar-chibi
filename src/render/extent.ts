import { DEG, applyOps, rotate } from "../math";
import { prepareParts, type Model } from "../model";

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
