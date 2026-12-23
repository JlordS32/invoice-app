import { CURRENCIES } from "@shared/contract";
import { z } from "zod";
import { isZone } from "@/utils/calendar";
import { isEmail, looseText, NOTES_LENGTH, paymentTerms, percent, text } from "@/utils/validation";
import { isLogo } from "./settings.logo";

const MAX_REMINDERS = 10;
const MAX_REMINDER_DAY = 365;
export const MAX_NUMBER = 999_999_999;
const MAX_PADDING = 10;
const WEBSITE = /^(https?:\/\/)?[^\s:/?#]+(:\d+)?([/?#]\S*)?$/i;
const PREFIX = /^[\p{L}\p{N} ._/#-]*$/u;

const short = (label: string) => looseText(label, 200);
const emptyOrEmail = (label: string) =>
	looseText(label, 254).refine((v) => !v || isEmail(v), `${label} looks invalid.`);
const message = (label: string) =>
	looseText(label, NOTES_LENGTH).min(1, `${label} is required.`);
const oneOf = <const T extends readonly string[]>(label: string, values: T) =>
	z.enum(values, `${label} must be one of: ${values.join(", ")}.`);
const wholeNumber = (label: string, min: number, max: number) =>
	z
		.number(`${label} must be a number.`)
		.int(`${label} must be a whole number.`)
		.min(min, `${label} must be at least ${min}.`)
		.max(max, `${label} can't be more than ${max}.`);

const address = z
	.strictObject({
		street: short("Street"),
		city: short("City"),
		postCode: short("Postcode"),
		country: short("Country"),
	})
	.partial();

const business = z.strictObject({
	ownerName: short("Your name"),
	displayName: short("Business name"),
	legalName: short("Legal name"),
	taxId: short("Tax number"),
	email: emptyOrEmail("Email"),
	phone: short("Phone"),
	website: short("Website").refine((v) => !v || WEBSITE.test(v), "Website looks invalid."),
	address,
	currency: z.enum(CURRENCIES, "Pick a currency from the list."),
	timezone: z.string().refine(isZone, "Pick a time zone such as Australia/Sydney."),
	logo: z
		.string()
		.refine(isLogo, "The logo must be a PNG, JPEG or WebP picture of 300 KB or less.")
		.nullable(),
});

const banking = z.strictObject({
	accountName: short("Account name"),
	bankName: short("Bank"),
	bsb: short("Bank code"),
	accountNumber: short("Account number"),
	swift: short("SWIFT"),
	payId: short("PayID"),
});

const invoicing = z.strictObject({
	prefix: z
		.string()
		.max(20, "Number prefix must be 20 characters or fewer.")
		.regex(PREFIX, "Number prefix can have letters, numbers, spaces and . _ / # -"),
	nextNumber: wholeNumber("Next number", 1, MAX_NUMBER),
	padding: wholeNumber("Digits", 1, MAX_PADDING),
	paymentTerms,
	taxRegistered: z.boolean(),
	taxLabel: text("Tax name", 20),
	taxRate: percent("Tax rate"),
	notes: looseText("Notes", NOTES_LENGTH),
});

const email = z.strictObject({
	replyTo: emptyOrEmail("Reply to"),
	bccSelf: z.boolean(),
	attachPdf: z.boolean(),
	subject: text("Subject", 200),
	body: message("Message"),
	reminderSubject: text("Reminder subject", 200),
	reminderBody: message("Reminder message"),
	autoReminders: z.boolean(),
	reminderDays: z
		.array(z.unknown())
		.max(MAX_REMINDERS, `Use at most ${MAX_REMINDERS} reminder days.`)
		.pipe(z.array(wholeNumber("Reminder days", 1, MAX_REMINDER_DAY)))
		.transform((days) => [...new Set(days)].sort((a, b) => a - b)),
});

const fonts = ["inter", "serif", "mono"] as const;

const template = z.strictObject({
	accent: z.string().regex(/^#[0-9a-f]{6}$/i, "Accent colour must look like #7C5DFA."),
	surface: oneOf("Paper", ["white", "cream", "pale"]),
	headerStyle: oneOf("Header", ["band", "rail", "minimal"]),
	logoPosition: oneOf("Logo position", ["left", "center", "right"]),
	density: oneOf("Spacing", ["compact", "standard", "airy"]),
	headingFont: oneOf("Heading font", fonts),
	bodyFont: oneOf("Text font", fonts),
	numberStyle: oneOf("Numbers", ["mono", "display"]),
	showLogo: z.boolean(),
	showBank: z.boolean(),
	showNotes: z.boolean(),
	showSignature: z.boolean(),
	showDates: z.boolean(),
	paperSize: oneOf("Paper size", ["a4", "letter", "legal"]),
	footerNote: looseText("Footer note", 500),
});

export const settingsPatchSchema = z
	.strictObject({
		business: business.partial(),
		banking: banking.partial(),
		invoicing: invoicing.partial(),
		email: email.partial(),
		template: template.partial(),
	})
	.partial();

export type SettingsChange = z.output<typeof settingsPatchSchema>;
