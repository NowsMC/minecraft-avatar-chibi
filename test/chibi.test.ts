import assert from "node:assert/strict";
import test from "node:test";
import {
  Chibi,
  angleName,
  composeSheet,
  createSkin,
  decodePng,
  encodePng,
  renderAngles,
  renderChibi,
  renderWalk,
  renderWalkAngles,
  type RawImage,
} from "../src/index";

function fixtureSkin(width = 64, height = 64, slim = false): RawImage {
  const data = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      data[i] = (x * 37 + 40) & 255;
      data[i + 1] = (y * 53 + 90) & 255;
      data[i + 2] = ((x + y) * 29 + 20) & 255;
      data[i + 3] = 255;
    }
  }
  if (slim) {
    for (let y = 20; y < 32; y++) data[(y * width + 47) * 4 + 3] = 0;
    for (let y = 52; y < 64; y++) data[(y * width + 39) * 4 + 3] = 0;
  }
  return { width, height, data };
}

function sprite(): RawImage {
  const data = new Uint8Array(8 * 8 * 4);
  for (let i = 0; i < 8; i++) {
    const p = (i * 8 + i) * 4;
    data[p] = 255;
    data[p + 1] = 40;
    data[p + 2] = 40;
    data[p + 3] = 255;
  }
  return { width: 8, height: 8, data };
}

function opaque(image: RawImage): number {
  let n = 0;
  for (let i = 3; i < image.data.length; i += 4) if (image.data[i] > 0) n++;
  return n;
}

function same(a: RawImage, b: RawImage): boolean {
  return Buffer.from(a.data).equals(Buffer.from(b.data));
}

test("renders a square RGBA image with content", () => {
  const img = renderChibi(fixtureSkin(), { size: 32 });
  assert.equal(img.width, 32);
  assert.equal(img.height, 32);
  assert.equal(img.data.length, 32 * 32 * 4);
  assert.ok(opaque(img) > 200);
});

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

test("walk cycle alternates and repeats", () => {
  const frames = renderWalk(fixtureSkin(), { frames: 4 });
  assert.equal(frames.length, 4);
  assert.ok(same(frames[1], frames[3]));
  assert.ok(!same(frames[0], frames[2]));
  assert.ok(!same(frames[0], frames[1]));
});

test("walk sets keep one size", () => {
  const sets = renderWalkAngles(fixtureSkin(), { angles: [0, 45], size: 24 });
  assert.equal(sets.length, 2);
  for (const set of sets) {
    assert.equal(set.frames.length, 4);
    for (const f of set.frames) assert.equal(f.width, 24);
  }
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

test("class api matches functions", () => {
  const raw = fixtureSkin();
  const chibi = Chibi.loadSync(raw, { size: 28 });
  assert.ok(same(chibi.render({ angle: 20 }), renderChibi(raw, { size: 28, angle: 20 })));
  assert.equal(chibi.walk().length, 4);
  assert.equal(chibi.angles().length, 7);
  assert.ok(chibi.png().length > 8);
});

test("png round trip and sheet", () => {
  const img = renderChibi(fixtureSkin(), { size: 16 });
  const back = decodePng(encodePng(img));
  assert.ok(same(img, back));
  const sheet = composeSheet([img, img, img], { columns: 2, gap: 2, scale: 3, background: "#ffffff" });
  assert.equal(sheet.width, (2 + 2 * (16 + 2)) * 3);
  assert.equal(sheet.height, (2 + 2 * (16 + 2)) * 3);
});
