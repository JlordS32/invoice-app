import { HttpError } from "@/middlewares/error-handler.js";

// Centralised error catalogue. Service code calls these instead of
// constructing HttpError inline so user-facing copy stays consistent and
// in one file.

export const errors = {
	invoiceNotFound: (id: string) =>
		new HttpError(404, "invoice_not_found", `Invoice ${id} not found`, {
			userMessage: "We couldn't find that invoice.",
			details: { id },
		}),

	clientNotFound: (id: string) =>
		new HttpError(404, "client_not_found", `Client ${id} not found`, {
			userMessage: "We couldn't find that client.",
			details: { id },
		}),

	invalidClient: (id: string, field: "clientId" | "invoiceId" = "clientId") =>
		new HttpError(400, "invalid_client", `Client ${id} not found`, {
			userMessage: "The selected client doesn't exist.",
			hint: "Pick an existing client or create a new one first.",
			details: { id, field },
		}),

	invalidInvoice: (id: string) =>
		new HttpError(400, "invalid_invoice", `Invoice ${id} not found`, {
			userMessage: "The referenced invoice doesn't exist.",
			details: { id, field: "invoiceId" },
		}),

	invoiceAlreadyPaid: (id: string) =>
		new HttpError(
			409,
			"invoice_already_paid",
			`Invoice ${id} is already marked paid`,
			{
				userMessage: "This invoice is already paid.",
				hint: "No further action needed.",
				details: { id },
			},
		),

	invoiceNotPayable: (id: string, storedStatus: string) =>
		new HttpError(
			409,
			"invoice_not_payable",
			`Invoice ${id} is a draft - send/finalize it before marking paid`,
			{
				userMessage: "Drafts can't be marked as paid.",
				hint: "Send the invoice first, then mark it paid.",
				details: { id, storedStatus },
			},
		),

	invalidDateRange: (createdAt: string, paymentDue: string) =>
		new HttpError(
			400,
			"invalid_date_range",
			"paymentDue must be on or after createdAt",
			{
				userMessage: "Payment due date can't be before the issue date.",
				details: { createdAt, paymentDue },
			},
		),

	clientInUse: (id: string) =>
		new HttpError(409, "client_in_use", `Client ${id} still has invoices`, {
			userMessage: "This client still has invoices.",
			hint: "Delete or reassign the invoices first.",
			details: { id },
		}),

	unknownFilterId: (field: "invoiceId" | "clientId", id: string) => {
		const label = field === "invoiceId" ? "Invoice" : "Client";
		const message = `${label} ${id} not found.`;
		return new HttpError(400, "validation_error", "Invalid filter", {
			userMessage: "That filter doesn't match any record.",
			details: {
				source: "query",
				issues: [
					{
						path: field,
						label,
						code: "custom",
						message,
					},
				],
				fieldErrors: { [field]: [message] },
				formErrors: [],
			},
		});
	},

	batchTooLarge: (received: number, max: number) =>
		new HttpError(
			400,
			"batch_too_large",
			`Batch exceeds maximum of ${max} ids`,
			{
				userMessage: `You can act on at most ${max} items at a time.`,
				hint: `Split the selection into batches of ${max} or fewer.`,
				details: { reason: "batch_too_large", max, received },
			},
		),
};
