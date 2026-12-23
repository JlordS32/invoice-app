import { describe, expect, it } from "vitest";
import { calcTotals, lineTotal } from "./money";

describe("invoice money", () => {
  it("rounds every line to the cent first", () => {
    expect(lineTotal(7.5, 95.33)).toBe(714.98);
    expect(lineTotal(0.333, 10)).toBe(3.33);
    expect(lineTotal(3, 0.1)).toBe(0.3);
  });

  it("takes the discount off the lines, then adds tax", () => {
    const totals = calcTotals({
      items: [
        { quantity: 2, price: 100 },
        { quantity: 1.5, price: 33.33 },
      ],
      discountPercent: 10,
      taxRate: 10,
    });
    expect(totals).toEqual({
      subtotal: 250,
      discountAmount: 25,
      deductions: 0,
      taxAmount: 22.5,
      total: 247.5,
    });
  });

  it("adds many small lines without drifting", () => {
    const items = Array.from({ length: 100 }, () => ({ quantity: 1, price: 0.1 }));
    expect(calcTotals({ items, discountPercent: 0, taxRate: 0 }).total).toBe(10);
  });

  it("takes a negative line off and rounds halves away from zero", () => {
    expect(lineTotal(1, -200)).toBe(-200);
    expect(lineTotal(0.5, -0.01)).toBe(-0.01);
    const items = [
      { quantity: 1, price: 1000 },
      { quantity: 1, price: -200 },
    ];
    expect(calcTotals({ items, discountPercent: 0, taxRate: 10 })).toMatchObject({
      subtotal: 1000,
      deductions: 200,
      taxAmount: 80,
      total: 880,
    });
  });

  it("handles part percentages and an empty list", () => {
    expect(
      calcTotals({ items: [{ quantity: 1, price: 99.99 }], discountPercent: 2.5, taxRate: 12.5 }),
    ).toEqual({ subtotal: 99.99, discountAmount: 2.5, deductions: 0, taxAmount: 12.19, total: 109.68 });
    expect(calcTotals({ items: [], discountPercent: 5, taxRate: 10 }).total).toBe(0);
  });
});
