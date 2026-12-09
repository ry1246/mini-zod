import { createSchema, type Schema } from "./schema";
import { ParseError } from "./error";

export function string(): Schema<string> {
  return createSchema((input: unknown): string => {
    if (typeof input !== "string") {
      throw new ParseError(`Expected string, received ${typeof input}`);
    }
    return input;
  });
}
