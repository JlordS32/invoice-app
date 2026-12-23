import { countRows } from "./count";
import { clients, events, invoices, recurring } from "./schema";

export const isWorkspaceEmpty = (): boolean =>
	[clients, invoices, recurring, events].every((table) => countRows(table) === 0);
