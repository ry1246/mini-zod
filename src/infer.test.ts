import { describe, expectTypeOf, it } from "vitest";
import type { Infer } from "./infer.js";
import { boolean } from "./boolean.js";
import { number } from "./number.js";
import { string } from "./string.js";

describe("Infer", () => {
  it("プリミティブの出力型を取り出す", () => {
    const s = string();
    const n = number();
    const b = boolean();

    expectTypeOf<Infer<typeof s>>().toEqualTypeOf<string>();
    expectTypeOf<Infer<typeof n>>().toEqualTypeOf<number>();
    expectTypeOf<Infer<typeof b>>().toEqualTypeOf<boolean>();
  });
});
