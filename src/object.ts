import type { Schema } from "./schema";

export function object(shape: Record<string, Schema<unknown>>): Schema<Record<string, unknown>> {
  return {
    parse(input: unknown): Record<string, unknown> {
      if (typeof input !== "object" || input === null || Array.isArray(input)) {
        throw new Error(`Expected object, received ${input === null ? "null" : Array.isArray(input) ? "array" : typeof input}`);
      }
      const record = input as Record<string, unknown>;
      const result: Record<string, unknown> = {};
      for (const [key, schema] of Object.entries(shape)) {
        result[key] = schema.parse(record[key]);
      }
      return result;
    },
  };
}
