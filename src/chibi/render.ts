import { toSkin } from "../skin";
import type { AnglesOptions, NamedImage, RawImage, RenderOptions, SkinSource } from "../types";
import { angleName } from "./angle-name";
import { DEFAULT_ANGLES } from "./defaults";
import { draw } from "./draw";
import { pixelsPerUnit } from "./fit";
import { resolveOptions } from "./options";

export function renderChibi(source: SkinSource, options: RenderOptions = {}): RawImage {
  const skin = toSkin(source, options.model);
  const n = resolveOptions(options);
  return draw(skin, n, n.pose, n.yaw, pixelsPerUnit(skin, n));
}

export function renderAngles(source: SkinSource, options: AnglesOptions = {}): NamedImage[] {
  const skin = toSkin(source, options.model);
  const n = resolveOptions(options);
  const angles = options.angles ?? DEFAULT_ANGLES;
  const ppu = pixelsPerUnit(skin, n);
  return angles.map((angle) => ({
    name: angleName(angle),
    angle,
    image: draw(skin, n, n.pose, angle, ppu),
  }));
}
