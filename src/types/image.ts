export interface RawImage {
  width: number;
  height: number;
  data: Uint8Array;
}

export type ImageInput = string | Uint8Array | RawImage;

export type Color = string | readonly [number, number, number];
