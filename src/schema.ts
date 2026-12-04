export interface Schema<T> {
  parse(input: unknown): T;
  optional(): Schema<T | undefined>;
}

export function createSchema<T>(parse: (input: unknown) => T): Schema<T> {
  return {
    parse,
    optional() {
      return createSchema((input) =>
        input === undefined ? undefined : parse(input),
      );
    },
  };
}
