import type { Schema } from "./schema";

export function string(): Schema<string> {
  return {
    parse(input: unknown): string {
      if (typeof input !== "string") {
        throw new Error(`Expected string, received ${typeof input}`);
      }
      return input;
    },
  };
}
