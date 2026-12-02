import { describe, expect, it } from "vitest";
import { object } from "./object";
import { number } from "./number";
import { string } from "./string";
import { array } from "./array";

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

  it("プロパティの課型違えば例外を投げる", () => {
    expect(() => User.parse({ name: "taro" })).toThrow();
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
});
