import { describe, expect, expectTypeOf, it } from "vitest";
import { object } from "./object.js";
import { number } from "./number.js";
import { string } from "./string.js";
import { boolean } from "./boolean.js";
import { array } from "./array.js";
import type { Infer } from "./infer.js";

describe("object()", () => {
  const User = object({ name: string(), age: number() });

  it("全てのキーが合えば、その値を返す", () => {
    expect(User.parse({ name: "taro", age: 20 })).toEqual({ name: "taro", age: 20 });
  });

  it.each(["a", 1, true, null, undefined, []])(
    "object 以外（%j）は例外を投げる", (input) => {
      expect(() => User.parse(input)).toThrow();
    },
  );

  it("プロパティの型が違えば例外を投げる", () => {
    expect(() => User.parse({ name: "taro", age: "20" })).toThrow();
  });

  it("キーが足りなければ例外を投げる", () => {
    expect(() => User.parse({ name: "taro" })).toThrow();
  });

  it("定義にないキーは取り除く", () => {
    expect(User.parse({ name: "taro", age: 20, extra: 1 })).toEqual({ name: "taro", age: 20 });
  });

  it("ネストした object / array も検証できる", () => {
    const s = object({ tags: array(string()), owner: User });
    const value = { tags: ["a"], owner: { name: "taro", age: 20 } };
    expect(s.parse(value)).toEqual(value);
    expect(() => s.parse({ tags: [1], owner: value.owner })).toThrow();
  });

  it("shape から出力の型が推論される", () => {
    const s = object({ name: string(), age: number() });
    expectTypeOf<Infer<typeof s>>().toEqualTypeOf<{ name: string; age: number }>();
  });

  it("ネストした object / array も推論される", () => {
    const s = object({
      tags: array(string()),
      owner: object({ name: string(), active: boolean() }),
    });
    expectTypeOf<Infer<typeof s>>().toEqualTypeOf<{
      tags: string[];
      owner: { name: string; active: boolean };
    }>();
  });
});

describe("object() の optional なキー", () => {
  const s = object({ name: string(), age: number().optional() });

  it("optional なキーは省略できる", () => {
    expect(s.parse({ name: "taro" })).toEqual({ name: "taro" });
    expect(s.parse({ name: "taro", age: 20 })).toEqual({ name: "taro", age: 20 });
  });

  it("optional でないキーは省略できない", () => {
    expect(() => s.parse({ age: 20 })).toThrow();
  });

  it("optional なキーは ? 付きで推論される", () => {
    expectTypeOf<Infer<typeof s>>().toEqualTypeOf<{ name: string; age?: number }>();
  });

  it("age: number | undefined とは別の方になる", () => {
    expectTypeOf<Infer<typeof s>>().not.toEqualTypeOf<{ name: string; age: number | undefined }>();
  });
});
