import { describe, expect, expectTypeOf, it } from "vitest";
import { union } from "./union";
import { string } from "./string";
import { number } from "./number";
import { literal } from "./literal";
import { object } from "./object";
import type { Infer } from "./infer";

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

  it("空のユニオンは型エラー", () => {
    // @ts-expect-error 1つ以上は必要
    const s = union([]);
    expect(() => s.parse(1)).toThrow();
  });
});
