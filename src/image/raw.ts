import type { RawImage } from "../types";

export function isRawImage(value: unknown): value is RawImage {
  return (
    typeof value === "object" &&
    value !== null &&
    !(value instanceof Uint8Array) &&
    typeof (value as RawImage).width === "number" &&
    typeof (value as RawImage).height === "number" &&
    (value as RawImage).data instanceof Uint8Array
  );
}

export function checkRaw(image: RawImage): RawImage {
  if (image.width <= 0 || image.height <= 0) {
    throw new Error("image must have a positive width and height");
  }
  if (image.data.length !== image.width * image.height * 4) {
    throw new Error("image data must be RGBA with length width * height * 4");
  }
  return image;
}
