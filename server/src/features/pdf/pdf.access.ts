import type { InvoiceDetail } from "@shared/contract";
import { clock } from "@/utils/clock";
import { newToken } from "@/utils/id";

export const PRINT_HEADER = "x-print-token";
const LIFETIME_MS = 2 * 60_000;
const SHARED_PATHS = ["/settings", "/auth/session", "/system"];

interface Grant {
	invoice: InvoiceDetail;
	expiresAt: number;
}

const grants = new Map<string, Grant>();

export const printAccess = {
	open(invoice: InvoiceDetail): string {
		const token = newToken();
		grants.set(token, { invoice, expiresAt: clock.now() + LIFETIME_MS });
		return token;
	},

	close(token: string): void {
		grants.delete(token);
	},

	invoiceFor(token: string, method: string, path: string): InvoiceDetail | null {
		const grant = grants.get(token);
		if (!grant || grant.expiresAt <= clock.now() || method !== "GET") return null;
		const allowed = [...SHARED_PATHS, `/invoices/${grant.invoice.id}`];
		return allowed.includes(path) ? grant.invoice : null;
	},
};
