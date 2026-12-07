import path from "node:path";
import { isUrl } from "../image";

export function baseName(input: string): string {
  const clean = isUrl(input) ? new URL(input).pathname : input;
  return path.basename(clean, path.extname(clean)) || "skin";
}
