import type { Schema } from "./schema.js";

export type Infer<S extends Schema<unknown>> =
  S extends Schema<infer T> ? T : never;
