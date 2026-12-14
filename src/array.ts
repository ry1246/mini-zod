import { createSchema, type Schema } from "./schema.js";
import { ParseError, issuesAt, type Issue } from "./error.js";

export function array<T>(element: Schema<T>): Schema<T[]> {
  return createSchema((input: unknown): T[] => {
    if (!Array.isArray(input)) {
      throw ParseError.of(`Expected array, received ${typeof input}`);
    }
    const result: T[] = [];
    const issues: Issue[] = [];
    input.forEach((item, i) => {
      try {
        result.push(element.parse(item));
      } catch (e) {
        issues.push(...issuesAt(i, e));
      }
    });
    if (issues.length > 0) throw new ParseError(issues);
    return result;
  });
}
