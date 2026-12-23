import type { Address } from "@shared/contract";
import { z } from "zod";
import { optionalText } from "./validation";

export const addressInput = z.strictObject({
	street: optionalText("Street", 200).optional(),
	city: optionalText("City", 100).optional(),
	postCode: optionalText("Postcode", 40).optional(),
	country: optionalText("Country", 100).optional(),
});

export const addressOf = (row: Address): Address => ({
	street: row.street,
	city: row.city,
	postCode: row.postCode,
	country: row.country,
});
