import type { Pose } from "../types";

export function walkPose(phase: number, swing = 30): Pose {
  return {
    rightArm: phase * swing,
    leftArm: -phase * swing,
    rightLeg: -phase * swing,
    leftLeg: phase * swing,
  };
}

export function cyclePhases(frames: number): number[] {
  return Array.from({ length: frames }, (_, i) => Math.cos((2 * Math.PI * i) / frames));
}
