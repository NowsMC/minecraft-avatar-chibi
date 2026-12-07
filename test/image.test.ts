import assert from "node:assert/strict";
import test from "node:test";
import { composeSheet, decodePng, encodePng, parseColor, renderChibi } from "../src/index";
import { fixtureSkin, same } from "./fixtures";

test("png round trip and sheet", () => {
  const img = renderChibi(fixtureSkin(), { size: 16 });
  const back = decodePng(encodePng(img));
  assert.ok(same(img, back));
  const sheet = composeSheet([img, img, img], { columns: 2, gap: 2, scale: 3, background: "#ffffff" });
  assert.equal(sheet.width, (2 + 2 * (16 + 2)) * 3);
  assert.equal(sheet.height, (2 + 2 * (16 + 2)) * 3);
});

test("parseColor accepts hex and tuples and rejects junk", () => {
  assert.deepEqual(parseColor("#ff8000"), [255, 128, 0]);
  assert.deepEqual(parseColor([1, 2, 3]), [1, 2, 3]);
  assert.throws(() => parseColor("red"));
});
