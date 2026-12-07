import type { ImageInput, RawImage } from "./image";

export type SkinModel = "auto" | "classic" | "slim";

export interface Skin {
  readonly image: RawImage;
  readonly scale: number;
  readonly slim: boolean;
}

export type SkinSource = Skin | ImageInput;
