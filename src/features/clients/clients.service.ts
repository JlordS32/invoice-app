import { generateClientId } from "@/utils/id.js";
import { errors } from "@/utils/errors.js";
import {
	addressFromColumns,
	addressToColumns,
	type Address,
} from "@/utils/address.js";
import { runBatch } from "@/utils/batch.js";
import { classifyDbError } from "@/utils/db-errors.js";
import { clientsRepository } from "./clients.repository.js";
import type {
	ClientCreateInput,
	ClientListQuery,
	ClientUpdateInput,
} from "./clients.validation.js";
import type { ClientRow } from "@/db/schema.js";

export interface ClientDto {
	id: string;
	name: string;
	email: string | null;
	address: Address;
	archived: boolean;
	createdAt: number;
}

const toDto = (row: ClientRow | undefined): ClientDto | undefined =>
	row && {
		id: row.id,
		name: row.name,
		email: row.email,
		address: addressFromColumns(row),
		archived: row.archived,
		createdAt: row.createdAt,
	};

export const clientsService = {
	list(q: ClientListQuery) {
		const { rows, total } = clientsRepository.list(q);
		return {
			data: rows.map((r) => toDto(r)!),
			total,
			limit: q.limit,
			offset: q.offset,
		};
	},

	findById(id: string): ClientDto | undefined {
		return toDto(clientsRepository.byId(id));
	},

	exists(id: string): boolean {
		return clientsRepository.byId(id) !== undefined;
	},

	getOrThrow(id: string): ClientDto {
		const dto = this.findById(id);
		if (!dto) throw errors.clientNotFound(id);
		return dto;
	},

	create(input: ClientCreateInput): ClientDto {
		const id = generateClientId();
		const row = clientsRepository.insert({
			id,
			name: input.name,
			email: input.email ?? null,
			...addressToColumns(input.address),
		});
		return toDto(row)!;
	},

	update(id: string, patch: ClientUpdateInput): ClientDto {
		this.getOrThrow(id);
		const updates: Record<string, unknown> = {};
		if (patch.name !== undefined) updates.name = patch.name;
		if (patch.email !== undefined) updates.email = patch.email;
		if (patch.archived !== undefined) updates.archived = patch.archived;
		if (patch.address)
			Object.assign(updates, addressToColumns(patch.address));
		const row = clientsRepository.update(id, updates);
		return toDto(row)!;
	},

	delete(id: string): void {
		this.getOrThrow(id);
		try {
			const ok = clientsRepository.delete(id);
			if (!ok) throw errors.clientNotFound(id);
		} catch (err) {
			if (classifyDbError(err) === "conflict")
				throw errors.clientInUse(id);
			throw err;
		}
	},

	// Batch operations call the single-id service methods so business rules
	// (existence checks, FK-conflict mapping) stay in one place. runBatch
	// catches each thrown HttpError + classifies it per id.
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
