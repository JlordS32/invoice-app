const CENTS = 2;
const QUANTITY_DECIMALS = 3;
const RATE_DECIMALS = 3;
const QUANTITY_SCALE = 1_000n;
const RATE_SCALE = 100_000n;

export const MAX_INVOICE_CENTS = 100_000_000_000;

const plain = (value: number): string => {
	const text = String(Math.abs(value));
	return text.includes("e") ? Math.abs(value).toFixed(20) : text;
};

export const decimalsOf = (value: number): number =>
	(plain(value).split(".")[1] ?? "").replace(/0+$/, "").length;

const scaled = (value: number, decimals: number): number => {
	const [whole = "0", fraction = ""] = plain(value).split(".");
	const digits = fraction.padEnd(decimals + 1, "0");
	const kept = Number(whole + digits.slice(0, decimals));
	const rounded = kept + (Number(digits[decimals]) >= 5 ? 1 : 0);
	return value < 0 ? -rounded : rounded;
};

const divideHalfUp = (top: bigint, bottom: bigint): number => {
	const size = top < 0n ? -top : top;
	const rounded = (size * 2n + bottom) / (bottom * 2n);
	return Number(top < 0n ? -rounded : rounded);
};

export const toCents = (amount: number): number => scaled(amount, CENTS);

export const fromCents = (cents: number): number => cents / 100;

export const lineCents = (quantity: number, priceCents: number): number =>
	divideHalfUp(
		BigInt(scaled(quantity, QUANTITY_DECIMALS)) * BigInt(priceCents),
		QUANTITY_SCALE,
	);

export const percentOf = (cents: number, percent: number): number =>
	divideHalfUp(BigInt(cents) * BigInt(scaled(percent, RATE_DECIMALS)), RATE_SCALE);

export const shareOf = (cents: number, part: number, whole: number): number =>
	whole === 0 ? 0 : divideHalfUp(BigInt(cents) * BigInt(part), BigInt(whole));

export interface Totals {
	subtotal: number;
	discountAmount: number;
	deductions: number;
	taxAmount: number;
	total: number;
}

export const totalsOf = (
	lines: number[],
	discountPercent: number,
	taxRate: number,
): Totals => {
	const subtotal = lines.reduce((sum, line) => sum + Math.max(line, 0), 0);
	const deductions = lines.reduce((sum, line) => sum + Math.max(-line, 0), 0);
	const discountAmount = percentOf(subtotal, discountPercent);
	const taxable = subtotal - discountAmount - deductions;
	const taxAmount = percentOf(taxable, taxRate);
	return {
		subtotal,
		discountAmount,
		deductions,
		taxAmount,
		total: taxable + taxAmount,
	};
};
