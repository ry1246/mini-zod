import { createSchema, type Schema } from "./schema";
import { ParseError } from "./error";

export function literal<T extends string | number | boolean>(
  value: T,
): Schema<T> {
  return createSchema((input: unknown): T => {
    if (input !== value) {
      throw new ParseError(
        `Expected ${JSON.stringify(value)}, received ${typeof input}`,
      );
    }
    return value;
  });
}
