import type { EventDto, EventType, Page } from "@shared/contract";
import type { EventRow } from "@/db/schema";
import { clock } from "@/utils/clock";
import { newEventId } from "@/utils/id";
import { fromCents } from "@/utils/money";
import { eventsRepository, type EventFilter } from "./events.repository";

export interface EventSubject {
	invoiceId: string;
	invoiceNumber: string | null;
	clientId: string;
	clientName: string;
}

const toDto = (row: EventRow): EventDto => ({
	id: row.id,
	type: row.type as EventType,
	invoiceId: row.invoiceId,
	invoiceNumber: row.invoiceNumber,
	clientId: row.clientId,
	clientName: row.clientName,
	amount: row.amount === null ? null : fromCents(row.amount),
	message: row.message,
	createdAt: row.createdAt,
});

export const eventsService = {
	list(filter: EventFilter): Page<EventDto> {
		const { rows, total } = eventsRepository.list(filter);
		return {
			data: rows.map(toDto),
			total,
			limit: filter.limit,
			offset: filter.offset,
		};
	},

	nameInvoice: eventsRepository.nameInvoice,
	latestOf: eventsRepository.latestOf,

	record(
		type: EventType,
		subject: EventSubject,
		extra: { amount?: number; message?: string } = {},
	): void {
		eventsRepository.insert({
			id: newEventId(),
			type,
			...subject,
			amount: extra.amount ?? null,
			message: extra.message ?? null,
			createdAt: clock.now(),
		});
	},
};
