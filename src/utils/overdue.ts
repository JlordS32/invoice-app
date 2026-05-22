import type { InvoiceStatus } from "@/features/invoices/invoices.validation.js";

// "overdue" is derived from paymentDue + status. A pending invoice whose due
// date is in the past gets surfaced as overdue. We never persist this -
// timezone drift and clock skew would silently rot stored values.

const todayISO = () => new Date().toISOString().slice(0, 10);

export const deriveStatus = (
	storedStatus: InvoiceStatus,
	paymentDue: string,
	now: string = todayISO(),
): InvoiceStatus => {
	if (storedStatus === "pending" && paymentDue < now) return "overdue";
	return storedStatus;
};
