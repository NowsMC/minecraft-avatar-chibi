export interface RawImage {
  width: number;
  height: number;
  data: Uint8Array;
}

export type ImageInput = string | Uint8Array | RawImage;

export type Color = string | readonly [number, number, number];

export type SkinModel = "auto" | "classic" | "slim";

export interface Skin {
  readonly image: RawImage;
  readonly scale: number;
  readonly slim: boolean;
}

export type SkinSource = Skin | ImageInput;

export interface Pose {
  rightArm?: number;
  leftArm?: number;
  rightLeg?: number;
  leftLeg?: number;
}

export type ProportionPreset = "chibi" | "classic";

export interface Proportions {
  head: number;
  torso: { width: number; height: number; depth: number };
  arm: { width: number; slimWidth: number; height: number; depth: number };
  leg: { height: number; depth: number };
}

export type ProportionsInput =
  | ProportionPreset
  | {
      preset?: ProportionPreset;
      head?: number;
      torso?: Partial<Proportions["torso"]>;
      arm?: Partial<Proportions["arm"]>;
      leg?: Partial<Proportions["leg"]>;
    };

export type ItemMode = "billboard" | "front" | "side";

export interface HeldItem {
  image: ImageInput;
  hand?: "right" | "left";
  size?: number;
  mode?: ItemMode;
  rotation?: number;
  anchor?: readonly [number, number];
  offset?: readonly [number, number, number];
  thickness?: number;
  flip?: boolean;
  armAngle?: number;
}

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

export interface WalkOptions extends RenderOptions {
  frames?: number;
  swing?: number;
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

export interface NamedImage {
  name: string;
  angle: number;
  image: RawImage;
}

export interface NamedFrames {
  name: string;
  angle: number;
  frames: RawImage[];
}
