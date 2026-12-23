import { HttpError } from "@/utils/http-error";

const make =
	(status: number, code: string, userMessage: string, hint?: string) =>
	(details?: Record<string, unknown>) =>
		new HttpError(status, code, userMessage, { userMessage, hint, details });

const LOCKED_HINTS = {
	paid: "To correct it, remove the payment, change the invoice, then record the payment again. Or duplicate it and change the copy.",
	nothingOwed: "Its total is zero, so it counts as paid. Duplicate it and change the copy.",
	void: "A void invoice stays as it is. Duplicate it and change the copy.",
};

export const errors = {
	notFound: make(404, "not_found", "That address doesn't exist."),
	invoiceNotFound: make(404, "invoice_not_found", "We couldn't find that invoice."),
	clientNotFound: make(404, "client_not_found", "We couldn't find that client."),
	paymentNotFound: make(404, "payment_not_found", "We couldn't find that payment."),
	recurringNotFound: make(404, "recurring_not_found", "We couldn't find that repeat invoice."),
	invalidClient: make(400, "invalid_client", "The selected client doesn't exist.", "Pick another client or add a new one first."),
	invalidDateRange: make(400, "invalid_date_range", "The due date can't be before the issue date."),
	invoiceTooLarge: make(400, "invoice_too_large", "That total is too large for one invoice.", "Split it over several invoices."),
	batchTooLarge: (received: number, max: number) =>
		make(400, "batch_too_large", `You can act on at most ${max} items at a time.`, `Pick ${max} or fewer.`)({ max, received }),
	clientInUse: make(409, "client_in_use", "This client still has invoices or repeat invoices.", "Archive the client instead."),
	clientLocked: make(409, "client_locked", "An issued invoice keeps its client.", "Void this invoice and make a new one for the other client."),
	invoiceLocked: (reason: keyof typeof LOCKED_HINTS, details: Record<string, unknown>) =>
		make(409, "invoice_locked", "This invoice can't be changed any more.", LOCKED_HINTS[reason])(details),
	invoiceChanged: make(409, "invoice_changed", "This invoice changed somewhere else.", "Reload it, then make your change again."),
	recurringChanged: make(409, "recurring_changed", "This repeat invoice changed somewhere else.", "Reload it, then make your change again."),
	tooManyRepeats: (missed: number, max: number) =>
		make(400, "too_many_repeats", `That would make ${missed} drafts, and at most ${max} can be made at once.`, "Pick a later next date.")({ field: "nextDate", missed, max }),
	invoiceBelowZero: make(400, "invoice_below_zero", "The total can't be below zero.", "Make the lines below zero smaller, or add what they are taken from."),
	invoiceNotDeletable: make(409, "invoice_not_deletable", "Only drafts can be deleted.", "Void this invoice instead, so its number stays on record."),
	invoiceNotVoidable: make(409, "invoice_not_voidable", "Only an issued invoice can be voided.", "Delete the draft instead."),
	invoiceHasPayments: make(409, "invoice_has_payments", "This invoice has payments, so it can't be voided.", "Remove the payments first."),
	invoiceNotDraft: make(409, "invoice_not_draft", "This invoice has already been issued."),
	invoiceNotPayable: make(409, "invoice_not_payable", "This invoice can't take a payment.", "Issue the invoice first. A void invoice can't be paid."),
	invoiceNotRemindable: make(409, "invoice_not_remindable", "There is nothing to remind the client about.", "Reminders are for issued invoices with money owing."),
	invoiceNotSendable: make(409, "invoice_not_sendable", "A void invoice can't be sent."),
	invoiceBusy: make(409, "invoice_busy", "This invoice is being sent right now.", "Try again in a moment."),
	paymentTooLarge: (due: string) =>
		make(400, "payment_too_large", "That is more than the amount due.", `The amount due is ${due}.`)({ field: "amount" }),
	setupIncomplete: make(409, "setup_incomplete", "Add your business name before you issue an invoice.", "Open Settings and fill in the business details."),
	currencyLocked: make(409, "currency_locked", "The currency can't change after an invoice has been issued."),
	emailNotConfigured: make(409, "email_not_configured", "Email isn't set up yet.", "Add SMTP_URL and MAIL_FROM to the .env file, then restart Invoice App."),
	emailFailed: (reason: string) =>
		make(502, "email_failed", "The email could not be sent.", reason)(),
	demoMode: make(409, "demo_mode", "Sample data can't be emailed.", "Clear the sample data first."),
	pdfUnavailable: make(409, "pdf_unavailable", "Making a PDF needs Chrome or Edge on this computer.", "Install one, or set CHROME_PATH in the .env file."),
	pdfFailed: make(500, "pdf_failed", "The PDF could not be made.", "Try again. If it keeps failing, print the invoice from the browser."),
	pdfAsRoot: make(500, "pdf_failed", "The PDF could not be made.", "Chrome doesn't start as root. Run Invoice App as a normal user."),
	pdfPageMissing: make(500, "pdf_page_missing", "The PDF maker could not open the print page.", "While developing, set WEB_ORIGIN to the address you open the app at, then restart."),
	workspaceNotEmpty: make(409, "workspace_not_empty", "Sample data can only be added to an empty workspace."),
	notDemo: make(409, "not_demo", "This workspace holds real records, so it can't be cleared."),
	notABackup: make(400, "invalid_backup", "That file isn't an Invoice App backup.", "Pick a file you downloaded from Invoice App."),
	backupTooNew: make(400, "backup_too_new", "That backup comes from a newer version of Invoice App.", "Update Invoice App, then restore it."),
	backupUnavailable: make(409, "backup_unavailable", "This workspace isn't stored in a file, so it can't be copied."),
	stopping: make(503, "stopping", "Invoice App is closing.", "Start it again, then try once more."),
	workspaceBusy: make(409, "workspace_busy", "An email or a restore is still running.", "Try again in a moment."),
	databaseOpenElsewhere: make(409, "workspace_busy", "Another program has the database open.", "Close it, then try again."),
	tooLarge: make(413, "too_large", "That is too large to accept."),
	unsupportedType: make(415, "unsupported_type", "Send the file as application/octet-stream."),
	unauthorized: make(401, "unauthorized", "Please sign in."),
	signInBusy: make(429, "too_many_attempts", "Too many people are signing in.", "Try again in a moment."),
	wrongPassword: make(401, "wrong_password", "That password isn't right."),
	tooManyAttempts: make(429, "too_many_attempts", "Too many attempts.", "Wait 15 minutes, then try again."),
	proxyNeedsPassword: make(403, "proxy_needs_password", "Invoice App needs a password before it can be opened through a proxy.", "Set APP_PASSWORD in the .env file, then restart."),
	hostNotAllowed: make(403, "host_not_allowed", "Invoice App doesn't answer to this address.", "Add the address to ALLOWED_HOSTS in the .env file."),
	crossSite: make(403, "cross_site", "That request came from another website."),
};
