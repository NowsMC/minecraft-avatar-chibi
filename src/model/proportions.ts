import type { ProportionPreset, Proportions, ProportionsInput } from "../types";

export const PROPORTION_PRESETS: Readonly<Record<ProportionPreset, Proportions>> = {
  chibi: {
    head: 10,
    torso: { width: 7, height: 6, depth: 4 },
    arm: { width: 3, slimWidth: 2.6, height: 6, depth: 3 },
    leg: { height: 5, depth: 3.5 },
  },
  classic: {
    head: 8,
    torso: { width: 8, height: 12, depth: 4 },
    arm: { width: 4, slimWidth: 3, height: 12, depth: 4 },
    leg: { height: 12, depth: 4 },
  },
};

export function resolveProportions(input: ProportionsInput | undefined): Proportions {
  if (input === undefined) return PROPORTION_PRESETS.chibi;
  if (typeof input === "string") {
    const preset = PROPORTION_PRESETS[input];
    if (!preset) throw new Error(`unknown proportions preset ${input}`);
    return preset;
  }
  const base = PROPORTION_PRESETS[input.preset ?? "chibi"];
  return {
    head: input.head ?? base.head,
    torso: { ...base.torso, ...input.torso },
    arm: { ...base.arm, ...input.arm },
    leg: { ...base.leg, ...input.leg },
  };
}
