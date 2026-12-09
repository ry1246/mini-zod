import { createSchema, type Schema } from "./schema";
import { ParseError, withPath } from "./error";

export function array<T>(element: Schema<T>): Schema<T[]> {
  return createSchema((input: unknown): T[] => {
    if (!Array.isArray(input)) {
      throw new ParseError(`Expected array, received ${typeof input}`);
    }
    return input.map((item, i) => withPath(i, () => element.parse(item)));
  });
}
