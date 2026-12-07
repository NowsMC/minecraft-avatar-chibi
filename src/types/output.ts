import type { RawImage } from "./image";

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
