import { FREQUENCIES } from "@shared/contract";
import { z } from "zod";
import {
	day,
	id,
	lineItems,
	NOTES_LENGTH,
	optionalText,
	paymentTerms,
	percent,
	text,
	version,
} from "@/utils/validation";

export const recurringInputSchema = z.strictObject({
	clientId: id("Client"),
	description: text("Description", 500),
	notes: optionalText("Notes", NOTES_LENGTH).default(null),
	frequency: z.enum(FREQUENCIES, "Pick how often it repeats."),
	nextDate: day("Next date"),
	endDate: day("End date").nullable().default(null),
	active: z.boolean("Active must be true or false.").default(true),
	paymentTerms,
	taxRate: percent("Tax rate"),
	discountPercent: percent("Discount"),
	items: lineItems,
});

export const recurringPatchSchema = z
	.strictObject({
		...recurringInputSchema.shape,
		notes: optionalText("Notes", NOTES_LENGTH),
		endDate: day("End date").nullable(),
		active: z.boolean("Active must be true or false."),
	})
	.partial()
	.extend({ version });

export type RecurringFields = z.output<typeof recurringInputSchema>;
export type RecurringChange = z.output<typeof recurringPatchSchema>;
