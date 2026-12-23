import { countRows } from "@/db/count";
import { clients, events, invoices, recurring } from "@/db/schema";

export const isWorkspaceEmpty = (): boolean =>
	[clients, invoices, recurring, events].every((table) => countRows(table) === 0);
