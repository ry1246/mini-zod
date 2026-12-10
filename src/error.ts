export type PathSegment = string | number;

export type Issue = { path: PathSegment[]; message: string };

function formatIssue({ path, message }: Issue): string {
  return path.length > 0 ? `${path.join(".")}: ${message}` : message;
}

export class ParseError extends Error {
  constructor(readonly issues: Issue[]) {
    super(issues.map(formatIssue).join("\n"));
    this.name = "ParseError";
  }

  static of(message: string): ParseError {
    return new ParseError([{ path: [], message }]);
  }
}

export function issuesAt(segment: PathSegment, e: unknown): Issue[] {
  if (!(e instanceof ParseError)) throw e;
  return e.issues.map((issue) => ({
    ...issue,
    path: [segment, ...issue.path],
  }));
}
