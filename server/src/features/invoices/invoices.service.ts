import { generateInvoiceId } from "@/utils/id.js";
import { addressToPrefixedColumns } from "@/utils/address.js";
import { errors } from "@/utils/errors.js";
import { clientsService } from "@/features/clients/index.js";
import { recordInvoiceEvent } from "@/features/events/events.emitter.js";
import { runBatch } from "@/utils/batch.js";
import {
	invoicesRepository,
	type InvoiceWithRelations,
} from "./invoices.repository.js";
import { buildItemRows, sumItems } from "./invoices.items.js";
import { toInvoiceDto } from "./invoices.mapper.js";
import type {
	InvoiceCreateInput,
	InvoiceListQuery,
	InvoiceUpdateInput,
} from "./invoices.validation.js";

const loadOrThrow = (id: string): InvoiceWithRelations => {
	const rec = invoicesRepository.byId(id);
	if (!rec) throw errors.invoiceNotFound(id);
	return rec;
};

const resolveClientId = (input: InvoiceCreateInput): string => {
	if (input.clientId) {
		const existing = clientsService.findById(input.clientId);
		if (!existing) throw errors.invalidClient(input.clientId);
		return existing.id;
	}
	return clientsService.create(input.client!).id;
};

const senderColumns = (input: {
	senderAddress?: Parameters<typeof addressToPrefixedColumns>[0];
}) => addressToPrefixedColumns(input.senderAddress, "sender");

export const invoicesService = {
	list(q: InvoiceListQuery) {
		const { rows, total } = invoicesRepository.list(q);
		return {
			data: rows.map((r) =>
				toInvoiceDto({
					invoice: r.invoice,
					client: r.client,
					items: [],
				}),
			),
			total,
			limit: q.limit,
			offset: q.offset,
		};
	},

	getOrThrow(id: string) {
		return toInvoiceDto(loadOrThrow(id));
	},

	exists(id: string): boolean {
		return invoicesRepository.byId(id) !== undefined;
	},

	create(input: InvoiceCreateInput) {
		const clientId = resolveClientId(input);
		const id = generateInvoiceId();
		const rec = invoicesRepository.insertWithItems(
			{
				id,
				clientId,
				description: input.description,
				status: input.status,
				paymentTerms: input.paymentTerms,
				createdAt: input.createdAt,
				paymentDue: input.paymentDue,
				...senderColumns(input),
				total: sumItems(input.items),
			},
			buildItemRows(input.items),
		);
		const dto = toInvoiceDto(rec);
		if (dto.storedStatus !== "draft")
			recordInvoiceEvent("invoice_sent", dto);
		return dto;
	},

	update(id: string, patch: InvoiceUpdateInput) {
		const current = loadOrThrow(id);
		const nextCreated = patch.createdAt ?? current.invoice.createdAt;
		const nextDue = patch.paymentDue ?? current.invoice.paymentDue;
		if (nextDue < nextCreated)
			throw errors.invalidDateRange(nextCreated, nextDue);

		const updates: Record<string, unknown> = {};
		const copy = <K extends keyof InvoiceUpdateInput>(key: K) => {
			if (patch[key] !== undefined) updates[key as string] = patch[key];
		};
		copy("description");
		copy("paymentTerms");
		copy("createdAt");
		copy("paymentDue");
		copy("archived");
		if (patch.senderAddress) Object.assign(updates, senderColumns(patch));
		if (patch.items) {
			invoicesRepository.replaceItems(id, buildItemRows(patch.items));
			updates.total = sumItems(patch.items);
		}
		invoicesRepository.update(id, updates);
		return this.getOrThrow(id);
	},

	markPaid(id: string) {
		const current = loadOrThrow(id);
		if (current.invoice.status === "paid")
			throw errors.invoiceAlreadyPaid(id);
		if (current.invoice.status === "draft")
			throw errors.invoiceNotPayable(id, current.invoice.status);
		invoicesRepository.update(id, { status: "paid" });
		const dto = this.getOrThrow(id);
		recordInvoiceEvent("payment_received", dto);
		return dto;
	},

	delete(id: string) {
		const ok = invoicesRepository.delete(id);
		if (!ok) throw errors.invoiceNotFound(id);
	},

	// Batch operations call the single-id service methods so business rules
	// (existence checks, date-order guard, event emission, etc) stay in one
	// place. runBatch catches each thrown HttpError + classifies it per id.
	batchSetArchived(ids: string[], archived: boolean) {
		return runBatch(ids, (id) => {
			this.update(id, { archived });
		});
	},

	batchDelete(ids: string[]) {
		return runBatch(ids, (id) => {
			this.delete(id);
		});
	},
};
