import type { Infer } from "./infer";
import type { Schema } from "./schema";

type Shape = Record<string, Schema<unknown>>;

type InferShape<S extends Shape> = {
  [K in keyof S]: Infer<S[K]>;
};

export function object<S extends Shape>(shape: S): Schema<InferShape<S>> {
  return {
    parse(input: unknown): InferShape<S> {
      if (typeof input !== "object" || input === null || Array.isArray(input)) {
        throw new Error(`Expected object, received ${input === null ? "null" : Array.isArray(input) ? "array" : typeof input}`);
      }
      const record = input as Record<string, unknown>;
      const result: Record<string, unknown> = {};
      for (const [key, schema] of Object.entries(shape)) {
        result[key] = schema.parse(record[key]);
      }
      return result as InferShape<S>;
    },
  };
}
