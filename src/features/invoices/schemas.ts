import { z } from "zod";

export const invoiceStatusSchema = z.enum([
	"paid",
	"pending",
	"overdue",
	"draft",
]);
export type InvoiceStatus = z.infer<typeof invoiceStatusSchema>;

export const addressSchema = z.object({
	street: z.string().optional().nullable(),
	city: z.string().optional().nullable(),
	postCode: z.string().optional().nullable(),
	country: z.string().optional().nullable(),
});
export type Address = z.infer<typeof addressSchema>;

export const itemSchema = z.object({
	name: z.string().min(1),
	quantity: z.number().int().positive(),
	price: z.number().nonnegative(),
});

export const invoiceCreateSchema = z
	.object({
		clientId: z.string().min(1).optional(),
		client: z
			.object({
				name: z.string().min(1),
				email: z.string().email().optional().nullable(),
				address: addressSchema.optional(),
			})
			.optional(),
		description: z.string().min(1),
		status: invoiceStatusSchema.default("draft"),
		paymentTerms: z.number().int().nonnegative(),
		createdAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
		paymentDue: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
		senderAddress: addressSchema.optional(),
		items: z.array(itemSchema).min(1),
	})
	.refine((v) => v.clientId || v.client, {
		message: "Either clientId or client must be provided",
	});

export const invoiceUpdateSchema = invoiceCreateSchema.innerType().partial();

export const invoiceListQuerySchema = z.object({
	q: z.string().optional(),
	status: z
		.union([invoiceStatusSchema, z.array(invoiceStatusSchema)])
		.optional()
		.transform((v) => (v == null ? undefined : Array.isArray(v) ? v : [v])),
	from: z
		.string()
		.regex(/^\d{4}-\d{2}-\d{2}$/)
		.optional(),
	to: z
		.string()
		.regex(/^\d{4}-\d{2}-\d{2}$/)
		.optional(),
	sort: z
		.enum(["newest", "oldest", "amount-desc", "amount-asc", "due"])
		.default("newest"),
	limit: z.coerce.number().int().min(1).max(200).default(50),
	offset: z.coerce.number().int().nonnegative().default(0),
});
export type InvoiceListQuery = z.infer<typeof invoiceListQuerySchema>;

export type InvoiceCreateInput = z.infer<typeof invoiceCreateSchema>;
export type InvoiceUpdateInput = z.infer<typeof invoiceUpdateSchema>;
