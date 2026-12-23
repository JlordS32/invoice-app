import { z } from "zod";
import { clientListSchema } from "@/features/clients";
import { INVOICE_SORTS, invoiceListSchema } from "@/features/invoices";
import { day } from "@/utils/validation";

const page = { limit: true, offset: true } as const;
const everyRow = { limit: Number.MAX_SAFE_INTEGER, offset: 0 };

export const invoiceExportSchema = invoiceListSchema
	.omit(page)
	.extend({
		sort: z
			.enum(INVOICE_SORTS, `sort must be one of: ${INVOICE_SORTS.join(", ")}.`)
			.default("oldest"),
	})
	.transform((filter) => ({ ...filter, ...everyRow }));

export const clientExportSchema = clientListSchema
	.omit(page)
	.transform((filter) => ({ ...filter, ...everyRow }));

export const paymentExportSchema = z.object({
	from: day("from").optional(),
	to: day("to").optional(),
});
