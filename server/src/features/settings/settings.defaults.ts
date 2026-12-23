import type { Settings } from "@shared/contract";
import { machineZone } from "@/utils/calendar";

const SUBJECT = "Invoice {number} from {business}";
const BODY = `Hi {client},

Here is invoice {number} for {description}.

Total: {total}
Due: {dueDate}

Thank you,
{business}`;
const REMINDER_SUBJECT = "Reminder: invoice {number} was due {dueDate}";
const REMINDER_BODY = `Hi {client},

Invoice {number} for {description} was due on {dueDate}. The amount still owing is {due}.

If you have already paid, please ignore this message.

Thank you,
{business}`;

export const defaultSettings = (): Settings => ({
	business: {
		ownerName: "",
		displayName: "",
		legalName: "",
		taxId: "",
		email: "",
		phone: "",
		website: "",
		address: { street: "", city: "", postCode: "", country: "" },
		currency: "AUD",
		timezone: machineZone(),
		logo: null,
	},
	banking: {
		accountName: "",
		bankName: "",
		bsb: "",
		accountNumber: "",
		swift: "",
		payId: "",
	},
	invoicing: {
		prefix: "INV-",
		nextNumber: 1,
		padding: 4,
		paymentTerms: 14,
		taxRegistered: false,
		taxLabel: "GST",
		taxRate: 10,
		notes: "",
	},
	email: {
		replyTo: "",
		bccSelf: false,
		attachPdf: true,
		subject: SUBJECT,
		body: BODY,
		reminderSubject: REMINDER_SUBJECT,
		reminderBody: REMINDER_BODY,
		autoReminders: false,
		reminderDays: [3, 7, 14],
	},
	template: {
		accent: "#7C5DFA",
		surface: "white",
		headerStyle: "band",
		logoPosition: "left",
		density: "standard",
		headingFont: "inter",
		bodyFont: "inter",
		numberStyle: "mono",
		showLogo: true,
		showBank: true,
		showNotes: true,
		showSignature: false,
		showDates: true,
		paperSize: "a4",
		footerNote: "Thank you for the continued partnership.",
	},
});
