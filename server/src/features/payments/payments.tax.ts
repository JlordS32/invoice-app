import { shareOf } from "@/utils/money";
import { paymentRows, type PaymentRecord } from "./payments.repository";

export interface PaymentRange {
	from?: string;
	to?: string;
}

export type TaxedPayment = PaymentRecord & { tax: number };

const withTax = (rows: PaymentRecord[]): TaxedPayment[] => {
	const received = new Map<string, number>();
	return rows.map((row) => {
		const before = received.get(row.invoiceId) ?? 0;
		const after = before + row.amount;
		received.set(row.invoiceId, after);
		const taxUntil = (paid: number) => shareOf(row.invoiceTax, paid, row.invoiceTotal);
		return { ...row, tax: taxUntil(after) - taxUntil(before) };
	});
};

export const taxedPayments = ({ from, to }: PaymentRange): TaxedPayment[] =>
	withTax(paymentRows()).filter(
		({ date }) => (!from || date >= from) && (!to || date <= to),
	);
