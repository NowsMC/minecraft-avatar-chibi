import { composeSheet } from "../image";
import type { NamedFrames, NamedImage, RawImage, SheetOptions } from "../types";

export function anglesSheet(views: NamedImage[], options: SheetOptions = {}): RawImage {
  return composeSheet(
    views.map((v) => v.image),
    options,
  );
}

export function walkSheet(sets: NamedFrames[], options: SheetOptions = {}): RawImage {
  const columns = options.columns ?? Math.max(1, ...sets.map((s) => s.frames.length));
  return composeSheet(
    sets.flatMap((s) => s.frames),
    { ...options, columns },
  );
}
