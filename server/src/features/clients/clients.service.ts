import type { ClientDto, Page, Party } from "@shared/contract";
import { inTransaction } from "@/db/client";
import type { ClientInsert, ClientRow } from "@/db/schema";
import { addressOf } from "@/utils/address";
import { clock } from "@/utils/clock";
import { errors } from "@/utils/errors";
import { newClientId } from "@/utils/id";
import { fromCents } from "@/utils/money";
import { clientsRepository, type ClientWithStats } from "./clients.repository";
import type { ClientChange, ClientFields, ClientFilter } from "./clients.validation";

export const partyOf = (client: ClientRow): Party => ({
	name: client.name,
	email: client.email,
	phone: client.phone,
	taxId: client.taxId,
	address: addressOf(client),
});

const toDto = ({ client, stats }: ClientWithStats): ClientDto => ({
	id: client.id,
	...partyOf(client),
	notes: client.notes,
	archived: client.archived,
	createdAt: client.createdAt,
	stats: {
		invoiceCount: stats.invoiceCount,
		invoiced: fromCents(stats.invoiced),
		collected: fromCents(stats.collected),
		outstanding: fromCents(stats.outstanding),
		lastInvoiceAt: stats.lastInvoiceAt,
	},
});

const columnsOf = ({ address, ...fields }: ClientChange): Partial<ClientInsert> => ({
	...fields,
	...address,
});

export const clientsService = {
	list(filter: ClientFilter): Page<ClientDto> {
		const { rows, total } = clientsRepository.list(filter);
		return { data: rows.map(toDto), total, limit: filter.limit, offset: filter.offset };
	},

	get(id: string): ClientDto {
		const found = clientsRepository.byIdWithStats(id);
		if (!found) throw errors.clientNotFound({ id });
		return toDto(found);
	},

	row(id: string): ClientRow {
		const found = clientsRepository.byId(id);
		if (!found) throw errors.invalidClient({ id, field: "clientId" });
		return found;
	},

	create(fields: ClientFields): ClientDto {
		return inTransaction(() => {
			const id = newClientId();
			clientsRepository.insert({
				...columnsOf(fields),
				id,
				name: fields.name,
				createdAt: clock.now(),
			});
			return this.get(id);
		});
	},

	update(id: string, change: ClientChange): ClientDto {
		return inTransaction(() => {
			this.get(id);
			const before = JSON.stringify(partyOf(this.row(id)));
			clientsRepository.update(id, columnsOf(change));
			if (JSON.stringify(partyOf(this.row(id))) !== before)
				clientsRepository.raiseDraftVersions(id);
			return this.get(id);
		});
	},

	delete(id: string): void {
		inTransaction(() => {
			this.get(id);
			if (clientsRepository.isInUse(id)) throw errors.clientInUse({ id });
			clientsRepository.delete(id);
		});
	},
};
