import { describe, expect, it } from "vitest";
import { number } from "./number.js";

describe("number()", () => {
  it.each([0, -1, 3.14, Infinity])("数値（%s）はそのまま返す", (input) => {
    expect(number().parse(input)).toBe(input);
  });

  it("NaN は例外を投げる", () => {
    expect(() => number().parse(NaN)).toThrow();
  });

  it.each(["123", true, null, undefined, {}, []])(
    "数値以外は（%j）は例外を投げる", (input) => {
      expect(() => number().parse(input)).toThrow();
    },
  );
});
