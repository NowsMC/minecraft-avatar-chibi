import { buildModel, type Model } from "../model";
import { fullPose, uniformPose } from "../pose";
import { halfExtent } from "../render";
import { toSkin } from "../skin";
import type { FullPose, Pose, RenderOptions, Skin, SkinSource } from "../types";
import { FIT_SWING } from "./defaults";
import { resolveOptions, type ResolvedOptions } from "./options";

export function modelFor(skin: Skin, n: ResolvedOptions, pose: FullPose): Model {
  const slim = n.model === "auto" ? skin.slim : n.model === "slim";
  return buildModel({
    slim,
    overlay: n.overlay,
    pose,
    proportions: n.proportions,
    item: n.item,
  });
}

export function scaleFor(skin: Skin, n: ResolvedOptions, poses: FullPose[]): number {
  const margin = n.outline ? 1 : 0;
  const half = halfExtent(
    poses.map((p) => modelFor(skin, n, p)),
    n.pitch,
  );
  return (n.size - margin * 2 - 0.5) / (half * 2);
}

export function extremePoses(swing: number): FullPose[] {
  return [uniformPose(0), uniformPose(swing), uniformPose(-swing)];
}

export function defaultFit(n: ResolvedOptions): FullPose[] {
  return [n.pose, ...extremePoses(FIT_SWING)];
}

export function pixelsPerUnit(skin: Skin, n: ResolvedOptions): number {
  return n.scale ?? scaleFor(skin, n, defaultFit(n));
}

export function fitScale(source: SkinSource, options: RenderOptions = {}, poses?: Pose[]): number {
  const skin = toSkin(source, options.model);
  const n = resolveOptions(options);
  const list = poses ? poses.map((p) => fullPose(p)) : defaultFit(n);
  return scaleFor(skin, n, list);
}
