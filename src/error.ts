export type PathSegment = string | number;

type IssueBase = { path: PathSegment[]; message: string };

export type Issue =
  | (IssueBase & { code: "invalid_type" })
  | (IssueBase & { code: "invalid_union"; unionIssues: Issue[][] });

const indent = (text: string) =>
  text
    .split("\n")
    .map((line) => `  ${line}`)
    .join("\n")

function formatIssue(issue: Issue): string {
  const head =
    issue.path.length > 0
      ? `${issue.path.join(".")}: ${issue.message}`
      : issue.message;

  switch (issue.code) {
    case "invalid_type":
      return head;
    case "invalid_union":
      return [
        head,
        ...issue.unionIssues.map((issues, i) =>
          indent(`option ${i}:\n${indent(issues.map(formatIssue).join("\n"))}`),
        ),
      ].join("\n");
    default: {
      const _exhaustive: never = issue;
      return _exhaustive;
    }
  }
}

export class ParseError extends Error {
  constructor(readonly issues: Issue[]) {
    super(issues.map(formatIssue).join("\n"));
    this.name = "ParseError";
  }

  static of(message: string): ParseError {
    return new ParseError([{ code: "invalid_type", path: [], message }]);
  }
}

export function issuesAt(segment: PathSegment, e: unknown): Issue[] {
  if (!(e instanceof ParseError)) throw e;
  return e.issues.map((issue) => ({
    ...issue,
    path: [segment, ...issue.path],
  }));
}
