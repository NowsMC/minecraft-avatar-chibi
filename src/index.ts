import { composeSheet, encodePng, loadImage, parseColor } from "./image";
import {
  buildModel,
  fullPose,
  resolveItem,
  resolveProportions,
  type FullPose,
  type Model,
  type ResolvedItem,
} from "./model";
import { addOutline, halfExtent, rasterize, toRaw } from "./render";
import { createSkin, isSkin, loadSkin, loadSkinSync, toSkin } from "./skin";
import type {
  AnglesOptions,
  HeldItem,
  ImageInput,
  NamedFrames,
  NamedImage,
  Pose,
  Proportions,
  RawImage,
  RenderOptions,
  Skin,
  SkinModel,
  SkinSource,
  WalkOptions,
  WalkSetOptions,
} from "./types";

export type * from "./types";
export {
  composeSheet,
  createSkin,
  loadSkin,
  loadSkinSync,
};
export {
  decodePng,
  encodePng,
  flipHorizontal,
  loadImage,
  loadImageSync,
  savePng,
  scaleNearest,
} from "./image";

const DEFAULT_ANGLES = [-45, -30, -20, 0, 20, 30, 45];
const DEFAULT_OUTLINE = "#16161e";
const FIT_SWING = 35;

interface Norm {
  yaw: number;
  pitch: number;
  size: number;
  samples: number;
  outline: [number, number, number] | null;
  overlay: boolean;
  model: SkinModel;
  pose: FullPose;
  item: ResolvedItem | null;
  proportions: Proportions;
  shading: boolean;
  scale: number | undefined;
}

function normalize(options: RenderOptions): Norm {
  const size = Math.floor(options.size ?? 32);
  const samples = Math.floor(options.samples ?? 4);
  if (!(size >= 4)) throw new Error("size must be at least 4");
  if (!(samples >= 1)) throw new Error("samples must be at least 1");
  const outline =
    options.outline === undefined
      ? parseColor(DEFAULT_OUTLINE)
      : options.outline
        ? parseColor(options.outline)
        : null;
  return {
    yaw: options.angle ?? 0,
    pitch: options.pitch ?? 12,
    size,
    samples,
    outline,
    overlay: options.overlay ?? true,
    model: options.model ?? "auto",
    pose: fullPose(options.pose),
    item: options.item ? resolveItem(options.item) : null,
    proportions: resolveProportions(options.proportions),
    shading: options.shading ?? true,
    scale: options.scale,
  };
}

function modelFor(skin: Skin, n: Norm, pose: FullPose): Model {
  const slim = n.model === "auto" ? skin.slim : n.model === "slim";
  return buildModel({
    slim,
    overlay: n.overlay,
    pose,
    proportions: n.proportions,
    item: n.item,
  });
}

function scaleFor(skin: Skin, n: Norm, poses: FullPose[]): number {
  const margin = n.outline ? 1 : 0;
  const half = halfExtent(
    poses.map((p) => modelFor(skin, n, p)),
    n.pitch,
  );
  return (n.size - margin * 2 - 0.5) / (half * 2);
}

function extremePoses(s: number): FullPose[] {
  const mk = (v: number): FullPose => ({ rightArm: v, leftArm: v, rightLeg: v, leftLeg: v });
  return [mk(0), mk(s), mk(-s)];
}

function addPose(a: FullPose, b: Pose): FullPose {
  return {
    rightArm: a.rightArm + (b.rightArm ?? 0),
    leftArm: a.leftArm + (b.leftArm ?? 0),
    rightLeg: a.rightLeg + (b.rightLeg ?? 0),
    leftLeg: a.leftLeg + (b.leftLeg ?? 0),
  };
}

function draw(skin: Skin, n: Norm, pose: FullPose, yaw: number, ppu: number): RawImage {
  const model = modelFor(skin, n, pose);
  const img = rasterize(model, skin, {
    yaw,
    pitch: n.pitch,
    size: n.size,
    samples: n.samples,
    ppu,
    shading: n.shading,
  });
  if (n.outline) addOutline(img, n.size, n.outline);
  return toRaw(img, n.size);
}

export function angleName(angle: number): string {
  if (angle === 0) return "front";
  if (Math.abs(angle) === 180) return "back";
  return angle > 0 ? `right${angle}` : `left${-angle}`;
}

export function walkPose(phase: number, swing = 30): Pose {
  return {
    rightArm: phase * swing,
    leftArm: -phase * swing,
    rightLeg: -phase * swing,
    leftLeg: phase * swing,
  };
}

export function fitScale(source: SkinSource, options: RenderOptions = {}, poses?: Pose[]): number {
  const skin = toSkin(source, options.model);
  const n = normalize(options);
  const list = poses ? poses.map((p) => fullPose(p)) : [n.pose, ...extremePoses(FIT_SWING)];
  return scaleFor(skin, n, list);
}

export function renderChibi(source: SkinSource, options: RenderOptions = {}): RawImage {
  const skin = toSkin(source, options.model);
  const n = normalize(options);
  const ppu = n.scale ?? scaleFor(skin, n, [n.pose, ...extremePoses(FIT_SWING)]);
  return draw(skin, n, n.pose, n.yaw, ppu);
}

export function renderAngles(source: SkinSource, options: AnglesOptions = {}): NamedImage[] {
  const skin = toSkin(source, options.model);
  const n = normalize(options);
  const angles = options.angles ?? DEFAULT_ANGLES;
  const ppu = n.scale ?? scaleFor(skin, n, [n.pose, ...extremePoses(FIT_SWING)]);
  return angles.map((angle) => ({
    name: angleName(angle),
    angle,
    image: draw(skin, n, n.pose, angle, ppu),
  }));
}

function walkSetup(skin: Skin, n: Norm, options: WalkOptions) {
  const frames = Math.floor(options.frames ?? 4);
  const swing = options.swing ?? 30;
  if (!(frames >= 1)) throw new Error("frames must be at least 1");
  const phases = Array.from({ length: frames }, (_, i) => Math.cos((2 * Math.PI * i) / frames));
  const poses = phases.map((p) => addPose(n.pose, walkPose(p, swing)));
  const fit = [n.pose, ...[1, -1].map((k) => addPose(n.pose, walkPose(k, swing))), ...poses];
  const ppu = n.scale ?? scaleFor(skin, n, fit);
  return { poses, ppu };
}

export function renderWalk(source: SkinSource, options: WalkOptions = {}): RawImage[] {
  const skin = toSkin(source, options.model);
  const n = normalize(options);
  const { poses, ppu } = walkSetup(skin, n, options);
  return poses.map((pose) => draw(skin, n, pose, n.yaw, ppu));
}

export function renderWalkAngles(source: SkinSource, options: WalkSetOptions = {}): NamedFrames[] {
  const skin = toSkin(source, options.model);
  const n = normalize(options);
  const angles = options.angles ?? [0, -45, 45];
  const { poses, ppu } = walkSetup(skin, n, options);
  return angles.map((angle) => ({
    name: angleName(angle),
    angle,
    frames: poses.map((pose) => draw(skin, n, pose, angle, ppu)),
  }));
}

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

  render(options: RenderOptions = {}): RawImage {
    return renderChibi(this.skin, { ...this.defaults, ...options });
  }

  angles(options: AnglesOptions = {}): NamedImage[] {
    return renderAngles(this.skin, { ...this.defaults, ...options });
  }

  walk(options: WalkOptions = {}): RawImage[] {
    return renderWalk(this.skin, { ...this.defaults, ...options });
  }

  walkAngles(options: WalkSetOptions = {}): NamedFrames[] {
    return renderWalkAngles(this.skin, { ...this.defaults, ...options });
  }

  png(options: RenderOptions = {}, pixelScale = 1): Buffer {
    return encodePng(this.render(options), { scale: pixelScale });
  }
}
