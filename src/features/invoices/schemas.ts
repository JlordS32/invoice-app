import { z } from "zod";

export const invoiceStatusSchema = z.enum([
	"paid",
	"pending",
	"overdue",
	"draft",
]);
export type InvoiceStatus = z.infer<typeof invoiceStatusSchema>;

export const storedInvoiceStatusSchema = z.enum(["paid", "pending", "draft"], {
	errorMap: () => ({
		message: "Status must be one of: paid, pending, draft.",
	}),
});
export type StoredInvoiceStatus = z.infer<typeof storedInvoiceStatusSchema>;

const trimmed = (label: string, min = 1, max = 1000) =>
	z
		.string({ required_error: `${label} is required.` })
		.trim()
		.min(min, `${label} is required.`)
		.max(max, `${label} must be ${max} characters or fewer.`);

const isoDateSchema = (label: string) =>
	z
		.string({ required_error: `${label} is required.` })
		.regex(/^\d{4}-\d{2}-\d{2}$/, `${label} must be a date (YYYY-MM-DD).`);

export const addressSchema = z.object({
	street: trimmed("Street", 1, 200).optional().nullable(),
	city: trimmed("City", 1, 100).optional().nullable(),
	postCode: trimmed("Postcode", 1, 20).optional().nullable(),
	country: trimmed("Country", 1, 100).optional().nullable(),
});
export type Address = z.infer<typeof addressSchema>;

export const itemSchema = z.object({
	name: trimmed("Item name", 1, 200),
	quantity: z
		.number({
			required_error: "Quantity is required.",
			invalid_type_error: "Quantity must be a number.",
		})
		.int("Quantity must be a whole number.")
		.positive("Quantity must be greater than zero.")
		.max(100000, "Quantity is too large."),
	price: z
		.number({
			required_error: "Price is required.",
			invalid_type_error: "Price must be a number.",
		})
		.nonnegative("Price can't be negative.")
		.max(10_000_000, "Price is too large."),
});

const invoiceBaseSchema = z.object({
	clientId: trimmed("Client", 1, 64).optional(),
	client: z
		.object({
			name: trimmed("Client name", 1, 200),
			email: z
				.string()
				.trim()
				.email("Client email looks invalid.")
				.max(254, "Client email is too long.")
				.optional()
				.nullable(),
			address: addressSchema.optional(),
		})
		.optional(),
	description: trimmed("Description", 1, 500),
	status: storedInvoiceStatusSchema.default("draft"),
	paymentTerms: z
		.number({
			required_error: "Payment terms are required.",
			invalid_type_error: "Payment terms must be a number.",
		})
		.int("Payment terms must be a whole number of days.")
		.nonnegative("Payment terms can't be negative.")
		.max(365, "Payment terms can't exceed 365 days."),
	createdAt: isoDateSchema("Issue date"),
	paymentDue: isoDateSchema("Payment due date"),
	senderAddress: addressSchema.optional(),
	items: z
		.array(itemSchema, { required_error: "At least one item is required." })
		.min(1, "Add at least one line item.")
		.max(100, "Too many line items (max 100)."),
	archived: z.boolean().optional(),
});

const dateOrder = (createdAt?: string, paymentDue?: string) =>
	!createdAt || !paymentDue || createdAt <= paymentDue;

export const invoiceCreateSchema = invoiceBaseSchema
	.refine((v) => v.clientId || v.client, {
		message: "Pick an existing client or fill in client details.",
		path: ["clientId"],
	})
	.refine((v) => !(v.clientId && v.client), {
		message:
			"Pass either an existing clientId or inline client details - not both.",
		path: ["client"],
	})
	.refine((v) => dateOrder(v.createdAt, v.paymentDue), {
		message: "Payment due date must be on or after the issue date.",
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
		message: "Payment due date must be on or after the issue date.",
		path: ["paymentDue"],
	});

export const archivedFilterSchema = z
	.enum(["true", "false", "all"], {
		errorMap: () => ({
			message: "archived must be one of: true, false, all.",
		}),
	})
	.default("all")
	.transform((v) =>
		v === "true" ? true : v === "false" ? false : undefined,
	);

export const invoiceListQuerySchema = z.object({
	q: trimmed("Search", 1, 200).optional(),
	status: z
		.union([invoiceStatusSchema, z.array(invoiceStatusSchema)])
		.optional()
		.transform((v) => (v == null ? undefined : Array.isArray(v) ? v : [v])),
	from: isoDateSchema("Date from").optional(),
	to: isoDateSchema("Date to").optional(),
	archived: archivedFilterSchema,
	sort: z
		.enum(["newest", "oldest", "amount-desc", "amount-asc", "due"])
		.default("newest"),
	limit: z.coerce
		.number()
		.int()
		.min(1, "limit must be at least 1.")
		.max(200, "limit can't exceed 200.")
		.default(50),
	offset: z.coerce
		.number()
		.int()
		.nonnegative("offset can't be negative.")
		.default(0),
});
export type InvoiceListQuery = z.infer<typeof invoiceListQuerySchema>;

// Max enforced manually in service/route layer so we can return the precise
// `batch_too_large` error shape the frontend expects.
export const BATCH_MAX = 100;
export const batchIdsSchema = z.object({
	ids: z
		.array(trimmed("Id", 1, 64), {
			required_error: "ids is required.",
		})
		.min(1, "Select at least one item."),
});
export type BatchIdsInput = z.infer<typeof batchIdsSchema>;

export type InvoiceCreateInput = z.infer<typeof invoiceCreateSchema>;
export type InvoiceUpdateInput = z.infer<typeof invoiceUpdateSchema>;
