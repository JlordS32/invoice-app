import { z } from "zod";
import { addressSchema } from "@/features/invoices/schemas.js";

export const clientCreateSchema = z.object({
  name: z.string().min(1),
  email: z.string().email().optional().nullable(),
  address: addressSchema.optional(),
});

export const clientUpdateSchema = clientCreateSchema.partial();

export const clientListQuerySchema = z.object({
  q: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(200).default(100),
  offset: z.coerce.number().int().nonnegative().default(0),
});

export type ClientCreateInput = z.infer<typeof clientCreateSchema>;
export type ClientUpdateInput = z.infer<typeof clientUpdateSchema>;
export type ClientListQuery = z.infer<typeof clientListQuerySchema>;
