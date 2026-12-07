import type { HeldItem, ItemMode, RenderOptions, SkinModel } from "../types";

export interface CliConfig {
  inputs: string[];
  options: RenderOptions;
  out: string;
  sheetScale: number;
  background: string | null;
  walk: boolean;
  walkAngles: number[];
  frames: number;
  swing: number;
  angles: number[] | undefined;
  sheetOnly: boolean;
  itemPath: string | undefined;
  item: Partial<HeldItem>;
}

export type ParsedArgs = { kind: "help" } | { kind: "run"; config: CliConfig };

export function parseList(value: string): number[] {
  return value.split(",").map((v) => {
    const n = Number(v);
    if (Number.isNaN(n)) throw new Error(`invalid number ${v}`);
    return n;
  });
}

function parseChoice<T extends string>(flag: string, value: string, choices: readonly T[]): T {
  if (!choices.includes(value as T)) throw new Error(`${flag} must be ${choices.join(" or ")}`);
  return value as T;
}

function defaultConfig(): CliConfig {
  return {
    inputs: [],
    options: {},
    out: "out",
    sheetScale: 6,
    background: "#e8e8ee",
    walk: true,
    walkAngles: [0, -45, 45],
    frames: 4,
    swing: 30,
    angles: undefined,
    sheetOnly: false,
    itemPath: undefined,
    item: {},
  };
}

export function parseArgs(argv: string[]): ParsedArgs {
  const c = defaultConfig();
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const next = () => {
      const v = argv[++i];
      if (v === undefined) throw new Error(`missing value for ${a}`);
      return v;
    };
    switch (a) {
      case "-h":
      case "--help":
        return { kind: "help" };
      case "--out":
        c.out = next();
        break;
      case "--size":
        c.options.size = parseInt(next(), 10);
        break;
      case "--angles":
        c.angles = parseList(next());
        break;
      case "--pitch":
        c.options.pitch = Number(next());
        break;
      case "--samples":
        c.options.samples = parseInt(next(), 10);
        break;
      case "--sheet-scale":
        c.sheetScale = parseInt(next(), 10);
        break;
      case "--bg": {
        const v = next();
        c.background = v === "none" ? null : v;
        break;
      }
      case "--outline": {
        const v = next();
        c.options.outline = v === "none" ? null : v;
        break;
      }
      case "--model":
        c.options.model = next() as SkinModel;
        break;
      case "--proportions":
        c.options.proportions = parseChoice(a, next(), ["chibi", "classic"] as const);
        break;
      case "--no-overlay":
        c.options.overlay = false;
        break;
      case "--no-walk":
        c.walk = false;
        break;
      case "--walk-angles":
        c.walkAngles = parseList(next());
        break;
      case "--frames":
        c.frames = parseInt(next(), 10);
        break;
      case "--swing":
        c.swing = Number(next());
        break;
      case "--item":
        c.itemPath = next();
        break;
      case "--item-hand":
        c.item.hand = parseChoice(a, next(), ["right", "left"] as const);
        break;
      case "--item-size":
        c.item.size = Number(next());
        break;
      case "--item-mode":
        c.item.mode = next() as ItemMode;
        break;
      case "--item-rotation":
        c.item.rotation = Number(next());
        break;
      case "--item-arm":
        c.item.armAngle = Number(next());
        break;
      case "--sheet-only":
        c.sheetOnly = true;
        break;
      default:
        if (a.startsWith("-")) throw new Error(`unknown option ${a}`);
        c.inputs.push(a);
    }
  }
  return { kind: "run", config: c };
}
