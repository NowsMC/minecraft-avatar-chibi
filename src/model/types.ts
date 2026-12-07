import type { Op, Vec } from "../math";
import type { FullPose, ItemMode, Proportions, RawImage } from "../types";

export type FaceName = "top" | "bottom" | "right" | "front" | "left" | "back";

export interface Part {
  min: Vec;
  max: Vec;
  ops: Op[];
  overlay: boolean;
  skin?: { uv: [number, number]; dims: Vec };
  sprite?: { image: RawImage; side: boolean };
  billboard?: boolean;
}

export interface Model {
  parts: Part[];
  center: Vec;
}

export interface ResolvedItem {
  image: RawImage;
  hand: "right" | "left";
  size: number;
  mode: ItemMode;
  rotation: number;
  anchor: [number, number];
  offset: Vec;
  thickness: number;
  armAngle: number;
}

export interface ArmBox {
  min: Vec;
  max: Vec;
  ops: Op[];
}

export interface BuildOptions {
  slim: boolean;
  overlay: boolean;
  pose: FullPose;
  proportions: Proportions;
  item: ResolvedItem | null;
}
