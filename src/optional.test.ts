import { describe, expect, expectTypeOf, it } from "vitest";
import { string } from "./string.js";
import { number } from "./number.js";
import type { Infer } from "./infer.js";

describe("optional()", () => {
  const s = string().optional();
  it("undefined を通す", () => {
    expect(s.parse(undefined)).toBeUndefined();
  });

  it("元の schema の値も返す", () => {
    expect(s.parse("a")).toBe("a");
  });

  it("それ以外は例外を投げる", () => {
    expect(() => s.parse(1)).toThrow();
    expect(() => s.parse(null)).toThrow();
  });

  it("出力の型は T | undefined になる", () => {
    expectTypeOf<Infer<typeof s>>().toEqualTypeOf<string | undefined>();
  });

  it("number でも同じ", () => {
    const n = number().optional();
    expectTypeOf<Infer<typeof n>>().toEqualTypeOf<number | undefined>();
  });
});

