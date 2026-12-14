import { createSchema, type Schema } from "./schema.js";
import { ParseError } from "./error.js";

export function string(): Schema<string> {
  return createSchema((input: unknown): string => {
    if (typeof input !== "string") {
      throw ParseError.of(`Expected string, received ${typeof input}`);
    }
    return input;
  });
}
