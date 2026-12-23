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
	const totals = totalsOf(
		lines.map((line) => line.total),
		discountPercent,
		taxRate,
	);
	if (totals.subtotal > MAX_INVOICE_CENTS) throw errors.invoiceTooLarge({ field: "items" });
	return totals;
};
