import { z } from "zod";
import { clientInputSchema } from "@/features/clients";
import {
	archivedFilter,
	day,
	id,
	isEmail,
	lineItems,
	looseText,
	NOTES_LENGTH,
	optionalText,
	paging,
	paymentTerms,
	percent,
	search,
	text,
	version,
} from "@/utils/validation";

const STATUSES = ["draft", "pending", "partial", "overdue", "paid", "void"] as const;
export const INVOICE_SORTS = ["newest", "oldest", "amount-desc", "amount-asc", "due"] as const;
const MAX_RECIPIENTS = 10;

const fields = z.strictObject({
	clientId: id("Client").optional(),
	client: clientInputSchema.optional(),
	description: text("Description", 500),
	createdAt: day("Issue date"),
	paymentDue: day("Due date"),
	paymentTerms,
	taxRate: percent("Tax rate").optional(),
	discountPercent: percent("Discount").optional(),
	notes: optionalText("Notes", NOTES_LENGTH).optional(),
	items: lineItems,
	markSent: z.boolean("Marked as sent must be true or false.").optional(),
});

const inOrder = (v: { createdAt?: string; paymentDue?: string }) =>
	!v.createdAt || !v.paymentDue || v.createdAt <= v.paymentDue;

const dateOrderIssue = {
	message: "Due date can't be before the issue date.",
	path: ["paymentDue"],
};

export const invoiceInputSchema = fields
	.refine((v) => v.clientId || v.client, {
		message: "Pick a client or fill in a new one.",
		path: ["clientId"],
	})
	.refine((v) => !(v.clientId && v.client), {
		message: "Pick a client or fill in a new one, not both.",
		path: ["client"],
	})
	.refine(inOrder, dateOrderIssue);

export const invoicePatchSchema = fields
	.omit({ client: true, markSent: true })
	.extend({ archived: z.boolean("Archived must be true or false.") })
	.partial()
	.extend({ version })
	.refine(inOrder, dateOrderIssue);

const asList = (value: unknown) =>
	value === undefined || Array.isArray(value) ? value : [value];

export const invoiceListSchema = z.object({
	q: search,
	status: z.preprocess(
		asList,
		z
			.array(z.enum(STATUSES, `status must be one of: ${STATUSES.join(", ")}.`))
			.max(STATUSES.length * 2)
			.optional(),
	),
	clientId: id("Client").optional(),
	from: day("from").optional(),
	to: day("to").optional(),
	archived: archivedFilter,
	sort: z.enum(INVOICE_SORTS, `sort must be one of: ${INVOICE_SORTS.join(", ")}.`).default("newest"),
	...paging(),
});

const recipients = (label: string) =>
	looseText(label, 2_000)
		.transform((v) => v.split(",").map((part) => part.trim()).filter(Boolean))
		.refine((list) => list.every(isEmail), `${label} looks invalid.`)
		.refine((list) => list.length <= MAX_RECIPIENTS, `Use at most ${MAX_RECIPIENTS} addresses.`);

export const emailInputSchema = z.strictObject({
	to: recipients("To").refine((list) => list.length > 0, "Add an email address."),
	cc: recipients("Cc").optional(),
	subject: text("Subject", 300),
	body: looseText("Message", 20_000).min(1, "Write a message."),
	attachPdf: z.boolean("Attach PDF must be true or false."),
	version,
});

export const versionInputSchema = z.strictObject({ version });

export type InvoiceFields = z.output<typeof invoiceInputSchema>;
export type InvoiceChange = z.output<typeof invoicePatchSchema>;
export type InvoiceFilter = z.output<typeof invoiceListSchema>;
export type EmailFields = z.output<typeof emailInputSchema>;
