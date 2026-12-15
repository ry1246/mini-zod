import type { Infer } from "./infer.js";
import { createSchema, type Schema } from "./schema.js";
import { ParseError, issuesAt, type Issue } from "./error.js";

type Shape = Record<string, Schema<unknown>>;

type Flatten<T> = { [K in keyof T]: T[K] } & {};

type InferShape<S extends Shape> = Flatten<
  {
    [K in keyof S as undefined extends Infer<S[K]> ? never : K]: Infer<S[K]>;
  } & {
    [K in keyof S as undefined extends Infer<S[K]> ? K : never]?: Infer<S[K]>;
  }
>;

export function object<S extends Shape>(shape: S): Schema<InferShape<S>> {
  return createSchema((input: unknown): InferShape<S> => {
    if (typeof input !== "object" || input === null || Array.isArray(input)) {
      throw ParseError.of(`Expected object, received ${input === null ? "null" : Array.isArray(input) ? "array" : typeof input}`);
    }
    const record = input as Record<string, unknown>;
    const result: Record<string, unknown> = {};
    const issues: Issue[] = [];
    for (const [key, schema] of Object.entries(shape)) {
      try {
        result[key] = schema.parse(record[key]);
      } catch (e) {
        issues.push(...issuesAt(key, e));
      }
    }
    if (issues.length > 0) throw new ParseError(issues);
    return result as InferShape<S>;
  });
}
