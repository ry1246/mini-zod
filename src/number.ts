import { createSchema, type Schema } from "./schema";

export function number(): Schema<number> {
  return createSchema((input: unknown): number => {
    if (typeof input !== "number" || Number.isNaN(input)) {
      throw new Error(`Expected number, received ${typeof input}`);
    }
    return input;
  });
}
