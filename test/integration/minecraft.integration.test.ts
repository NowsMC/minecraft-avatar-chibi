import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { fetchMinecraftProfileSession } from "@magicyan/minecraft";
import test from "node:test";
import { Chibi, decodePng, savePng } from "../../src/index";

const UUID = "6e49d92d-9cf3-46f9-8218-6be4afb135d6";
const OUTPUT_DIR = fileURLToPath(new URL("../../renders/", import.meta.url));

test(
  "fetches the sample Minecraft skin and exports renders",
  { timeout: 60_000 },
  async () => {
    const profile = await fetchMinecraftProfileSession(UUID);
    if (!profile.success) throw new Error(`Minecraft profile lookup failed: ${profile.error}`);

    const texture = profile.data.properties[0]?.textures.SKIN;
    if (!texture?.url) throw new Error(`Minecraft profile ${UUID} has no skin texture`);

    const model = texture.metadata?.model === "slim" ? "slim" : "auto";
    const chibi = await Chibi.load(texture.url, { model });
    const outputs = [
      ["front", chibi.render({ size: 32 }), 8],
      ["views", chibi.sheet({ size: 32, angles: [-45, 0, 45] }), 8],
      ["walk", chibi.walkSheet({ size: 32, angles: [0, -45, 45], frames: 4 }), 6],
    ] as const;

    for (const [name, image, scale] of outputs) {
      const file = path.join(OUTPUT_DIR, `${UUID}_${name}.png`);
      await savePng(file, image, { scale });
      const saved = decodePng(await readFile(file));
      assert.equal(saved.width, image.width * scale, `${name} output width`);
      assert.equal(saved.height, image.height * scale, `${name} output height`);
    }
  },
);
