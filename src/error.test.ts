import { describe, expect, expectTypeOf, it } from "vitest";
import { ParseError, type Issue } from "./error.js";
import { array } from "./array.js";
import { number } from "./number.js";
import { object } from "./object.js";
import { string } from "./string.js";

describe("ParseError の issues", () => {
  const User = object({ users: array(object({ name: string() })) });

  it("ネストした失敗の場所を path に持つ", () => {
    const r = User.safeParse({ users: [{ name: "a" }, { name: 1 }] });
    expect(r.success).toBe(false);
    if (!r.success) {
      expect(r.error).toBeInstanceOf(ParseError);
      expect(r.error.issues).toHaveLength(1);
      expect(r.error.issues[0]?.path).toEqual(["users", 1, "name"]);
      expect(r.error.message).toMatch(/^users\.1\.name: Expected string/);
    }
  });

  it("トップレベルの失敗は path が空", () => {
    const r = string().safeParse(1);
    if (!r.success) expect(r.error.issues[0]?.path).toEqual([]);
  });

  it("parse も ParseError を投げる", () => {
    expect(() => User.parse({ users: [{ name: 1 }] })).toThrow(ParseError);
  });

  it("object の複数の失敗をまとめて返す", () => {
    const s = object({ name: string(), age: number() });
    const r = s.safeParse({ name: 1, age: "x" });
    if (!r.success) {
      expect(r.error.issues.map((i) => i.path)).toEqual([["name"], ["age"]]);
    } else {
      expect.unreachable();
    }
  });

  it("array の複数の失敗をまとめて返す", () => {
    const r = array(string()).safeParse(["a", 1, "b", 2]);
    if (!r.success) {
      expect(r.error.issues.map((i) => i.path)).toEqual([[1], [3]]);
    } else {
      expect.unreachable();
    }
  });

  it("ネストした失敗も全て集める", () => {
    const r = User.safeParse({ users: [{ name: 1 }, { name: 2 }] });
    if (!r.success) {
      expect(r.error.issues.map((i) => i.path)).toEqual([
        ["users", 0, "name"],
        ["users", 1, "name"],
      ]);
    } else {
      expect.unreachable();
    }
  });

  it("issues の型は Issue[]", () => {
    const r = string().safeParse(1);
    if (!r.success) {
      expectTypeOf(r.error).toEqualTypeOf<ParseError>();
      expectTypeOf(r.error.issues).toEqualTypeOf<Issue[]>();
    }
  });
});
