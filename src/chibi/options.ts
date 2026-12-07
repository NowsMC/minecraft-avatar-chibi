import { parseColor } from "../image";
import { resolveItem, resolveProportions, type ResolvedItem } from "../model";
import { fullPose } from "../pose";
import type { FullPose, Proportions, RenderOptions, SkinModel } from "../types";
import { DEFAULT_OUTLINE, DEFAULT_PITCH, DEFAULT_SAMPLES, DEFAULT_SIZE } from "./defaults";

export interface ResolvedOptions {
  yaw: number;
  pitch: number;
  size: number;
  samples: number;
  outline: [number, number, number] | null;
  overlay: boolean;
  model: SkinModel;
  pose: FullPose;
  item: ResolvedItem | null;
  proportions: Proportions;
  shading: boolean;
  scale: number | undefined;
}

function resolveOutline(value: RenderOptions["outline"]): [number, number, number] | null {
  if (value === undefined) return parseColor(DEFAULT_OUTLINE);
  return value ? parseColor(value) : null;
}

export function resolveOptions(options: RenderOptions): ResolvedOptions {
  const size = Math.floor(options.size ?? DEFAULT_SIZE);
  const samples = Math.floor(options.samples ?? DEFAULT_SAMPLES);
  if (!(size >= 4)) throw new Error("size must be at least 4");
  if (!(samples >= 1)) throw new Error("samples must be at least 1");
  return {
    yaw: options.angle ?? 0,
    pitch: options.pitch ?? DEFAULT_PITCH,
    size,
    samples,
    outline: resolveOutline(options.outline),
    overlay: options.overlay ?? true,
    model: options.model ?? "auto",
    pose: fullPose(options.pose),
    item: options.item ? resolveItem(options.item) : null,
    proportions: resolveProportions(options.proportions),
    shading: options.shading ?? true,
    scale: options.scale,
  };
}
