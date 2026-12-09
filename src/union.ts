import { createSchema, type Schema } from "./schema";
import type { Infer } from "./infer";
import { ParseError } from "./error";

export function union<
  const T extends readonly [Schema<unknown>, ...Schema<unknown>[]],
>(options: T): Schema<Infer<T[number]>> {
  return createSchema((input: unknown): Infer<T[number]> => {
    for (const option of options) {
      try {
        return option.parse(input) as Infer<T[number]>;
      } catch {
        // 次の候補を探す
      }
    }
    throw new ParseError(
      `Expected one of ${options.length} union options, received ${typeof input}`,
    );
  });
}
