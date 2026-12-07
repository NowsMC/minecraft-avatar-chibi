import { addPose, fullPose } from "../pose";
import { toSkin } from "../skin";
import type { Pose, PosesOptions, RawImage, SkinSource } from "../types";
import { draw } from "./draw";
import { scaleFor } from "./fit";
import { resolveOptions } from "./options";

export function renderPoses(source: SkinSource, poses: Pose[], options: PosesOptions = {}): RawImage[] {
  const skin = toSkin(source, options.model);
  const n = resolveOptions(options);
  const applied = poses.map((p) => addPose(n.pose, p));
  const extra = (options.fit ?? []).map((p) => addPose(n.pose, p));
  const ppu = n.scale ?? scaleFor(skin, n, [n.pose, ...applied, ...extra]);
  return applied.map((pose) => draw(skin, n, pose, n.yaw, ppu));
}
