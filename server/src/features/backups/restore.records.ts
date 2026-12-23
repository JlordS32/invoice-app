import {
	CURRENCIES,
	FREQUENCIES,
	PAYMENT_METHODS,
	type Address,
	type Party,
	type Sender,
} from "@shared/contract";
import type Database from "better-sqlite3";
import { z } from "zod";
import type { StoredItem } from "@/db/schema";
import { isCalendarDay } from "@/utils/calendar";

const MAX_CENTS = 10_000_000_000_000;
const MAX_QUANTITY = 1_000_000_000;
const MAX_TERMS_DAYS = 36_500;
const LAST_DAY_OF_MONTH = 31;

const text = z.string();
const optional = text.nullable();
const day = text.refine(isCalendarDay);
const moment = z.int().nonnegative();
const cents = z.int().min(-MAX_CENTS).max(MAX_CENTS);
const percent = z.number().min(0).max(100);
const quantity = z.number().min(-MAX_QUANTITY).max(MAX_QUANTITY);
const terms = z.int().min(0).max(MAX_TERMS_DAYS);
const version = z.int().positive();

const json = <T>(schema: z.ZodType<T>) =>
	text.refine((stored) => {
		try {
			return schema.safeParse(JSON.parse(stored)).success;
		} catch {
			return false;
		}
	});

const address: z.ZodType<Address> = z.object({
	street: optional,
	city: optional,
	postCode: optional,
	country: optional,
});

const partyFields = { name: text, email: optional, phone: optional, taxId: optional, address };
const party: z.ZodType<Party> = z.object(partyFields);
const sender: z.ZodType<Sender> = z.object({ ...partyFields, legalName: optional, website: optional });
const items: z.ZodType<StoredItem[]> = z.array(z.object({ name: text, quantity, price: cents }));

const TABLES: Record<string, z.ZodType> = {
	clients: z.object({
		name: text,
		email: optional,
		phone: optional,
		tax_id: optional,
		notes: optional,
		street: optional,
		city: optional,
		post_code: optional,
		country: optional,
		created_at: moment,
	}),
	invoices: z.object({
		version,
		number: optional,
		description: text,
		payment_terms: terms,
		created_at: day,
		payment_due: day,
		currency: z.enum(CURRENCIES).nullable(),
		tax_label: optional,
		tax_rate: percent,
		discount_percent: percent,
		subtotal: cents,
		discount_amount: cents,
		deductions: cents,
		tax_amount: cents,
		total: cents,
		amount_paid: cents,
		notes: optional,
		client_snapshot: json(party).nullable(),
		sender_snapshot: json(sender).nullable(),
		sent_at: moment.nullable(),
		sent_on: day.nullable(),
		emailed_at: moment.nullable(),
		last_reminder_at: moment.nullable(),
		reminder_stage: z.int().nullable(),
		paid_on: day.nullable(),
		recurring_date: day.nullable(),
	}),
	invoice_items: z.object({ name: text, quantity, price: cents, total: cents }),
	payments: z.object({
		amount: cents.positive(),
		date: day,
		method: z.enum(PAYMENT_METHODS),
		note: optional,
		created_at: moment,
	}),
	recurring: z.object({
		version,
		description: text,
		notes: optional,
		frequency: z.enum(FREQUENCIES),
		next_date: day,
		anchor_day: z.int().min(1).max(LAST_DAY_OF_MONTH),
		end_date: day.nullable(),
		payment_terms: terms,
		tax_rate: percent,
		discount_percent: percent,
		items: json(items),
		total: cents,
		created_at: moment,
	}),
	events: z.object({ amount: cents.nullable(), message: optional, created_at: moment }),
};

export const hasGoodRecords = (sqlite: Database.Database): boolean =>
	Object.entries(TABLES).every(([table, schema]) => {
		for (const row of sqlite.prepare(`select * from ${table}`).iterate())
			if (!schema.safeParse(row).success) return false;
		return true;
	});
