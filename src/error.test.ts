import { describe, expect, expectTypeOf, it } from "vitest";
import { ParseError } from "./error";
import { array } from "./array";
import { object } from "./object";
import { string } from "./string";

describe("ParseError の path", () => {
  const User = object({ users: array(object({ name: string() })) });

  it("ネストした失敗の場所を path に持つ", () => {
    const r = User.safeParse({ users: [{ name: "a" }, { name: 1 }] });
    expect(r.success).toBe(false);
    if (!r.success) {
      expect(r.error).toBeInstanceOf(ParseError);
      expect(r.error.path).toEqual(["users", 1, "name"]);
      expect(r.error.message).toMatch(/^users\.1\.name: Expected string/);
    }
  });

  it("トップレベルの失敗は path が空", () => {
    const r = string().safeParse(1);
    if (!r.success) expect(r.error.path).toEqual([]);
  });

  it("parse も ParseError を投げる", () => {
    expect(() => User.parse({ users: [{ name: 1 }] })).toThrow(ParseError);
  });

  it("error の型は ParseError", () => {
    const r = string().safeParse(1);
    if (!r.success) expectTypeOf(r.error).toEqualTypeOf<ParseError>();
  });
});
