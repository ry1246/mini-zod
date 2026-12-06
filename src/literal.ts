import { createSchema, type Schema } from "./schema";

export function literal<T extends string | number | boolean>(
  value: T,
): Schema<T> {
  return createSchema((input: unknown): T => {
    if (input !== value) {
      throw new Error(
        `Expected ${JSON.stringify(value)}, received ${typeof input}`,
      );
    }
    return value;
  });
}
