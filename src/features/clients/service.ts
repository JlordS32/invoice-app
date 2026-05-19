import { HttpError } from "@/middleware/error-handler.js";
import { generateClientId } from "@/lib/id.js";
import { clientsRepository } from "./repository.js";
import type {
	ClientCreateInput,
	ClientListQuery,
	ClientUpdateInput,
} from "./schemas.js";

const toDto = (row: ReturnType<typeof clientsRepository.byId>) =>
	row && {
		id: row.id,
		name: row.name,
		email: row.email,
		address: {
			street: row.street,
			city: row.city,
			postCode: row.postCode,
			country: row.country,
		},
		createdAt: row.createdAt,
	};

export const clientsService = {
	list(q: ClientListQuery) {
		const { rows, total } = clientsRepository.list(q);
		return {
			data: rows.map(toDto),
			total,
			limit: q.limit,
			offset: q.offset,
		};
	},

	getOrThrow(id: string) {
		const dto = toDto(clientsRepository.byId(id));
		if (!dto)
			throw new HttpError(
				404,
				"client_not_found",
				`Client ${id} not found`,
			);
		return dto;
	},

	create(input: ClientCreateInput) {
		const id = generateClientId();
		const row = clientsRepository.insert({
			id,
			name: input.name,
			email: input.email ?? null,
			street: input.address?.street ?? null,
			city: input.address?.city ?? null,
			postCode: input.address?.postCode ?? null,
			country: input.address?.country ?? null,
		});
		return toDto(row)!;
	},

	update(id: string, patch: ClientUpdateInput) {
		this.getOrThrow(id);
		const row = clientsRepository.update(id, {
			name: patch.name,
			email: patch.email ?? undefined,
			street: patch.address?.street ?? undefined,
			city: patch.address?.city ?? undefined,
			postCode: patch.address?.postCode ?? undefined,
			country: patch.address?.country ?? undefined,
		});
		return toDto(row)!;
	},
};
