export function string() {
  return {
    parse(input: unknown): string {
      if (typeof input !== "string") {
        throw new Error(`Expected string, received ${typeof input}`);
      }
      return input;
    },
  };
}
