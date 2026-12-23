import type { LineItemInput, PaymentMethod } from "@shared/contract";
import type { DemoClient } from "./demo.clients";

export interface DemoPayment {
	afterDays: number;
	share: number;
	method: PaymentMethod;
}

export interface DemoInvoice {
	client: DemoClient;
	description: string;
	daysAgo: number;
	terms: number;
	items: LineItemInput[];
	discountPercent?: number;
	draft?: boolean;
	voided?: boolean;
	remindedAfterDays?: number;
	payments?: DemoPayment[];
}

const line = (name: string, quantity: number, price: number): LineItemInput => ({ name, quantity, price });
const paid = (afterDays: number, method: PaymentMethod = "bank"): DemoPayment[] => [{ afterDays, share: 1, method }];

export const DEMO_INVOICES: DemoInvoice[] = [
	{ client: "bakery", description: "Logo and shop sign", daysAgo: 688, terms: 14, items: [line("Logo design", 1, 2400), line("Shop sign artwork", 1, 860)], payments: paid(12) },
	{ client: "garden", description: "Open day flyers", daysAgo: 641, terms: 14, items: [line("Flyer design", 4, 420), line("Site map illustration", 1, 950)], payments: paid(15) },
	{ client: "books", description: "Gift voucher set", daysAgo: 597, terms: 30, items: [line("Voucher design", 8, 265), line("Envelope artwork", 4, 190)], payments: paid(24) },
	{ client: "cycles", description: "Shop window graphics", daysAgo: 549, terms: 14, items: [line("Window graphics", 6, 590)], payments: paid(10, "card") },
	{ client: "physio", description: "Welcome pack", daysAgo: 508, terms: 14, items: [line("Folder design", 1, 1320), line("Information sheets", 18, 125)], payments: paid(19) },
	{ client: "architects", description: "Studio brochure", daysAgo: 463, terms: 30, items: [line("Brochure layout, 72 pages", 72, 72.5), line("Less deposit already paid", 1, -1000)], payments: paid(31) },
	{ client: "brewery", description: "Festival stand", daysAgo: 418, terms: 14, items: [line("Banner artwork", 5, 480), line("Bar front graphics", 1, 1640)], payments: paid(13) },
	{ client: "bakery", description: "Sourdough packaging", daysAgo: 372, terms: 14, items: [line("Box artwork", 9, 460)], payments: paid(9) },
	{ client: "clinic", description: "New patient forms", daysAgo: 326, terms: 14, items: [line("Form design", 22, 145)], payments: paid(17) },
	{ client: "books", description: "Reading challenge", daysAgo: 281, terms: 30, items: [line("Reading log, 48 pages", 48, 78.5), line("Wall chart", 1, 1380)], payments: paid(27) },
	{ client: "bakery", description: "Shopfront signage", daysAgo: 238, terms: 14, items: [line("Sign design", 1, 850), line("Print-ready files", 3, 95)], payments: paid(9) },
	{ client: "books", description: "Spring catalogue", daysAgo: 229, terms: 30, items: [line("Catalogue layout, 24 pages", 24, 65), line("Cover illustration", 1, 420)], payments: paid(26) },
	{ client: "physio", description: "Website refresh", daysAgo: 214, terms: 14, items: [line("Design and build", 28.5, 120)], payments: paid(21) },
	{ client: "cycles", description: "Brand guidelines", daysAgo: 201, terms: 14, items: [line("Brand workshop", 1, 900), line("Guidelines document", 1, 1450)], payments: paid(12) },
	{ client: "garden", description: "Seed packet artwork", daysAgo: 190, terms: 14, items: [line("Packet illustration", 12, 145)], discountPercent: 10, payments: paid(14, "card") },
	{ client: "brewery", description: "Can label series", daysAgo: 176, terms: 30, items: [line("Label design", 4, 680), line("Print checks", 2, 110)], payments: paid(33) },
	{ client: "clinic", description: "Appointment cards", daysAgo: 168, terms: 7, items: [line("Card design", 1, 240), line("Reprint setup", 1, 60)], payments: paid(5, "card") },
	{ client: "architects", description: "Project portfolio", daysAgo: 155, terms: 30, items: [line("Portfolio layout, 40 pages", 40, 72.5), line("Photo retouching", 16, 35)], payments: paid(28) },
	{ client: "bakery", description: "Menu boards", daysAgo: 143, terms: 14, items: [line("Menu board artwork", 3, 260)], payments: paid(8) },
	{ client: "person", description: "Wedding stationery", daysAgo: 132, terms: 7, items: [line("Invitation suite", 1, 780), line("Place cards", 90, 2.4)], payments: paid(3, "card") },
	{ client: "physio", description: "Exercise handouts", daysAgo: 118, terms: 14, items: [line("Handout layout", 8, 95)], payments: paid(16) },
	{ client: "books", description: "Author event posters", daysAgo: 109, terms: 14, items: [line("Poster design", 3, 310)], payments: paid(11) },
	{ client: "cycles", description: "Winter sale campaign", daysAgo: 97, terms: 14, items: [line("Campaign concept", 1, 1100), line("Social media tiles", 12, 45)], payments: paid(18) },
	{ client: "clinic", description: "Waiting room posters", daysAgo: 90, terms: 14, items: [line("Poster set", 1, 520)], voided: true },
	{ client: "brewery", description: "Taproom menu", daysAgo: 82, terms: 30, items: [line("Menu design", 1, 640), line("Seasonal inserts", 4, 85)], payments: paid(29) },
	{ client: "garden", description: "Plant label templates", daysAgo: 71, terms: 14, items: [line("Template design", 6, 130)], remindedAfterDays: 21 },
	{ client: "architects", description: "Competition boards", daysAgo: 58, terms: 14, items: [line("A1 presentation board", 5, 390), line("Rush fee", 1, 350)], payments: [{ afterDays: 15, share: 0.5, method: "bank" }], remindedAfterDays: 28 },
	{ client: "bakery", description: "Seasonal packaging", daysAgo: 46, terms: 14, items: [line("Box artwork", 2, 480), line("Sticker sheet", 1, 160)], payments: paid(13) },
	{ client: "physio", description: "Clinic newsletter", daysAgo: 38, terms: 14, items: [line("Newsletter design", 6.5, 120)], payments: paid(10, "card") },
	{ client: "person", description: "Thank you cards", daysAgo: 27, terms: 7, items: [line("Card design", 1, 180)], remindedAfterDays: 14 },
	{ client: "books", description: "Loyalty card", daysAgo: 19, terms: 30, items: [line("Card design", 1, 260), line("Counter display", 1, 340)], payments: [{ afterDays: 9, share: 0.4, method: "bank" }] },
	{ client: "cycles", description: "Workshop price list", daysAgo: 9, terms: 14, items: [line("Price list layout", 4, 110)] },
	{ client: "brewery", description: "Gift pack sleeve", daysAgo: 4, terms: 30, items: [line("Sleeve design", 1, 890), line("Dieline changes", 2.5, 120)] },
	{ client: "clinic", description: "Logo tidy-up", daysAgo: 1, terms: 14, items: [line("Logo redraw", 1, 450)], draft: true },
];
