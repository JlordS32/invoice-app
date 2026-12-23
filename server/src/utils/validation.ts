import { z } from "zod";
import { isCalendarDay } from "./calendar";
import { decimalsOf } from "./money";

const MAX_AMOUNT = 10_000_000;
const MAX_QUANTITY = 100_000;
const MAX_TERMS_DAYS = 365;
const MAX_ITEMS = 100;
const MAX_LIST_LIMIT = 1_000;
const MAX_ID_LENGTH = 64;
const EMAIL_LENGTH = 254;
export const NOTES_LENGTH = 5_000;

const LINE_BREAK = /[\r\n\0]/;

export const text = (label: string, max: number) =>
	z
		.string(`${label} is required.`)
		.trim()
		.min(1, `${label} is required.`)
		.max(max, `${label} must be ${max} characters or fewer.`)
		.refine((v) => !LINE_BREAK.test(v), `${label} must be on one line.`);

export const looseText = (label: string, max: number) =>
	z
		.string(`${label} must be text.`)
		.trim()
		.max(max, `${label} must be ${max} characters or fewer.`);

const emptyToNull = (value: string | null) => value || null;

export const optionalText = (label: string, max: number) =>
	looseText(label, max).nullable().transform(emptyToNull);

const emailShape = z.email();
export const isEmail = (value: string): boolean =>
	value.length <= EMAIL_LENGTH && emailShape.safeParse(value).success;

export const optionalEmail = (label: string) =>
	looseText(label, EMAIL_LENGTH)
		.nullable()
		.transform(emptyToNull)
		.refine((v) => v === null || isEmail(v), `${label} looks invalid.`);

export const day = (label: string) =>
	z
		.string(`${label} is required.`)
		.refine(isCalendarDay, `${label} must be a real date (YYYY-MM-DD).`);

const maxDecimals = (label: string, places: number) =>
	[
		(v: number) => decimalsOf(v) <= places,
		`${label} can have at most ${places} decimals.`,
	] as const;

const number = (label: string) =>
	z.number({
		error: (issue) =>
			issue.input === undefined ? `${label} is required.` : `${label} must be a number.`,
	});

export const amount = (label: string) =>
	number(label)
		.min(-MAX_AMOUNT, `${label} is too large.`)
		.max(MAX_AMOUNT, `${label} is too large.`)
		.refine(...maxDecimals(label, 2));

export const percent = (label: string) =>
	number(label)
		.min(0, `${label} can't be negative.`)
		.max(100, `${label} can't be more than 100.`)
		.refine(...maxDecimals(label, 3));

export const paymentTerms = number("Payment terms")
	.int("Payment terms must be a whole number of days.")
	.nonnegative("Payment terms can't be negative.")
	.max(MAX_TERMS_DAYS, `Payment terms can't be more than ${MAX_TERMS_DAYS} days.`);

const lineItem = z.strictObject({
	name: text("Item name", 500),
	quantity: number("Quantity")
		.positive("Quantity must be more than zero.")
		.max(MAX_QUANTITY, "Quantity is too large.")
		.refine(...maxDecimals("Quantity", 3)),
	price: amount("Price"),
});

export const lineItems = z
	.array(z.unknown(), "Add at least one line.")
	.min(1, "Add at least one line.")
	.max(MAX_ITEMS, `An invoice can have at most ${MAX_ITEMS} lines.`)
	.pipe(z.array(lineItem));

export const version = number("Version")
	.int("Version must be a whole number.")
	.positive("Version must be at least 1.");

export const id = (label: string) => text(label, MAX_ID_LENGTH);

export const search = z
	.string()
	.trim()
	.max(200, "That search is too long.")
	.transform((v) => v || undefined)
	.optional();

export const archivedFilter = z
	.enum(["true", "false", "all"], "archived must be true, false or all.")
	.default("all")
	.transform((v) => (v === "all" ? undefined : v === "true"));

export const paging = (max = MAX_LIST_LIMIT, fallback = 100) => ({
	limit: z.coerce
		.number("limit must be a number.")
		.int("limit must be a whole number.")
		.min(1, "limit must be at least 1.")
		.max(max, `limit can't be more than ${max}.`)
		.default(fallback),
	offset: z.coerce
		.number("offset must be a number.")
		.int("offset must be a whole number.")
		.nonnegative("offset can't be negative.")
		.default(0),
});

