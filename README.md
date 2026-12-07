# @nows/minecraft-avatar-chibi

Render Minecraft skins as chibi pixel art.

```bash
npm i @nows/minecraft-avatar-chibi
```

```ts
import { Chibi, composeSheet, savePng } from "@nows/minecraft-avatar-chibi";

const chibi = await Chibi.load("skin.png", { size: 32 });

await savePng("front.png", chibi.render());
await savePng("turns.png", composeSheet(
  chibi.angles({ angles: [-45, 0, 45] }).map((view) => view.image),
));
await savePng("walk.png", composeSheet(chibi.walk({ frames: 4 })));
```

Add a held item:

```ts
const armed = chibi.holding({
  image: "sword.png",
  size: 11,
  anchor: [0.1, 0.1],
  armAngle: 30,
});

armed.render({ angle: 30 });
```

The function API provides `renderChibi`, `renderAngles`, `renderWalk`, `renderWalkAngles`, and `fitScale`. PNG and raw RGBA helpers include `loadImage`, `decodePng`, `encodePng`, `savePng`, `composeSheet`, `scaleNearest`, and `flipHorizontal`.

CLI:

```bash
npx @nows/minecraft-avatar-chibi skin.png --out out --item sword.png
chibi --help
```

Apache-2.0
