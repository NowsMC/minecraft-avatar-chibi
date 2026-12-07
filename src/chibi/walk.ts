import { addPose, cyclePhases, walkPose } from "../pose";
import { toSkin } from "../skin";
import type {
  FullPose,
  NamedFrames,
  RawImage,
  Skin,
  SkinSource,
  WalkOptions,
  WalkSetOptions,
} from "../types";
import { angleName } from "./angle-name";
import { DEFAULT_FRAMES, DEFAULT_SWING, DEFAULT_WALK_ANGLES } from "./defaults";
import { draw } from "./draw";
import { scaleFor } from "./fit";
import { resolveOptions, type ResolvedOptions } from "./options";

function walkSetup(skin: Skin, n: ResolvedOptions, options: WalkOptions): { poses: FullPose[]; ppu: number } {
  const frames = Math.floor(options.frames ?? DEFAULT_FRAMES);
  const swing = options.swing ?? DEFAULT_SWING;
  const gait = options.gait ?? walkPose;
  if (!(frames >= 1)) throw new Error("frames must be at least 1");
  const poses = cyclePhases(frames).map((p) => addPose(n.pose, gait(p, swing)));
  const fit = [n.pose, ...[1, -1].map((k) => addPose(n.pose, gait(k, swing))), ...poses];
  const ppu = n.scale ?? scaleFor(skin, n, fit);
  return { poses, ppu };
}

export function renderWalk(source: SkinSource, options: WalkOptions = {}): RawImage[] {
  const skin = toSkin(source, options.model);
  const n = resolveOptions(options);
  const { poses, ppu } = walkSetup(skin, n, options);
  return poses.map((pose) => draw(skin, n, pose, n.yaw, ppu));
}

export function renderWalkAngles(source: SkinSource, options: WalkSetOptions = {}): NamedFrames[] {
  const skin = toSkin(source, options.model);
  const n = resolveOptions(options);
  const angles = options.angles ?? DEFAULT_WALK_ANGLES;
  const { poses, ppu } = walkSetup(skin, n, options);
  return angles.map((angle) => ({
    name: angleName(angle),
    angle,
    frames: poses.map((pose) => draw(skin, n, pose, angle, ppu)),
  }));
}
