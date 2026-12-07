import type { FullPose, Pose } from "../types";

export function fullPose(pose: Pose | undefined): FullPose {
  return {
    rightArm: pose?.rightArm ?? 0,
    leftArm: pose?.leftArm ?? 0,
    rightLeg: pose?.rightLeg ?? 0,
    leftLeg: pose?.leftLeg ?? 0,
  };
}

export function addPose(a: FullPose, b: Pose): FullPose {
  return {
    rightArm: a.rightArm + (b.rightArm ?? 0),
    leftArm: a.leftArm + (b.leftArm ?? 0),
    rightLeg: a.rightLeg + (b.rightLeg ?? 0),
    leftLeg: a.leftLeg + (b.leftLeg ?? 0),
  };
}

export function uniformPose(value: number): FullPose {
  return { rightArm: value, leftArm: value, rightLeg: value, leftLeg: value };
}
