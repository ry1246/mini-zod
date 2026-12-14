import { describe, expect, expectTypeOf, it } from "vitest";
import type { Infer } from "./infer.js";
import { array } from "./array.js";
import { number } from "./number.js";
import { string } from "./string.js";

describe("array()", () => {
  it("要素が全て合えば、そのまま返す", () => {
    expect(array(string()).parse(["a", "b"])).toEqual(["a", "b"]);
  });

  it("空配列は返す", () => {
    expect(array(string()).parse([])).toEqual([]);
  });

  it.each(["a", 1, null, undefined, {}])(
    "配列以外（%j）は例外を投げる", (input) => {
      expect(() => array(string()).parse(input)).toThrow();
    },
  );

  it("要素が１つでも合わなければ例外を投げる", () => {
    expect(() => array(string()).parse(["a", 1])).toThrow();
  });

  it("ネストした配列も検証できる", () => {
    const s = array(array(number()));
    expect(s.parse([[1], [2, 3]])).toEqual([[1], [2, 3]]);
    expect(() => s.parse([[1], ["x"]])).toThrow();
  });

  it("要素の型が推論される", () => {
    const s = array(string());
    expectTypeOf<Infer<typeof s>>().toEqualTypeOf<string[]>();
  });

  it("ネストした配列も推論される", () => {
    const s = array(array(string()));
    expectTypeOf<Infer<typeof s>>().toEqualTypeOf<string[][]>();
  });
});
