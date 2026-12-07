import assert from "node:assert/strict";
import test from "node:test";
import { Chibi, renderChibi } from "../src/index";
import { fixtureSkin, same } from "./fixtures";

test("class api matches functions", () => {
  const raw = fixtureSkin();
  const chibi = Chibi.loadSync(raw, { size: 28 });
  assert.ok(same(chibi.render({ angle: 20 }), renderChibi(raw, { size: 28, angle: 20 })));
  assert.equal(chibi.walk().length, 4);
  assert.equal(chibi.angles().length, 7);
  assert.ok(chibi.png().length > 8);
});

test("class sheets compose every view", () => {
  const chibi = Chibi.loadSync(fixtureSkin(), { size: 16 });
  const sheet = chibi.sheet({ angles: [0, 20] }, { gap: 1 });
  assert.equal(sheet.width, 1 + 2 * (16 + 1));
  const walk = chibi.walkSheet({ angles: [0, 45], frames: 3 }, { gap: 1 });
  assert.equal(walk.width, 1 + 3 * (16 + 1));
  assert.equal(walk.height, 1 + 2 * (16 + 1));
});

test("with and poses keep defaults", () => {
  const chibi = Chibi.loadSync(fixtureSkin(), { size: 20 }).with({ outline: null });
  assert.equal(chibi.poses([{}, { leftLeg: 30 }]).length, 2);
  assert.equal(chibi.poses([{}])[0].width, 20);
});
