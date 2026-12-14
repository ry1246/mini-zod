import { createSchema, type Schema } from "./schema.js";
import { ParseError } from "./error.js";

export function boolean(): Schema<boolean> {
  return createSchema((input: unknown): boolean => {
    if (typeof input !== "boolean") {
      throw ParseError.of(`Expected boolean, received ${typeof input}`);
    }
    return input;
  });
}
