import assert from "node:assert/strict";
import test from "node:test";
import { renderPoses, renderWalk, renderWalkAngles, walkPose } from "../src/index";
import { fixtureSkin, same } from "./fixtures";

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

test("custom gait replaces the default walk", () => {
  const skin = fixtureSkin();
  const arms = renderWalk(skin, {
    frames: 2,
    gait: (phase, swing) => ({ rightArm: phase * swing, leftArm: phase * swing }),
  });
  assert.ok(!same(arms[0], renderWalk(skin, { frames: 2 })[0]));
});

test("renderPoses matches walk frames for the same poses", () => {
  const skin = fixtureSkin();
  const walk = renderWalk(skin, { frames: 2, scale: 1 });
  const poses = renderPoses(skin, [walkPose(1), walkPose(-1)], { scale: 1 });
  assert.ok(same(walk[0], poses[0]));
  assert.ok(same(walk[1], poses[1]));
});

test("renderPoses keeps one scale across poses", () => {
  const frames = renderPoses(fixtureSkin(), [{}, { rightArm: 80 }], { size: 24 });
  assert.equal(frames.length, 2);
  for (const f of frames) assert.equal(f.width, 24);
});
