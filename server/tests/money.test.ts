import { describe, expect, it } from "vitest";
import { decimalsOf, fromCents, lineCents, percentOf, toCents, shareOf, totalsOf } from "@/utils/money";

describe("money", () => {
	it("rounds half cents up, even where floats fall short", () => {
		expect(toCents(1.005)).toBe(101);
		expect(toCents(8.575)).toBe(858);
		expect(toCents(1.004)).toBe(100);
		expect(toCents(0.29)).toBe(29);
		expect(toCents(9_999_999.99)).toBe(999_999_999);
		expect(toCents(1e-7)).toBe(0);
		expect(fromCents(1999)).toBe(19.99);
	});

	it("rounds amounts below zero like amounts above it", () => {
		expect(lineCents(1.005, -100)).toBe(-101);
		expect(Object.is(lineCents(0.001, -100), 0)).toBe(true);
		expect(lineCents(2, -50) + lineCents(2, 50)).toBe(0);
	});

	it("multiplies three decimal quantities exactly", () => {
		expect(lineCents(1.005, 100)).toBe(101);
		expect(lineCents(0.333, 1000)).toBe(333);
		expect(lineCents(2.675, 100)).toBe(268);
		expect(lineCents(100_000, 1_000_000_000)).toBe(100_000_000_000_000);
	});

	it("takes percentages half up", () => {
		expect(percentOf(105, 10)).toBe(11);
		expect(percentOf(104, 10)).toBe(10);
		expect(percentOf(10_000, 8.875)).toBe(888);
	});

	it("takes the discount before the tax", () => {
		expect(totalsOf([9_999, 1], 10, 10)).toEqual({
			subtotal: 10_000,
			discountAmount: 1_000,
			deductions: 0,
			taxAmount: 900,
			total: 9_900,
		});
		expect(totalsOf([], 0, 0).total).toBe(0);
	});

	it("takes the discount from the lines above zero only", () => {
		expect(totalsOf([100_000, -20_000], 10, 10)).toEqual({
			subtotal: 100_000,
			discountAmount: 10_000,
			deductions: 20_000,
			taxAmount: 7_000,
			total: 77_000,
		});
	});

	it("gives no share of a zero total", () => {
		expect(shareOf(0, 500, 0)).toBe(0);
		expect(shareOf(1_000, 5_500, 11_000)).toBe(500);
	});

	it("counts decimals", () => {
		expect([1, 1.5, 1.05, 1.005, 1e-7].map(decimalsOf)).toEqual([0, 1, 2, 3, 7]);
	});
});
