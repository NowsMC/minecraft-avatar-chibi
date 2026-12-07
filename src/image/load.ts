import fs from "node:fs";
import type { ImageInput, RawImage } from "../types";
import { decodePng } from "./png";
import { checkRaw, isRawImage } from "./raw";

const URL_PATTERN = /^https?:\/\//i;

export function isUrl(value: string): boolean {
  return URL_PATTERN.test(value);
}

export function loadImageSync(input: ImageInput): RawImage {
  if (typeof input === "string") {
    if (isUrl(input)) {
      throw new Error("URL inputs need the async loader, use loadImage or loadSkin");
    }
    return decodePng(fs.readFileSync(input));
  }
  if (isRawImage(input)) return checkRaw(input);
  return decodePng(input);
}

export async function loadImage(input: ImageInput): Promise<RawImage> {
  if (typeof input === "string" && isUrl(input)) {
    const res = await fetch(input);
    if (!res.ok) throw new Error(`failed to fetch ${input}: ${res.status}`);
    return decodePng(new Uint8Array(await res.arrayBuffer()));
  }
  return loadImageSync(input);
}
