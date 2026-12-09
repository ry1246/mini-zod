import { createSchema, type Schema } from "./schema";
import { ParseError } from "./error";

export function boolean(): Schema<boolean> {
  return createSchema((input: unknown): boolean => {
    if (typeof input !== "boolean") {
      throw new ParseError(`Expected boolean, received ${typeof input}`);
    }
    return input;
  });
}
