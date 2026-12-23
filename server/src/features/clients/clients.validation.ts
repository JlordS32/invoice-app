import { z } from "zod";
import {
	addressSchema,
	archivedFilterSchema,
} from "@/features/invoices/invoices.validation.js";

export const clientCreateSchema = z.object({
	name: z
		.string({ required_error: "Name is required." })
		.trim()
		.min(1, "Name is required.")
		.max(200, "Name must be 200 characters or fewer."),
	email: z
		.string()
		.trim()
		.email("Email looks invalid.")
		.max(254, "Email is too long.")
		.optional()
		.nullable(),
	address: addressSchema.optional(),
});

export const clientUpdateSchema = clientCreateSchema
	.extend({ archived: z.boolean().optional() })
	.partial()
	.strict();

export const clientListQuerySchema = z.object({
	q: z.string().trim().min(1).max(200).optional(),
	archived: archivedFilterSchema,
	limit: z.coerce
		.number()
		.int()
		.min(1, "limit must be at least 1.")
		.max(200, "limit can't exceed 200.")
		.default(100),
	offset: z.coerce
		.number()
		.int()
		.nonnegative("offset can't be negative.")
		.default(0),
});

export type ClientCreateInput = z.infer<typeof clientCreateSchema>;
export type ClientUpdateInput = z.infer<typeof clientUpdateSchema>;
export type ClientListQuery = z.infer<typeof clientListQuerySchema>;
