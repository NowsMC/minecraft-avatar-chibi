import assert from "node:assert/strict";
import test from "node:test";
import { parseArgs } from "../src/cli/index";

test("parses options and inputs", () => {
  const parsed = parseArgs(["a.png", "--size", "48", "--no-walk", "--angles", "0,30", "--item-hand", "left"]);
  assert.equal(parsed.kind, "run");
  if (parsed.kind !== "run") return;
  assert.deepEqual(parsed.config.inputs, ["a.png"]);
  assert.equal(parsed.config.options.size, 48);
  assert.equal(parsed.config.walk, false);
  assert.deepEqual(parsed.config.angles, [0, 30]);
  assert.equal(parsed.config.item.hand, "left");
});

test("help short circuits", () => {
  assert.equal(parseArgs(["--help"]).kind, "help");
});

test("rejects bad values", () => {
  assert.throws(() => parseArgs(["--proportions", "huge"]));
  assert.throws(() => parseArgs(["--bogus"]));
  assert.throws(() => parseArgs(["--size"]));
  assert.throws(() => parseArgs(["--angles", "0,x"]));
});
