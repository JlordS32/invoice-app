import { z } from "zod";

export const eventTypeSchema = z.enum(
	["invoice_sent", "invoice_paid", "invoice_overdue", "payment_received"],
	{
		errorMap: () => ({
			message:
				"Event type must be one of: invoice_sent, invoice_paid, invoice_overdue, payment_received.",
		}),
	},
);
export type EventType = z.infer<typeof eventTypeSchema>;

export const eventCreateSchema = z.object({
	type: eventTypeSchema,
	invoiceId: z
		.string()
		.min(1, "Invoice id can't be empty.")
		.optional()
		.nullable(),
	clientId: z
		.string()
		.min(1, "Client id can't be empty.")
		.optional()
		.nullable(),
	amount: z
		.number()
		.nonnegative("Amount can't be negative.")
		.optional()
		.nullable(),
	message: z
		.string()
		.max(500, "Message must be 500 characters or fewer.")
		.optional()
		.nullable(),
});

export const eventListQuerySchema = z.object({
	type: eventTypeSchema.optional(),
	invoiceId: z
		.string()
		.trim()
		.min(1, "invoiceId can't be empty.")
		.max(64)
		.optional(),
	clientId: z
		.string()
		.trim()
		.min(1, "clientId can't be empty.")
		.max(64)
		.optional(),
	limit: z.coerce
		.number()
		.int()
		.min(1, "limit must be at least 1.")
		.max(100, "limit can't exceed 100.")
		.default(20),
	offset: z.coerce
		.number()
		.int()
		.nonnegative("offset can't be negative.")
		.default(0),
});

export type EventCreateInput = z.infer<typeof eventCreateSchema>;
export type EventListQuery = z.infer<typeof eventListQuerySchema>;
