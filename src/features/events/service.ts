import { HttpError } from "@/middleware/error-handler.js";
import { generateEventId } from "@/lib/id.js";
import { clientsRepository } from "@/features/clients/repository.js";
import { invoicesRepository } from "@/features/invoices/repository.js";
import { eventsRepository } from "./repository.js";
import type { EventCreateInput, EventListQuery } from "./schemas.js";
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
		const { rows, total } = eventsRepository.list(q);
		return {
			data: rows.map(toDto),
			total,
			limit: q.limit,
			offset: q.offset,
		};
	},

	create(input: EventCreateInput) {
		if (input.invoiceId && !invoicesRepository.byId(input.invoiceId))
			throw new HttpError(
				400,
				"invalid_invoice",
				`Invoice ${input.invoiceId} not found`,
				{ field: "invoiceId" },
			);
		if (input.clientId && !clientsRepository.byId(input.clientId))
			throw new HttpError(
				400,
				"invalid_client",
				`Client ${input.clientId} not found`,
				{ field: "clientId" },
			);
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
