import { createSchema, type Schema } from "./schema";

export function array<T>(element: Schema<T>): Schema<T[]> {
  return createSchema((input: unknown): T[] => {
    if (!Array.isArray(input)) {
      throw new Error(`Expected array, received ${typeof input}`);
    }
    return input.map((item) => element.parse(item));
  });
}
