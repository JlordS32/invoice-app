import { HttpError } from "@/middleware/error-handler.js";
import { generateInvoiceId } from "@/lib/id.js";
import { addressToPrefixedColumns } from "@/lib/address.js";
import { clientsService } from "@/features/clients/index.js";
import { recordInvoiceEvent } from "@/features/events/emitter.js";
import { partitionByExistence } from "@/lib/batch.js";
import { invoicesRepository, type InvoiceWithRelations } from "./repository.js";
import { buildItemRows, sumItems } from "./items.js";
import { toInvoiceDto } from "./mapper.js";
import type {
	InvoiceCreateInput,
	InvoiceListQuery,
	InvoiceUpdateInput,
} from "./schemas.js";

const loadOrThrow = (id: string): InvoiceWithRelations => {
	const rec = invoicesRepository.byId(id);
	if (!rec)
		throw new HttpError(
			404,
			"invoice_not_found",
			`Invoice ${id} not found`,
		);
	return rec;
};

const resolveClientId = (input: InvoiceCreateInput): string => {
	if (input.clientId) {
		const existing = clientsService.findById(input.clientId);
		if (!existing)
			throw new HttpError(
				400,
				"invalid_client",
				`Client ${input.clientId} not found`,
				{ field: "clientId" },
			);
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
			throw new HttpError(
				400,
				"invalid_date_range",
				"paymentDue must be on or after createdAt",
				{ createdAt: nextCreated, paymentDue: nextDue },
			);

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
			throw new HttpError(
				409,
				"invoice_already_paid",
				`Invoice ${id} is already marked paid`,
			);
		if (current.invoice.status === "draft")
			throw new HttpError(
				409,
				"invoice_not_payable",
				`Invoice ${id} is a draft - send/finalize it before marking paid`,
				{ storedStatus: current.invoice.status },
			);
		invoicesRepository.update(id, { status: "paid" });
		const dto = this.getOrThrow(id);
		recordInvoiceEvent("payment_received", dto);
		return dto;
	},

	delete(id: string) {
		const ok = invoicesRepository.delete(id);
		if (!ok)
			throw new HttpError(
				404,
				"invoice_not_found",
				`Invoice ${id} not found`,
			);
	},

	batchSetArchived(ids: string[], archived: boolean) {
		const existing = invoicesRepository.existingIds(ids);
		const { found, missing } = partitionByExistence(ids, existing);
		invoicesRepository.setArchivedMany(found, archived);
		return {
			updated: found,
			failed: missing.map((id) => ({ id, reason: "not_found" as const })),
		};
	},

	batchDelete(ids: string[]) {
		const existing = invoicesRepository.existingIds(ids);
		const { found, missing } = partitionByExistence(ids, existing);
		invoicesRepository.deleteMany(found);
		return {
			updated: found,
			failed: missing.map((id) => ({ id, reason: "not_found" as const })),
		};
	},
};
