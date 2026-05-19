import { z } from "zod";

export const eventTypeSchema = z.enum([
	"invoice_sent",
	"invoice_paid",
	"invoice_overdue",
	"payment_received",
]);
export type EventType = z.infer<typeof eventTypeSchema>;

export const eventCreateSchema = z.object({
	type: eventTypeSchema,
	invoiceId: z.string().min(1).optional().nullable(),
	clientId: z.string().min(1).optional().nullable(),
	amount: z.number().nonnegative().optional().nullable(),
	message: z.string().max(500).optional().nullable(),
});

export const eventListQuerySchema = z.object({
	type: eventTypeSchema.optional(),
	limit: z.coerce.number().int().min(1).max(100).default(20),
	offset: z.coerce.number().int().nonnegative().default(0),
});

export type EventCreateInput = z.infer<typeof eventCreateSchema>;
export type EventListQuery = z.infer<typeof eventListQuerySchema>;
