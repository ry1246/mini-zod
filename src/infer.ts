import type { Schema } from "./schema";

export type Infer<S extends Schema<unknown>> =
  S extends Schema<infer T> ? T : never;
