import type { Settings } from "@shared/contract";

type DemoSettings = { [K in "business" | "banking" | "invoicing"]: Partial<Settings[K]> };

export const demoSettings = (timezone: string): DemoSettings => ({
	business: {
		ownerName: "Alex Park",
		displayName: "Park Studio",
		legalName: "Park Studio Pty Ltd",
		taxId: "00 000 000 000",
		email: "hello@parkstudio.example.com",
		phone: "0491 570 006",
		website: "parkstudio.example.com",
		address: {
			street: "1 Example Street",
			city: "Sydney",
			postCode: "NSW 2000",
			country: "Australia",
		},
		currency: "AUD",
		timezone,
	},
	banking: {
		accountName: "Park Studio Pty Ltd",
		bankName: "Example Bank",
		bsb: "000-000",
		accountNumber: "12345678",
	},
	invoicing: { taxRegistered: true, notes: "Please use the invoice number as the payment reference." },
});
