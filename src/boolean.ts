import { createSchema, type Schema } from "./schema";

export function boolean(): Schema<boolean> {
  return createSchema((input: unknown): boolean => {
    if (typeof input !== "boolean") {
      throw new Error(`Expected boolean, received ${typeof input}`);
    }
    return input;
  });
}
