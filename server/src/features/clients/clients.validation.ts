import { z } from "zod";
import { addressInput } from "@/utils/address";
import {
	archivedFilter,
	NOTES_LENGTH,
	optionalEmail,
	optionalText,
	paging,
	search,
	text,
} from "@/utils/validation";

export const clientInputSchema = z.object({
	name: text("Name", 200),
	email: optionalEmail("Email").optional(),
	phone: optionalText("Phone", 50).optional(),
	taxId: optionalText("Tax number", 50).optional(),
	notes: optionalText("Notes", NOTES_LENGTH).optional(),
	address: addressInput.optional(),
});

export const clientPatchSchema = clientInputSchema
	.extend({ archived: z.boolean("Archived must be true or false.") })
	.partial()
	.strict();

export const clientListSchema = z.object({
	q: search,
	archived: archivedFilter,
	...paging(),
});

export type ClientFields = z.output<typeof clientInputSchema>;
export type ClientChange = z.output<typeof clientPatchSchema>;
export type ClientFilter = z.output<typeof clientListSchema>;
