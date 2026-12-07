import type { Color } from "./image";
import type { HeldItem } from "./item";
import type { Gait, Pose } from "./pose";
import type { ProportionsInput } from "./proportions";
import type { SkinModel } from "./skin";

export interface RenderOptions {
  angle?: number;
  pitch?: number;
  size?: number;
  samples?: number;
  outline?: Color | null | false;
  overlay?: boolean;
  model?: SkinModel;
  pose?: Pose;
  item?: HeldItem | null;
  proportions?: ProportionsInput;
  shading?: boolean;
  scale?: number;
}

export interface AnglesOptions extends RenderOptions {
  angles?: number[];
}

export interface PosesOptions extends RenderOptions {
  fit?: Pose[];
}

export interface WalkOptions extends RenderOptions {
  frames?: number;
  swing?: number;
  gait?: Gait;
}

export interface WalkSetOptions extends WalkOptions {
  angles?: number[];
}

export interface SheetOptions {
  columns?: number;
  gap?: number;
  scale?: number;
  background?: Color | null;
}
