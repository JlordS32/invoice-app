import type { Address, Party, Sender } from "@shared/contract";
import type Database from "better-sqlite3";
import { z } from "zod";
import type { StoredItem } from "@/db/schema";

const optional = z.string().nullable();

const address: z.ZodType<Address> = z.object({
	street: optional,
	city: optional,
	postCode: optional,
	country: optional,
});

const partyFields = { name: z.string(), email: optional, phone: optional, taxId: optional, address };
const party: z.ZodType<Party> = z.object(partyFields);
const sender: z.ZodType<Sender> = z.object({
	...partyFields,
	legalName: optional,
	website: optional,
});

const items: z.ZodType<StoredItem[]> = z.array(
	z.object({ name: z.string(), quantity: z.number(), price: z.int() }),
);

const COLUMNS = [
	{ table: "invoices", column: "client_snapshot", schema: party },
	{ table: "invoices", column: "sender_snapshot", schema: sender },
	{ table: "recurring", column: "items", schema: items },
];

const fits = (schema: z.ZodType, stored: unknown): boolean => {
	try {
		return schema.safeParse(JSON.parse(String(stored))).success;
	} catch {
		return false;
	}
};

export const hasGoodRecords = (sqlite: Database.Database): boolean =>
	COLUMNS.every(({ table, column, schema }) =>
		sqlite
			.prepare(`select ${column} from ${table} where ${column} is not null`)
			.pluck()
			.all()
			.every((stored) => fits(schema, stored)),
	);
