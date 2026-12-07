export type ProportionPreset = "chibi" | "classic";

export interface Proportions {
  head: number;
  torso: { width: number; height: number; depth: number };
  arm: { width: number; slimWidth: number; height: number; depth: number };
  leg: { height: number; depth: number };
}

export type ProportionsInput =
  | ProportionPreset
  | {
      preset?: ProportionPreset;
      head?: number;
      torso?: Partial<Proportions["torso"]>;
      arm?: Partial<Proportions["arm"]>;
      leg?: Partial<Proportions["leg"]>;
    };
