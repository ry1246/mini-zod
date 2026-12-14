import { describe, expect, it } from "vitest";
import { boolean } from "./boolean.js";

describe("boolean()", () => {
  it.each([true, false])("真偽値（%s）はそのまま返す", (input) => {
    expect(boolean().parse(input)).toBe(input);
  });

  it.each(["true", 0, 1, null, undefined, {}, []])(
    "真偽値以外（%j）は例外を投げる", (input) => {
      expect(() => boolean().parse(input)).toThrow();
    },
  );
});
