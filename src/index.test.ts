import { describe, expect, expectTypeOf, it } from "vitest";
import { z } from "./index.js";

describe("public API", () => {
  it("z.string() などが名前空間経由で使える", () => {
    const User = z.object({
      name: z.string(),
      age: z.number().optional(),
    });

    expect(User.parse({ name: "taro" })).toEqual({ name: "taro" });
    expect(User.safeParse({ name: 1 }).success).toBe(false);
  });

  it("z.infer が名前空間経由で使える", () => {
    const User = z.object({
      name: z.string(),
      age: z.number().optional(),
    });
    type User = z.infer<typeof User>

    expectTypeOf<User>().toEqualTypeOf<{ name: string; age?: number }>();
  });
});
