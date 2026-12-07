import assert from "node:assert/strict";
import test from "node:test";
import { createSkin, renderChibi } from "../src/index";
import { fixtureSkin, opaque } from "./fixtures";

test("detects slim skins", () => {
  assert.equal(createSkin(fixtureSkin(64, 64, true)).slim, true);
  assert.equal(createSkin(fixtureSkin(64, 64, false)).slim, false);
  assert.equal(createSkin(fixtureSkin(64, 64, false), "slim").slim, true);
});

test("upgrades legacy 64x32 skins", () => {
  const skin = createSkin(fixtureSkin(64, 32));
  assert.equal(skin.image.width, 64);
  assert.equal(skin.image.height, 64);
  const px = (x: number, y: number) => {
    const i = (y * 64 + x) * 4;
    return Array.from(skin.image.data.subarray(i, i + 4));
  };
  for (let i = 0; i < 4; i++) {
    assert.deepEqual(px(20 + i, 52), px(7 - i, 20));
    assert.deepEqual(px(36 + i, 60), px(47 - i, 28));
  }
});

test("rejects unsupported skin sizes", () => {
  assert.throws(() => createSkin(fixtureSkin(50, 50)));
});

test("supports HD skins", () => {
  const img = renderChibi(fixtureSkin(128, 128), { size: 32 });
  assert.ok(opaque(img) > 200);
});
