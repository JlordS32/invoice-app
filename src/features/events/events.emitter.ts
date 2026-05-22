// Internal write-only event emitter. Other features (invoices) call this to
// append activity rows for actions they've already authorised - so we skip
// the FK validation that the public POST /events endpoint performs.
//
// Lives outside the feature `index.ts` barrel so the cross-feature edge is
// explicit and the dependency stays acyclic (events/service imports invoices
// + clients services for FK checks; invoices/service imports only this file).

import { generateEventId } from "@/utils/id.js";
import { eventsRepository } from "./events.repository.js";
import type { EventType } from "./events.validation.js";

interface InvoiceSummary {
	id: string;
	total: number;
	client: { id: string };
}

export const recordInvoiceEvent = (
	type: EventType,
	invoice: InvoiceSummary,
) => {
	eventsRepository.insert({
		id: generateEventId(),
		type,
		invoiceId: invoice.id,
		clientId: invoice.client.id,
		amount: invoice.total,
		message: null,
	});
};
