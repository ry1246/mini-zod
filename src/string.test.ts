import { describe, expect, it } from "vitest";
import { string } from "./string.js";

describe("string()", () => {
  it("文字列はそのまま返す", () => {
    expect(string().parse("hello")).toBe("hello");
  });

  it("空文字列も通す", () => {
    expect(string().parse("")).toBe("");
  });

  it.each([123, true, null, undefined, {}, []])(
    "文字列以外（%j）は例外を投げる", (input) => {
      expect(() => string().parse(input)).toThrow();
    },
  );
});
