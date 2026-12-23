import type { LineItemInput } from "@shared/contract";

const CENTS = 100;
const QUANTITY_SCALE = 1_000;
const PERCENT_SCALE = 1_000;
const PERCENT_WHOLE = 100;

export interface InvoiceTotals {
  subtotal: number;
  discountAmount: number;
  deductions: number;
  taxAmount: number;
  total: number;
}

interface TotalsInput {
  items: Pick<LineItemInput, "quantity" | "price">[];
  discountPercent: number;
  taxRate: number;
}

const divideHalfUp = (top: bigint, bottom: bigint): number => {
  const size = top < 0n ? -top : top;
  const rounded = Number((size * 2n + bottom) / (bottom * 2n));
  return top < 0n && rounded > 0 ? -rounded : rounded;
};

const scale = (value: number, factor: number): bigint => BigInt(Math.round(value * factor));

const lineCents = (quantity: number, price: number): number =>
  divideHalfUp(scale(quantity, QUANTITY_SCALE) * scale(price, CENTS), BigInt(QUANTITY_SCALE));

const percentOfCents = (cents: number, percent: number): number =>
  divideHalfUp(BigInt(cents) * scale(percent, PERCENT_SCALE), BigInt(PERCENT_WHOLE * PERCENT_SCALE));

export const percentOf = (amount: number, percent: number): number =>
  percentOfCents(Math.round(amount * CENTS), percent) / CENTS;

export const lineTotal = (quantity: number, price: number): number =>
  lineCents(quantity, price) / CENTS;

export const calcTotals = ({ items, discountPercent, taxRate }: TotalsInput): InvoiceTotals => {
  const lines = items.map((item) => lineCents(item.quantity, item.price));
  const subtotal = lines.reduce((sum, line) => sum + Math.max(line, 0), 0);
  const deductions = lines.reduce((sum, line) => sum + Math.max(-line, 0), 0);
  const discount = percentOfCents(subtotal, discountPercent);
  const beforeTax = subtotal - discount - deductions;
  const tax = percentOfCents(beforeTax, taxRate);
  return {
    subtotal: subtotal / CENTS,
    discountAmount: discount / CENTS,
    deductions: deductions / CENTS,
    taxAmount: tax / CENTS,
    total: (beforeTax + tax) / CENTS,
  };
};
