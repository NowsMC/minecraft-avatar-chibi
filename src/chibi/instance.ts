import { encodePng, loadImage } from "../image";
import { isSkin, loadSkin, loadSkinSync } from "../skin";
import type {
  AnglesOptions,
  HeldItem,
  ImageInput,
  NamedFrames,
  NamedImage,
  Pose,
  PosesOptions,
  RawImage,
  RenderOptions,
  SheetOptions,
  Skin,
  WalkOptions,
  WalkSetOptions,
} from "../types";
import { fitScale } from "./fit";
import { renderPoses } from "./poses";
import { renderAngles, renderChibi } from "./render";
import { anglesSheet, walkSheet } from "./sheets";
import { renderWalk, renderWalkAngles } from "./walk";

async function settleOptions(options: RenderOptions): Promise<RenderOptions> {
  if (!options.item) return options;
  const image = await loadImage(options.item.image);
  return { ...options, item: { ...options.item, image } };
}

export class Chibi {
  readonly skin: Skin;
  readonly defaults: RenderOptions;

  constructor(skin: Skin, defaults: RenderOptions = {}) {
    this.skin = skin;
    this.defaults = defaults;
  }

  static async load(input: Skin | ImageInput, defaults: RenderOptions = {}): Promise<Chibi> {
    const skin = isSkin(input) ? input : await loadSkin(input, defaults.model);
    return new Chibi(skin, await settleOptions(defaults));
  }

  static loadSync(input: Skin | ImageInput, defaults: RenderOptions = {}): Chibi {
    const skin = isSkin(input) ? input : loadSkinSync(input, defaults.model);
    return new Chibi(skin, defaults);
  }

  with(options: RenderOptions): Chibi {
    return new Chibi(this.skin, { ...this.defaults, ...options });
  }

  holding(item: HeldItem | null): Chibi {
    return this.with({ item });
  }

  fitScale(options: RenderOptions = {}, poses?: Pose[]): number {
    return fitScale(this.skin, { ...this.defaults, ...options }, poses);
  }

  render(options: RenderOptions = {}): RawImage {
    return renderChibi(this.skin, { ...this.defaults, ...options });
  }

  angles(options: AnglesOptions = {}): NamedImage[] {
    return renderAngles(this.skin, { ...this.defaults, ...options });
  }

  poses(poses: Pose[], options: PosesOptions = {}): RawImage[] {
    return renderPoses(this.skin, poses, { ...this.defaults, ...options });
  }

  walk(options: WalkOptions = {}): RawImage[] {
    return renderWalk(this.skin, { ...this.defaults, ...options });
  }

  walkAngles(options: WalkSetOptions = {}): NamedFrames[] {
    return renderWalkAngles(this.skin, { ...this.defaults, ...options });
  }

  sheet(options: AnglesOptions = {}, sheet: SheetOptions = {}): RawImage {
    return anglesSheet(this.angles(options), sheet);
  }

  walkSheet(options: WalkSetOptions = {}, sheet: SheetOptions = {}): RawImage {
    return walkSheet(this.walkAngles(options), sheet);
  }

  png(options: RenderOptions = {}, pixelScale = 1): Buffer {
    return encodePng(this.render(options), { scale: pixelScale });
  }
}
