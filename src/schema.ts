export type SafeParseResult<T> =
  | { success: true; data: T }
  | { success: false; error: Error };

export interface Schema<T> {
  parse(input: unknown): T;
  safeParse(input: unknown): SafeParseResult<T>;
  optional(): Schema<T | undefined>;
}

export function createSchema<T>(parse: (input: unknown) => T): Schema<T> {
  return {
    parse,
    safeParse(input) {
      try {
        return { success: true, data: parse(input) };
      } catch (e) {
        return {
          success: false,
          error: e instanceof Error ? e : new Error(String(e)),
        };
      }
    },
    optional() {
      return createSchema((input) =>
        input === undefined ? undefined : parse(input),
      );
    },
  };
}
