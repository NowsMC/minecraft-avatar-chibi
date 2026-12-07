import type { ImageInput } from "./image";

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
