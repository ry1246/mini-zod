import { describe, expectTypeOf, it } from "vitest";
import type { Infer } from "./infer";
import { boolean } from "./boolean";
import { number } from "./number";
import { string } from "./string";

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
