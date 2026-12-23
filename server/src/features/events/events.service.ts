import { generateEventId } from "@/utils/id.js";
import { errors } from "@/utils/errors.js";
import { clientsService } from "@/features/clients/index.js";
import { invoicesService } from "@/features/invoices/index.js";
import { eventsRepository } from "./events.repository.js";
import type { EventCreateInput, EventListQuery } from "./events.validation.js";
import type { EventRow } from "@/db/schema.js";

const toDto = (row: EventRow) => ({
	id: row.id,
	type: row.type,
	invoiceId: row.invoiceId,
	clientId: row.clientId,
	amount: row.amount,
	message: row.message,
	createdAt: row.createdAt,
});

export const eventsService = {
	list(q: EventListQuery) {
		if (q.invoiceId && !invoicesService.exists(q.invoiceId))
			throw errors.unknownFilterId("invoiceId", q.invoiceId);
		if (q.clientId && !clientsService.exists(q.clientId))
			throw errors.unknownFilterId("clientId", q.clientId);
		const { rows, total } = eventsRepository.list(q);
		return {
			data: rows.map(toDto),
			total,
			limit: q.limit,
			offset: q.offset,
		};
	},

	create(input: EventCreateInput) {
		if (input.invoiceId && !invoicesService.exists(input.invoiceId))
			throw errors.invalidInvoice(input.invoiceId);
		if (input.clientId && !clientsService.exists(input.clientId))
			throw errors.invalidClient(input.clientId);
		const row = eventsRepository.insert({
			id: generateEventId(),
			type: input.type,
			invoiceId: input.invoiceId ?? null,
			clientId: input.clientId ?? null,
			amount: input.amount ?? null,
			message: input.message ?? null,
		});
		return toDto(row);
	},
};
