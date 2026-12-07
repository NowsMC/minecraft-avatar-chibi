import assert from "node:assert/strict";
import test from "node:test";
import { angleName, renderAngles, renderChibi } from "../src/index";
import { fixtureSkin, opaque, same, sprite } from "./fixtures";

test("renders a square RGBA image with content", () => {
  const img = renderChibi(fixtureSkin(), { size: 32 });
  assert.equal(img.width, 32);
  assert.equal(img.height, 32);
  assert.equal(img.data.length, 32 * 32 * 4);
  assert.ok(opaque(img) > 200);
});

test("angles differ and are named", () => {
  const views = renderAngles(fixtureSkin(), { angles: [0, 30, -30, 180] });
  assert.deepEqual(
    views.map((v) => v.name),
    ["front", "right30", "left30", "back"],
  );
  assert.ok(!same(views[0].image, views[1].image));
  assert.ok(!same(views[1].image, views[2].image));
  assert.equal(angleName(-45), "left45");
});

test("held item changes the render in every mode", () => {
  const skin = fixtureSkin();
  const base = renderChibi(skin, { angle: 20 });
  for (const mode of ["billboard", "front", "side"] as const) {
    const withItem = renderChibi(skin, {
      angle: 20,
      item: { image: sprite(), mode, size: 12, armAngle: 40, anchor: [0, 0] },
    });
    assert.ok(!same(base, withItem), mode);
  }
});

test("item hand selects the arm", () => {
  const skin = fixtureSkin();
  const item = { image: sprite(), size: 12, armAngle: 40, anchor: [0, 0] as [number, number] };
  const right = renderChibi(skin, { item: { ...item, hand: "right" } });
  const left = renderChibi(skin, { item: { ...item, hand: "left" } });
  assert.ok(!same(right, left));
});

test("explicit scale is respected", () => {
  const small = renderChibi(fixtureSkin(), { scale: 0.5 });
  const large = renderChibi(fixtureSkin(), { scale: 1.2 });
  assert.ok(opaque(large) > opaque(small));
});

test("outline can be disabled", () => {
  const a = renderChibi(fixtureSkin(), { outline: null });
  const b = renderChibi(fixtureSkin(), { outline: "#ff0000" });
  assert.ok(opaque(b) > opaque(a));
});

test("proportion presets change the silhouette", () => {
  const chibi = renderChibi(fixtureSkin(), { proportions: "chibi", scale: 1 });
  const classic = renderChibi(fixtureSkin(), { proportions: "classic", scale: 1 });
  assert.ok(!same(chibi, classic));
});
