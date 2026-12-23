import { describe, expect, it } from "vitest";
import { parseDecimal, parsePrice, toPriceText } from "./number-input";

describe("typed numbers", () => {
  it("reads what people type", () => {
    expect(parseDecimal("7.5", 3)).toBe(7.5);
    expect(parseDecimal(".5", 2)).toBe(0.5);
    expect(parseDecimal("1,234.50", 2)).toBe(1234.5);
    expect(parseDecimal("$ 80", 2)).toBe(80);
  });

  it("refuses text it would have to guess at", () => {
    expect(parseDecimal("", 2)).toBeNull();
    expect(parseDecimal(".", 2)).toBeNull();
    expect(parseDecimal("7,5", 2)).toBeNull();
    expect(parseDecimal("-4", 2)).toBeNull();
    expect(parseDecimal("1.234", 2)).toBeNull();
    expect(parseDecimal("1e5", 2)).toBeNull();
  });

  it("reads a price that takes money off", () => {
    for (const text of ["-200", "-$200", "$-200", "\u2212200"]) expect(parsePrice(text, 2)).toBe(-200);
    expect(parsePrice("--2", 2)).toBeNull();
  });

  it("shows stored prices the way people write them", () => {
    expect(toPriceText(120)).toBe("120");
    expect(toPriceText(99.5)).toBe("99.50");
  });
});
