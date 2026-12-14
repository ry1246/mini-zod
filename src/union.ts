import { createSchema, type Schema } from "./schema.js";
import type { Infer } from "./infer.js";
import { ParseError, type Issue } from "./error.js";

export function union<
  const T extends readonly [Schema<unknown>, ...Schema<unknown>[]],
>(options: T): Schema<Infer<T[number]>> {
  return createSchema((input: unknown): Infer<T[number]> => {
    const unionIssues: Issue[][] = [];

    for (const option of options) {
      try {
        return option.parse(input) as Infer<T[number]>;
      } catch (e) {

        if (!(e instanceof ParseError)) throw e;
        unionIssues.push(e.issues);
      }
    }
    throw new ParseError([
      {
        code: "invalid_union",
        path: [],
        message: `Input did not match any of ${options.length} union options`,
        unionIssues,
      },
    ]);
  });
}
