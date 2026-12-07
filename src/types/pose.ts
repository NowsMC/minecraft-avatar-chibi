export interface Pose {
  rightArm?: number;
  leftArm?: number;
  rightLeg?: number;
  leftLeg?: number;
}

export type FullPose = Required<Pose>;

export type Gait = (phase: number, swing: number) => Pose;
