import type {
  BankingSettings,
  BusinessSettings,
  Currency,
  DefaultsSettings,
  EmailSettings,
  MailProviderId,
  NetTerms,
  NumberFormat,
  PayIdType,
  ProfileSettings,
  ReminderCadence,
} from "../types/settings";

export const LS_KEYS = {
  profile: "ledger:settings:profile",
  business: "ledger:settings:business",
  banking: "ledger:settings:banking",
  defaults: "ledger:settings:defaults",
  email: "ledger:settings:email",
} as const;

export const DEFAULT_PROFILE: ProfileSettings = {
  name: "Olivia Park",
  email: "olivia@parkstudio.com.au",
};

export const SECTION_IDS = {
  business: "business",
  banking: "bank",
  defaults: "invoicing",
  email: "email",
} as const;

export type SectionId = (typeof SECTION_IDS)[keyof typeof SECTION_IDS];

export const SECTION_TABS: { id: SectionId; label: string }[] = [
  { id: SECTION_IDS.business, label: "Business profile" },
  { id: SECTION_IDS.banking, label: "Bank & payments" },
  { id: SECTION_IDS.defaults, label: "Invoicing defaults" },
  { id: SECTION_IDS.email, label: "Email" },
];

export const CURRENCY_OPTIONS: Currency[] = ["AUD", "NZD", "USD", "EUR", "GBP"];
export const BANK_CURRENCY_OPTIONS: Currency[] = ["AUD", "NZD", "USD", "EUR"];
export const PAYID_TYPES: PayIdType[] = ["Email", "Mobile", "ABN"];

export const NUMBER_FORMAT_OPTIONS: NumberFormat[] = [
  "INV-YYYY-####",
  "YYYY-MM-####",
  "####",
  "Custom",
];

export const NET_TERM_OPTIONS: { value: NetTerms; label: string }[] = [
  { value: "1", label: "Net 1 day" },
  { value: "7", label: "Net 7 days" },
  { value: "14", label: "Net 14 days" },
  { value: "30", label: "Net 30 days" },
];

export const REMINDER_OPTIONS: { value: ReminderCadence; label: string }[] = [
  { value: "0", label: "Off" },
  { value: "1", label: "1 day before" },
  { value: "3", label: "3, 7, and 14 days after due" },
  { value: "custom", label: "Custom schedule..." },
];

export const EMAIL_VARIABLES = [
  "{INVOICE_ID}",
  "{CLIENT_NAME}",
  "{CLIENT_FIRST_NAME}",
  "{DESCRIPTION}",
  "{ISSUED_DATE}",
  "{DUE_DATE}",
  "{AMOUNT}",
  "{PAYMENT_LINK}",
] as const;

export const DEFAULT_BUSINESS: BusinessSettings = {
  displayName: "Park Studio",
  legalEntity: "Park Studio Pty Ltd",
  taxId: "ABN 51 824 753 556",
  email: "hello@parkstudio.com.au",
  phone: "+61 412 884 002",
  website: "parkstudio.com.au",
  address: "Level 4, 18 Sussex Street, Sydney, NSW 2000, Australia",
  currency: "AUD",
  gstRegistered: "yes",
};

export const DEFAULT_BANKING: BankingSettings = {
  primary: {
    accountName: "Park Studio Pty Ltd",
    bankName: "Commonwealth Bank",
    accountNumber: "•••• 4521",
    bsb: "062-001",
    swift: "CTBAAU2S",
    currency: "AUD",
    payIdType: "Email",
    payId: "pay@parkstudio.com.au",
  },
  taxAndFees: {
    defaultTaxRate: "20",
    lateFeePercent: "1.5",
    gracePeriodDays: "14",
  },
};

export const DEFAULT_DEFAULTS: DefaultsSettings = {
  numberFormat: "INV-YYYY-####",
  nextNumber: "INV-2026-0049",
  defaultTerms: "14",
  reminderCadence: "3",
  defaultNotes:
    "Thank you for the continued partnership. Payment via bank transfer or card link in the original email. Late payments accrue 1.5% per month after 14 days.",
};

const DEFAULT_CONNECTIONS: Record<MailProviderId, EmailSettings["connections"][MailProviderId]> = {
  google: {
    id: "google",
    name: "Google",
    mark: "G",
    color: "#3B5BDB",
    connected: true,
    email: "olivia@parkstudio.com.au",
    connectedAt: "2026-04-22",
    scopes: ["gmail.send", "userinfo.email", "userinfo.profile"],
  },
  yahoo: {
    id: "yahoo",
    name: "Yahoo Mail",
    mark: "Y",
    color: "#6B2BBF",
    connected: false,
    email: "",
    connectedAt: "",
    scopes: [],
  },
};

export const DEFAULT_EMAIL: EmailSettings = {
  connections: DEFAULT_CONNECTIONS,
  primaryProvider: "google",
  replyTo: "hello@parkstudio.com.au",
  attachPdf: true,
  bccSelf: true,
  trackOpens: true,
  subject: "Invoice #{INVOICE_ID} from Park Studio",
  body:
    "Hi {CLIENT_FIRST_NAME},\n\n" +
    "Please find attached invoice #{INVOICE_ID} for {DESCRIPTION}, due {DUE_DATE}.\n\n" +
    "You can pay by bank transfer using the details on the invoice, or with a card via the link below.\n\n" +
    "Thanks for the work - much appreciated.\n",
  signature: "- Olivia Park\nPark Studio · parkstudio.com.au",
};
