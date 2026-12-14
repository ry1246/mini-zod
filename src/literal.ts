import { createSchema, type Schema } from "./schema.js";
import { ParseError } from "./error.js";

export function literal<T extends string | number | boolean>(
  value: T,
): Schema<T> {
  return createSchema((input: unknown): T => {
    if (input !== value) {
      throw ParseError.of(
        `Expected ${JSON.stringify(value)}, received ${typeof input}`,
      );
    }
    return value;
  });
}
