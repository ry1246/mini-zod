import { createSchema, type Schema } from "./schema.js";
import { ParseError } from "./error.js";

export function number(): Schema<number> {
  return createSchema((input: unknown): number => {
    if (typeof input !== "number" || Number.isNaN(input)) {
      throw ParseError.of(`Expected number, received ${typeof input}`);
    }
    return input;
  });
}
