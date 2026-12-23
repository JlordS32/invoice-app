import { PAYMENT_METHODS } from "@shared/contract";
import { z } from "zod";
import { amount, day, optionalText, version } from "@/utils/validation";

export const paymentInputSchema = z.strictObject({
	amount: amount("Amount").positive("Amount must be more than zero."),
	date: day("Date"),
	method: z.enum(PAYMENT_METHODS, "Pick how it was paid."),
	note: optionalText("Note", 500).optional(),
	version,
});

export type PaymentFields = z.output<typeof paymentInputSchema>;
