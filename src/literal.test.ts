import { describe, expect, expectTypeOf, it } from "vitest";
import { literal } from "./literal.js";
import type { Infer } from "./infer.js";
import { object } from "./object.js";

describe("literal", () => {
  it("一致する値を通す", () => {
    expect(literal("admin").parse("admin")).toBe("admin");
    expect(literal(42).parse(42)).toBe(42);
    expect(literal(true).parse(true)).toBe(true);
  });

  it("一致しない値は例外", () => {
    expect(() => literal("admin").parse("user")).toThrow();
    expect(() => literal(42).parse("42")).toThrow();
    expect(() => literal(true).parse(undefined)).toThrow();
  });

  it("bigint が来ても Expected のエラーになる", () => {
    expect(() => literal("admin").parse(1n)).toThrow(/Expected "admin"/);
  })

  it("型がリテラルのまま推論される", () => {
    const Role = literal("admin");
    const N = literal(42);
    const B = literal(true);
    expectTypeOf<Infer<typeof Role>>().toEqualTypeOf<"admin">();
    expectTypeOf<Infer<typeof N>>().toEqualTypeOf<42>();
    expectTypeOf<Infer<typeof B>>().toEqualTypeOf<true>();
  });

  it("optional() と組み合わせられる", () => {
    const Role = literal("admin").optional();
    expectTypeOf<Infer<typeof Role>>().toEqualTypeOf<"admin" | undefined>();
    expect(Role.parse(undefined)).toBeUndefined();
  });

  it("object の中でもリテラル型が保たれる", () => {
    const User = object({ role: literal("admin") });
    expectTypeOf<Infer<typeof User>>().toEqualTypeOf<{ role: "admin" }>();
  });
})
