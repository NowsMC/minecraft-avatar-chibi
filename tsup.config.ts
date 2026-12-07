import { defineConfig } from "tsup";

export default defineConfig([
  {
    entry: ["src/index.ts"],
    format: ["esm", "cjs"],
    dts: true,
    clean: true,
    outDir: "dist",
    target: "node22",
  },
  {
    entry: ["src/cli.ts"],
    format: ["esm"],
    clean: false,
    outDir: "dist",
    target: "node22",
  },
]);
