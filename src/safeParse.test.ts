import { describe, expect, expectTypeOf, it } from "vitest";
import { string } from "./string.js";
import { ParseError } from "./error.js";

describe("safeParse()", () => {
  it("成功時は success: true と data を返す", () => {
    expect(string().safeParse("a")).toEqual({ success: true, data: "a" });
  });

  it("失敗時は throw せず success: false と error を返す", () => {
    const r = string().safeParse(1);
    expect(r.success).toBe(false);
    if (!r.success) {
      expect(r.error).toBeInstanceOf(ParseError);
    }
  });

  it("success で型が絞り込まれる", () => {
    const r = string().safeParse("a");
    if (r.success) {
      expectTypeOf(r.data).toEqualTypeOf<string>();
    } else {
      expectTypeOf(r.error).toEqualTypeOf<ParseError>();
      // @ts-expect-error 失敗時に data はない
      r.data;
    }
  });
});

