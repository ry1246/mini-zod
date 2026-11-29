export function number() {
  return {
    parse(input: unknown): number {
      if (typeof input !== "number" || Number.isNaN(input)) {
        throw new Error(`Expected number, received ${typeof input}`);
      }
      return input;
    },
  };
}
