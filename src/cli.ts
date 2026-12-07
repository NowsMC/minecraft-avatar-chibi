import fs from "node:fs";
import path from "node:path";
import {
  angleName,
  composeSheet,
  loadImage,
  loadSkin,
  renderAngles,
  renderWalkAngles,
  savePng,
  type HeldItem,
  type ItemMode,
  type RenderOptions,
  type SkinModel,
} from "./index";

const HELP = `usage: chibi <skin.png|url...> [options]

  --out <dir>             output directory (default out)
  --size <n>              pixels per view (default 32)
  --angles <list>         default -45,-30,-20,0,20,30,45
  --pitch <deg>           camera tilt (default 12)
  --samples <n>           supersampling per pixel side (default 4)
  --sheet-scale <n>       sheet upscale (default 6)
  --bg <#rrggbb|none>     sheet background (default #e8e8ee)
  --outline <#rrggbb|none>
  --model <auto|classic|slim>
  --proportions <chibi|classic>
  --no-overlay
  --no-walk
  --walk-angles <list>    default 0,-45,45
  --frames <n>            walk frames (default 4)
  --swing <deg>           limb swing (default 30)
  --item <image>          held item image
  --item-hand <right|left>
  --item-size <units>     longest side (default 9)
  --item-mode <billboard|front|side>
  --item-rotation <deg>
  --item-arm <deg>        raise the holding arm forward
  --sheet-only            skip individual files
  -h, --help
`;

function list(value: string): number[] {
  return value.split(",").map((v) => {
    const n = Number(v);
    if (Number.isNaN(n)) throw new Error(`invalid number ${v}`);
    return n;
  });
}

function baseName(input: string): string {
  const clean = /^https?:\/\//i.test(input) ? new URL(input).pathname : input;
  return path.basename(clean, path.extname(clean)) || "skin";
}

async function main() {
  const argv = process.argv.slice(2);
  const inputs: string[] = [];
  const options: RenderOptions = {};
  let out = "out";
  let sheetScale = 6;
  let background: string | null = "#e8e8ee";
  let walk = true;
  let walkAngles = [0, -45, 45];
  let frames = 4;
  let swing = 30;
  let angles: number[] | undefined;
  let sheetOnly = false;
  let itemPath: string | undefined;
  const item: Partial<HeldItem> = {};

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
        console.log(HELP);
        return;
      case "--out":
        out = next();
        break;
      case "--size":
        options.size = parseInt(next(), 10);
        break;
      case "--angles":
        angles = list(next());
        break;
      case "--pitch":
        options.pitch = Number(next());
        break;
      case "--samples":
        options.samples = parseInt(next(), 10);
        break;
      case "--sheet-scale":
        sheetScale = parseInt(next(), 10);
        break;
      case "--bg": {
        const v = next();
        background = v === "none" ? null : v;
        break;
      }
      case "--outline": {
        const v = next();
        options.outline = v === "none" ? null : v;
        break;
      }
      case "--model":
        options.model = next() as SkinModel;
        break;
      case "--proportions": {
        const v = next();
        if (v !== "chibi" && v !== "classic") throw new Error("--proportions must be chibi or classic");
        options.proportions = v;
        break;
      }
      case "--no-overlay":
        options.overlay = false;
        break;
      case "--no-walk":
        walk = false;
        break;
      case "--walk-angles":
        walkAngles = list(next());
        break;
      case "--frames":
        frames = parseInt(next(), 10);
        break;
      case "--swing":
        swing = Number(next());
        break;
      case "--item":
        itemPath = next();
        break;
      case "--item-hand": {
        const v = next();
        if (v !== "right" && v !== "left") throw new Error("--item-hand must be right or left");
        item.hand = v;
        break;
      }
      case "--item-size":
        item.size = Number(next());
        break;
      case "--item-mode":
        item.mode = next() as ItemMode;
        break;
      case "--item-rotation":
        item.rotation = Number(next());
        break;
      case "--item-arm":
        item.armAngle = Number(next());
        break;
      case "--sheet-only":
        sheetOnly = true;
        break;
      default:
        if (a.startsWith("-")) throw new Error(`unknown option ${a}`);
        inputs.push(a);
    }
  }

  if (inputs.length === 0) {
    console.error(HELP);
    process.exitCode = 1;
    return;
  }
  if (itemPath) options.item = { ...item, image: await loadImage(itemPath) };

  for (const input of inputs) {
    const name = baseName(input);
    const skin = await loadSkin(input, options.model);
    const dir = path.join(out, name);
    fs.mkdirSync(dir, { recursive: true });

    const views = renderAngles(skin, { ...options, angles });
    await savePng(
      path.join(out, `${name}_sheet.png`),
      composeSheet(
        views.map((v) => v.image),
        { scale: sheetScale, background },
      ),
    );
    if (!sheetOnly) {
      for (const v of views) await savePng(path.join(dir, `${v.name}.png`), v.image);
    }

    if (walk) {
      const sets = renderWalkAngles(skin, { ...options, angles: walkAngles, frames, swing });
      await savePng(
        path.join(out, `${name}_walk.png`),
        composeSheet(
          sets.flatMap((s) => s.frames),
          { columns: frames, scale: sheetScale, background },
        ),
      );
      if (!sheetOnly) {
        for (const set of sets) {
          for (let f = 0; f < set.frames.length; f++) {
            await savePng(path.join(dir, "walk", `${angleName(set.angle)}_${f + 1}.png`), set.frames[f]);
          }
        }
      }
    }
    console.log(`${name}: ${skin.slim ? "slim" : "classic"} -> ${dir}`);
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exitCode = 1;
});
