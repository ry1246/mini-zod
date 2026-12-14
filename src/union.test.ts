import { describe, expect, expectTypeOf, it } from "vitest";
import { union } from "./union.js";
import { string } from "./string.js";
import { number } from "./number.js";
import { literal } from "./literal.js";
import { object } from "./object.js";
import { ParseError, type Issue } from "./error.js";
import type { Infer } from "./infer.js";

describe("union()", () => {
  it("どれかに合えば、その値を返す", () => {
    const s = union([string(), number()]);
    expect(s.parse("a")).toBe("a");
    expect(s.parse(1)).toBe(1);
  });

  it("どれにも合わなければ例外を投げる", () => {
    const s = union([string(), number()]);
    expect(() => s.parse(true)).toThrow();
    expect(() => s.parse(null)).toThrow();
  });

  it("最初に通ったものの結果を返す", () => {
    const s = union([
      object({ a: string() }),
      object({ a: string(), b: number() }),
    ]);

    expect(s.parse({ a: "x", b: 1 })).toEqual({ a: "x" });
  });

  it("出力型がユニオンになる", () => {
    const s = union([string(), number()]);
    expectTypeOf<Infer<typeof s>>().toEqualTypeOf<string | number>();
  });

  it("リテラルのユニオンは広がらない", () => {
    const Role = union([literal("admin"), literal("user")]);
    expectTypeOf<Infer<typeof Role>>().toEqualTypeOf<"admin" | "user">();
  });

  it("optional() と組み合わせられる", () => {
    const s = union([string(), number()]).optional();
    expectTypeOf<Infer<typeof s>>().toEqualTypeOf<string | number | undefined>();
  });

  it("object の中でも使える", () => {
    const User = object({ id: union([string(), number()]) });
    expectTypeOf<Infer<typeof User>>().toEqualTypeOf<{ id: string | number }>();
  });

  it("全部失敗したら、候補ごとの失敗理由を持つ", () => {
    const s = union([object({ name: string() }), object({ id: number() })]);

    let error: unknown;
    try {
      s.parse({});
    } catch (e) {
      error = e;
    }

    expect(error).toBeInstanceOf(ParseError);
    const [issue] = (error as ParseError).issues;
    expect(issue?.code).toBe("invalid_union");
    if (issue?.code !== "invalid_union") return;

    expect(issue.unionIssues).toHaveLength(2);
    expect(issue.unionIssues[0]?.[0]?.path).toEqual(["name"]);
    expect(issue.unionIssues[1]?.[0]?.path).toEqual(["id"]);
  });

  it("候補の中の path は union からの相対のまま", () => {
    const User = object({ role: union([literal("admin"), literal("user")]) });
    const result = User.safeParse({ role: "guest" });

    expect(result.success).toBe(false);
    if (result.success) return;

    const [issue] = result.error.issues;
    expect(issue?.path).toEqual(["role"]);
    if (issue?.code !== "invalid_union") return;
    expect(issue.unionIssues[0]?.[0]?.path).toEqual([]);
  });

  it("Issue は code で絞り込むと unionIssues が使える", () => {
    type UnionIssue = Extract<Issue, { code: "invalid_union" }>;
    expectTypeOf<UnionIssue["unionIssues"]>().toEqualTypeOf<Issue[][]>();
    // @ts-expect-error 絞り込む前は unionIssues にアクセスできない
    expectTypeOf<Issue["unionIssues"]>();
  });

  it("空のユニオンは型エラー", () => {
    // @ts-expect-error 1つ以上は必要
    const s = union([]);
    expect(() => s.parse(1)).toThrow();
  });
});
