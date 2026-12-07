# @nowsmc/minecraft-avatar-chibi

![Node.js 22+](https://img.shields.io/badge/Node.js-22%2B-339933?logo=node.js&logoColor=white)

Render Minecraft skins as chibi pixel art.

![Minecraft chibi views](renders/6e49d92d-9cf3-46f9-8218-6be4afb135d6_views.png)

```sh
npm i @nowsmc/minecraft-avatar-chibi
```

```ts
import { Chibi, savePng } from "@nowsmc/minecraft-avatar-chibi";

const chibi = await Chibi.load("skin.png");
await savePng("chibi.png", chibi.render());
await savePng("views.png", chibi.sheet({ angles: [-45, 0, 45] }));
```

Supports 64x64, legacy 64x32, and HD skins; slim arms are detected automatically. Inputs: PNG paths, bytes, or raw RGBA. `Chibi.load` also accepts HTTP(S) URLs. Supports custom poses, gaits, and held items.

```sh
npx --package @nowsmc/minecraft-avatar-chibi chibi skin.png --out out --item sword.png
npx --package @nowsmc/minecraft-avatar-chibi chibi --help
```

The CLI writes view and walk sheets. Use `--sheet-only` to skip individual PNGs or `--no-walk` to skip walk output.

[Repository](https://github.com/NowsMC/minecraft-avatar-chibi) · Apache-2.0
