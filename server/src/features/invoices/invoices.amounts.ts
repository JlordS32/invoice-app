import type { LineItemInput } from "@shared/contract";
import type { InvoiceItemInsert } from "@/db/schema";
import { errors } from "@/utils/errors";
import { lineCents, MAX_INVOICE_CENTS, toCents, totalsOf, type Totals } from "@/utils/money";

export type ItemRow = Omit<InvoiceItemInsert, "invoiceId" | "id">;

export const itemRows = (items: LineItemInput[]): ItemRow[] =>
	items.map(({ name, quantity, price }, position) => ({
		name,
		quantity,
		price: toCents(price),
		total: lineCents(quantity, toCents(price)),
		position,
	}));

export const checkedTotals = (
	lines: { total: number }[],
	discountPercent: number,
	taxRate: number,
): Totals => {
	const amounts = lines.map((line) => line.total);
	const totals = totalsOf(amounts, discountPercent, taxRate);
	if ([...amounts, totals.subtotal].some((cents) => Math.abs(cents) > MAX_INVOICE_CENTS))
		throw errors.invoiceTooLarge({ field: "items" });
	if (totals.subtotal < 0) throw errors.invoiceBelowZero({ field: "items" });
	return totals;
};
