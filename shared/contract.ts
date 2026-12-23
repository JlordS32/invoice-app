export const API_BASE = "/api/v1";

export const CURRENCIES = ["AUD", "NZD", "USD", "EUR", "GBP", "CAD", "SGD", "PHP", "CHF", "SEK", "NOK", "DKK", "HKD", "ZAR", "INR", "BRL", "MXN", "PLN"] as const;
export type Currency = (typeof CURRENCIES)[number];

export type InvoiceStatus = "draft" | "pending" | "partial" | "overdue" | "paid" | "void";

export interface Address {
  street: string | null;
  city: string | null;
  postCode: string | null;
  country: string | null;
}

export interface Page<T> {
  data: T[];
  total: number;
  limit: number;
  offset: number;
}

export interface ClientStats {
  invoiceCount: number;
  invoiced: number;
  collected: number;
  outstanding: number;
  lastInvoiceAt: string | null;
}

export interface ClientDto {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  taxId: string | null;
  notes: string | null;
  address: Address;
  archived: boolean;
  createdAt: number;
  stats: ClientStats;
}

export interface ClientInput {
  name: string;
  email?: string | null;
  phone?: string | null;
  taxId?: string | null;
  notes?: string | null;
  address?: Partial<Address>;
}

export type ClientPatch = Partial<ClientInput> & { archived?: boolean };

export interface LineItemInput {
  name: string;
  quantity: number;
  price: number;
}

export interface LineItem extends LineItemInput {
  id: number;
  total: number;
}

export const PAYMENT_METHODS = ["bank", "card", "cash", "other"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export interface PaymentDto {
  id: string;
  invoiceId: string;
  amount: number;
  date: string;
  method: PaymentMethod;
  note: string | null;
  createdAt: number;
}

export interface PaymentInput {
  amount: number;
  date: string;
  method: PaymentMethod;
  note?: string | null;
  version: number;
}

export interface Party {
  name: string;
  email: string | null;
  phone: string | null;
  taxId: string | null;
  address: Address;
}

export interface Sender extends Party {
  legalName: string | null;
  website: string | null;
}

export interface InvoiceSummary {
  id: string;
  version: number;
  number: string | null;
  status: InvoiceStatus;
  description: string;
  createdAt: string;
  paymentDue: string;
  paymentTerms: number;
  currency: Currency;
  taxLabel: string;
  taxRate: number;
  discountPercent: number;
  subtotal: number;
  discountAmount: number;
  deductions: number;
  taxAmount: number;
  total: number;
  amountPaid: number;
  amountDue: number;
  sentAt: number | null;
  emailedAt: number | null;
  lastReminderAt: number | null;
  paidOn: string | null;
  archived: boolean;
  client: Party & { id: string };
}

export interface InvoiceDetail extends InvoiceSummary {
  notes: string | null;
  clientEmail: string | null;
  sender: Sender;
  items: LineItem[];
  payments: PaymentDto[];
}

export interface InvoiceInput {
  clientId?: string;
  client?: ClientInput;
  description: string;
  createdAt: string;
  paymentDue: string;
  paymentTerms: number;
  taxRate?: number;
  discountPercent?: number;
  notes?: string | null;
  items: LineItemInput[];
  markSent?: boolean;
}

export type InvoicePatch = Partial<Omit<InvoiceInput, "markSent" | "client">> & {
  version: number;
  archived?: boolean;
};

export interface EmailInput {
  to: string;
  cc?: string;
  subject: string;
  body: string;
  attachPdf: boolean;
  version: number;
}

export interface VersionInput {
  version: number;
}

export interface EmailResult {
  invoice: InvoiceDetail;
  refused: string[];
}

export type BatchFailReason = "not_found" | "forbidden" | "conflict" | "internal";

export interface BatchResult {
  updated: string[];
  failed: { id: string; reason: BatchFailReason }[];
}

export type EventType =
  | "invoice_created"
  | "invoice_edited"
  | "invoice_issued"
  | "invoice_marked_sent"
  | "invoice_emailed"
  | "reminder_sent"
  | "payment_received"
  | "payment_removed"
  | "invoice_paid"
  | "invoice_voided"
  | "email_failed";

export interface EventDto {
  id: string;
  type: EventType;
  invoiceId: string | null;
  invoiceNumber: string | null;
  clientId: string | null;
  clientName: string | null;
  amount: number | null;
  message: string | null;
  createdAt: number;
}

export const FREQUENCIES = ["weekly", "fortnightly", "monthly", "quarterly", "yearly"] as const;
export type Frequency = (typeof FREQUENCIES)[number];

export interface RecurringDto {
  id: string;
  version: number;
  clientId: string;
  clientName: string;
  description: string;
  notes: string | null;
  frequency: Frequency;
  nextDate: string;
  endDate: string | null;
  active: boolean;
  paymentTerms: number;
  taxRate: number;
  discountPercent: number;
  items: LineItemInput[];
  total: number;
  lastInvoiceId: string | null;
}

export type RecurringInput = Omit<
  RecurringDto,
  "id" | "version" | "clientName" | "total" | "lastInvoiceId"
>;

export type RecurringPatch = Partial<RecurringInput> & { version: number };

export interface BusinessSettings {
  ownerName: string;
  displayName: string;
  legalName: string;
  taxId: string;
  email: string;
  phone: string;
  website: string;
  address: { street: string; city: string; postCode: string; country: string };
  currency: Currency;
  timezone: string;
  logo: string | null;
}

export interface BankingSettings {
  accountName: string;
  bankName: string;
  bsb: string;
  accountNumber: string;
  swift: string;
  payId: string;
}

export interface InvoicingSettings {
  prefix: string;
  nextNumber: number;
  padding: number;
  paymentTerms: number;
  taxRegistered: boolean;
  taxLabel: string;
  taxRate: number;
  notes: string;
}

export interface EmailSettings {
  replyTo: string;
  bccSelf: boolean;
  attachPdf: boolean;
  subject: string;
  body: string;
  reminderSubject: string;
  reminderBody: string;
  autoReminders: boolean;
  reminderDays: number[];
}

export interface TemplateSettings {
  accent: string;
  surface: "white" | "cream" | "pale";
  headerStyle: "band" | "rail" | "minimal";
  logoPosition: "left" | "center" | "right";
  density: "compact" | "standard" | "airy";
  headingFont: "inter" | "serif" | "mono";
  bodyFont: "inter" | "serif" | "mono";
  numberStyle: "mono" | "display";
  showLogo: boolean;
  showBank: boolean;
  showNotes: boolean;
  showSignature: boolean;
  showDates: boolean;
  paperSize: "a4" | "letter" | "legal";
  footerNote: string;
}

export interface Settings {
  business: BusinessSettings;
  banking: BankingSettings;
  invoicing: InvoicingSettings;
  email: EmailSettings;
  template: TemplateSettings;
}

export type SettingsPatch = { [K in keyof Settings]?: Partial<Settings[K]> };

export interface SystemInfo {
  version: string;
  setupComplete: boolean;
  demo: boolean;
  empty: boolean;
  email: { configured: boolean; from: string | null };
  pdf: { available: boolean };
  today: string;
  timezone: string;
  lastBackupAt: number | null;
}

export interface SessionInfo {
  required: boolean;
  signedIn: boolean;
}

export interface MoneyCount {
  amount: number;
  count: number;
}

export type AgingId = "current" | "1-30" | "31-60" | "61+";

export interface QuarterReport {
  from: string;
  to: string;
  invoiced: number;
  invoicedTax: number;
  collected: number;
  collectedTax: number;
}

export interface ReportSummary {
  today: string;
  currency: Currency;
  outstanding: MoneyCount;
  overdue: MoneyCount;
  drafts: MoneyCount;
  collected: {
    thisMonth: number;
    lastMonth: number;
    thisQuarter: number;
    lastQuarter: number;
    allTime: number;
  };
  averageDaysToPay: number | null;
  paidOnTimePercent: number | null;
  activeClients: number;
  daily: { date: string; collected: number }[];
  monthly: { month: string; invoiced: number; collected: number; tax: number }[];
  quarters: QuarterReport[];
  aging: ({ id: AgingId } & MoneyCount)[];
  statuses: ({ status: InvoiceStatus } & MoneyCount)[];
  topClients: { id: string; name: string; invoiced: number; outstanding: number }[];
}

export interface BackupInfo {
  name: string;
  createdAt: number;
  size: number;
}

export interface ApiIssue {
  path: string;
  label?: string;
  code: string;
  message: string;
}

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    userMessage?: string;
    hint?: string;
    details: Record<string, unknown> | null;
  };
}
