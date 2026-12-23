import { db } from "@/db/client";
import { clients, events, invoiceItems, invoices, payments, recurring } from "@/db/schema";

export const emptyWorkspace = (): void => {
	for (const table of [recurring, payments, invoiceItems, invoices, clients, events])
		db.delete(table).run();
};
