import { z } from "zod";

export const validateCardSchema = z.object({
  number: z.string().min(1, "Card number is required"),
  cvv: z.string().optional(),
  expiryMonth: z.union([z.string(), z.number()]).optional(),
  expiryYear: z.union([z.string(), z.number()]).optional(),
  postalCode: z.string().optional(),
  cardholderName: z.string().optional(),
});

export type ValidateCardInput = z.infer<typeof validateCardSchema>;
