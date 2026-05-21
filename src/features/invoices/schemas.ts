import { z } from "zod";

export const invoiceStatusSchema = z.enum([
	"paid",
	"pending",
	"overdue",
	"draft",
]);
export type InvoiceStatus = z.infer<typeof invoiceStatusSchema>;

export const storedInvoiceStatusSchema = z.enum(["paid", "pending", "draft"]);
export type StoredInvoiceStatus = z.infer<typeof storedInvoiceStatusSchema>;

const trimmedString = (min = 1, max = 1000) =>
	z.string().trim().min(min).max(max);

const isoDateSchema = z
	.string()
	.regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD");

export const addressSchema = z.object({
	street: trimmedString(1, 200).optional().nullable(),
	city: trimmedString(1, 100).optional().nullable(),
	postCode: trimmedString(1, 20).optional().nullable(),
	country: trimmedString(1, 100).optional().nullable(),
});
export type Address = z.infer<typeof addressSchema>;

export const itemSchema = z.object({
	name: trimmedString(1, 200),
	quantity: z.number().int().positive().max(100000),
	price: z.number().nonnegative().max(10_000_000),
});

const invoiceBaseSchema = z.object({
	clientId: trimmedString(1, 64).optional(),
	client: z
		.object({
			name: trimmedString(1, 200),
			email: z.string().trim().email().max(254).optional().nullable(),
			address: addressSchema.optional(),
		})
		.optional(),
	description: trimmedString(1, 500),
	status: storedInvoiceStatusSchema.default("draft"),
	paymentTerms: z.number().int().nonnegative().max(365),
	createdAt: isoDateSchema,
	paymentDue: isoDateSchema,
	senderAddress: addressSchema.optional(),
	items: z.array(itemSchema).min(1).max(100),
	archived: z.boolean().optional(),
});

const dateOrder = (createdAt?: string, paymentDue?: string) =>
	!createdAt || !paymentDue || createdAt <= paymentDue;

export const invoiceCreateSchema = invoiceBaseSchema
	.refine((v) => v.clientId || v.client, {
		message: "Either clientId or client must be provided",
		path: ["clientId"],
	})
	.refine((v) => !(v.clientId && v.client), {
		message: "Provide either clientId or client, not both",
		path: ["client"],
	})
	.refine((v) => dateOrder(v.createdAt, v.paymentDue), {
		message: "paymentDue must be on or after createdAt",
		path: ["paymentDue"],
	});

// PATCH intentionally excludes `status` + `clientId`/`client`. Status
// transitions go through POST /:id/mark-paid so the state-machine guards
// (already-paid, draft-not-payable) live in one place. Client reassignment
// is also disallowed - use the clients endpoints.
export const invoiceUpdateSchema = invoiceBaseSchema
	.omit({ status: true, clientId: true, client: true })
	.partial()
	.strict()
	.refine((v) => dateOrder(v.createdAt, v.paymentDue), {
		message: "paymentDue must be on or after createdAt",
		path: ["paymentDue"],
	});

export const archivedFilterSchema = z
	.enum(["true", "false", "all"])
	.default("all")
	.transform((v) =>
		v === "true" ? true : v === "false" ? false : undefined,
	);

export const invoiceListQuerySchema = z.object({
	q: trimmedString(1, 200).optional(),
	status: z
		.union([invoiceStatusSchema, z.array(invoiceStatusSchema)])
		.optional()
		.transform((v) => (v == null ? undefined : Array.isArray(v) ? v : [v])),
	from: isoDateSchema.optional(),
	to: isoDateSchema.optional(),
	archived: archivedFilterSchema,
	sort: z
		.enum(["newest", "oldest", "amount-desc", "amount-asc", "due"])
		.default("newest"),
	limit: z.coerce.number().int().min(1).max(200).default(50),
	offset: z.coerce.number().int().nonnegative().default(0),
});
export type InvoiceListQuery = z.infer<typeof invoiceListQuerySchema>;

// Max enforced manually in service/route layer so we can return the precise
// `batch_too_large` error shape the frontend expects.
export const BATCH_MAX = 100;
export const batchIdsSchema = z.object({
	ids: z.array(trimmedString(1, 64)).min(1),
});
export type BatchIdsInput = z.infer<typeof batchIdsSchema>;

export type InvoiceCreateInput = z.infer<typeof invoiceCreateSchema>;
export type InvoiceUpdateInput = z.infer<typeof invoiceUpdateSchema>;
