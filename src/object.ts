import type { Infer } from "./infer";
import { createSchema, type Schema } from "./schema";
import { ParseError, withPath } from "./error";

type Shape = Record<string, Schema<unknown>>;

type Flatten<T> = { [K in keyof T]: T[K] };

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
      throw new ParseError(`Expected object, received ${input === null ? "null" : Array.isArray(input) ? "array" : typeof input}`);
    }
    const record = input as Record<string, unknown>;
    const result: Record<string, unknown> = {};
    for (const [key, schema] of Object.entries(shape)) {
      result[key] = withPath(key, () => schema.parse(record[key]));
    }
    return result as InferShape<S>;
  });
}
