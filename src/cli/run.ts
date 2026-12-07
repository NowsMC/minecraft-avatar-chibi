import fs from "node:fs";
import path from "node:path";
import { anglesSheet, angleName, renderAngles, renderWalkAngles, walkSheet } from "../chibi";
import { loadImage, savePng } from "../image";
import { loadSkin } from "../skin";
import type { RenderOptions, Skin } from "../types";
import { parseArgs, type CliConfig } from "./args";
import { HELP } from "./help";
import { baseName } from "./naming";

async function renderOne(input: string, c: CliConfig, options: RenderOptions): Promise<void> {
  const name = baseName(input);
  const skin: Skin = await loadSkin(input, options.model);
  const dir = path.join(c.out, name);
  fs.mkdirSync(dir, { recursive: true });
  const sheet = { scale: c.sheetScale, background: c.background };

  const views = renderAngles(skin, { ...options, angles: c.angles });
  await savePng(path.join(c.out, `${name}_sheet.png`), anglesSheet(views, sheet));
  if (!c.sheetOnly) {
    for (const v of views) await savePng(path.join(dir, `${v.name}.png`), v.image);
  }

  if (c.walk) {
    const sets = renderWalkAngles(skin, {
      ...options,
      angles: c.walkAngles,
      frames: c.frames,
      swing: c.swing,
    });
    await savePng(path.join(c.out, `${name}_walk.png`), walkSheet(sets, { ...sheet, columns: c.frames }));
    if (!c.sheetOnly) {
      for (const set of sets) {
        for (let f = 0; f < set.frames.length; f++) {
          await savePng(path.join(dir, "walk", `${angleName(set.angle)}_${f + 1}.png`), set.frames[f]);
        }
      }
    }
  }
  console.log(`${name}: ${skin.slim ? "slim" : "classic"} -> ${dir}`);
}

export async function runCli(argv: string[]): Promise<void> {
  const parsed = parseArgs(argv);
  if (parsed.kind === "help") {
    console.log(HELP);
    return;
  }
  const c = parsed.config;
  if (c.inputs.length === 0) {
    console.error(HELP);
    process.exitCode = 1;
    return;
  }
  const options: RenderOptions = { ...c.options };
  if (c.itemPath) options.item = { ...c.item, image: await loadImage(c.itemPath) };
  for (const input of c.inputs) await renderOne(input, c, options);
}
