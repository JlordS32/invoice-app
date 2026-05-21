import { HttpError } from "@/middleware/error-handler.js";
import { generateClientId } from "@/lib/id.js";
import {
	addressFromColumns,
	addressToColumns,
	type Address,
} from "@/lib/address.js";
import { partitionByExistence } from "@/lib/batch.js";
import { clientsRepository } from "./repository.js";
import type {
	ClientCreateInput,
	ClientListQuery,
	ClientUpdateInput,
} from "./schemas.js";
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
		if (!dto)
			throw new HttpError(
				404,
				"client_not_found",
				`Client ${id} not found`,
			);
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

	batchSetArchived(ids: string[], archived: boolean) {
		const existing = clientsRepository.existingIds(ids);
		const { found, missing } = partitionByExistence(ids, existing);
		clientsRepository.setArchivedMany(found, archived);
		return {
			updated: found,
			failed: missing.map((id) => ({ id, reason: "not_found" as const })),
		};
	},

	batchDelete(ids: string[]) {
		const existing = clientsRepository.existingIds(ids);
		const { found, missing } = partitionByExistence(ids, existing);
		clientsRepository.deleteMany(found);
		return {
			updated: found,
			failed: missing.map((id) => ({ id, reason: "not_found" as const })),
		};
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
};
