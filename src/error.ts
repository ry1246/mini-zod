export type PathSegment = string | number;

export class ParseError extends Error {
  constructor(
    readonly rawMessage: string,
    readonly path: PathSegment[] = [],
  ) {
    super(path.length > 0 ? `${path.join(".")}: ${rawMessage}` : rawMessage);
    this.name = "ParseError";
  }
}

export function withPath<T>(segment: PathSegment, run: () => T): T {
  try {
    return run();
  } catch (e) {
    if (e instanceof ParseError) {
      throw new ParseError(e.rawMessage, [segment, ...e.path]);
    }
    throw e;
  }
}
