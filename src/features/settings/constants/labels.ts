import type { Settings } from "@shared/contract";
import { bankLabels } from "@/lib/bank-labels";

export type DraftSection = "business" | "banking" | "invoicing" | "email";

type Labels = { [S in DraftSection]: Record<keyof Settings[S], string> };

export const SECTION_TITLES: Record<DraftSection, string> = {
  business: "Business",
  banking: "Payment details",
  invoicing: "Invoicing",
  email: "Email",
};

export const FIELD_LABELS: Labels = {
  business: {
    ownerName: "Your name",
    displayName: "Business name",
    legalName: "Legal name",
    taxId: "Tax ID",
    email: "Email",
    phone: "Phone",
    website: "Website",
    address: "Address",
    currency: "Currency",
    timezone: "Time zone",
    logo: "Logo",
  },
  banking: bankLabels(null, "AUD"),
  invoicing: {
    prefix: "Number prefix",
    nextNumber: "Next number",
    padding: "Digits",
    paymentTerms: "Payment terms",
    taxRegistered: "Registered for tax",
    taxLabel: "Tax name",
    taxRate: "Tax rate",
    notes: "Default notes",
  },
  email: {
    replyTo: "Reply-to address",
    bccSelf: "Copy to yourself",
    attachPdf: "Attach the PDF",
    subject: "Invoice subject",
    body: "Invoice message",
    reminderSubject: "Reminder subject",
    reminderBody: "Reminder message",
    autoReminders: "Automatic reminders",
    reminderDays: "Reminder days",
  },
};

export const labelsFor = ({ address, currency }: Settings["business"]): Labels => ({
  ...FIELD_LABELS,
  banking: bankLabels(address.country, currency),
});
