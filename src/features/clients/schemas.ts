import { z } from "zod";
import {
	addressSchema,
	archivedFilterSchema,
} from "@/features/invoices/schemas.js";

export const clientCreateSchema = z.object({
	name: z.string().trim().min(1).max(200),
	email: z.string().trim().email().max(254).optional().nullable(),
	address: addressSchema.optional(),
});

export const clientUpdateSchema = clientCreateSchema
	.extend({ archived: z.boolean().optional() })
	.partial()
	.strict();

export const clientListQuerySchema = z.object({
	q: z.string().trim().min(1).max(200).optional(),
	archived: archivedFilterSchema,
	limit: z.coerce.number().int().min(1).max(200).default(100),
	offset: z.coerce.number().int().nonnegative().default(0),
});

export type ClientCreateInput = z.infer<typeof clientCreateSchema>;
export type ClientUpdateInput = z.infer<typeof clientUpdateSchema>;
export type ClientListQuery = z.infer<typeof clientListQuerySchema>;
