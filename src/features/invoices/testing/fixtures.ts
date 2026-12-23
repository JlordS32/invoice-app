import type { ClientDto, InvoiceDetail, Settings, SystemInfo } from "@shared/contract";

export const TODAY = "2026-05-10";
const address = { street: "1 Example Street", city: "Sydney", postCode: "2000", country: "Australia" };

export const client: ClientDto = {
  id: "c_1",
  name: "Harbour Cafe",
  email: "pay@harbour.example",
  phone: null,
  taxId: null,
  address,
  archived: false,
} as unknown as ClientDto;

export const invoice = (patch: Partial<InvoiceDetail> = {}): InvoiceDetail => ({
  id: "i_1",
  version: 1,
  number: "INV-0042",
  status: "pending",
  description: "Website refresh",
  createdAt: "2026-05-01",
  paymentDue: "2026-05-15",
  paymentTerms: 14,
  currency: "AUD",
  taxLabel: "GST",
  taxRate: 10,
  discountPercent: 0,
  subtotal: 100,
  discountAmount: 0,
  taxAmount: 10,
  total: 110,
  amountPaid: 0,
  amountDue: 110,
  sentAt: 1,
  emailedAt: null,
  lastReminderAt: null,
  paidOn: null,
  archived: false,
  notes: null,
  sender: {
    name: "Park Studio",
    legalName: null,
    taxId: null,
    email: "hi@park.example",
    phone: null,
    website: null,
    address,
  },
  payments: [],
  items: [{ id: 1, name: "Hours", quantity: 1, price: 100, total: 100 }],
  client,
  ...patch,
});

export const settings = {
  business: {
    ownerName: "Alex",
    displayName: "Park Studio",
    legalName: "",
    taxId: "",
    email: "hi@park.example",
    phone: "",
    website: "",
    address,
    currency: "AUD",
    timezone: "Australia/Sydney",
    logo: null,
  },
  invoicing: {
    prefix: "INV-",
    nextNumber: 43,
    padding: 4,
    paymentTerms: 14,
    taxRegistered: true,
    taxLabel: "GST",
    taxRate: 10,
    notes: "",
  },
  email: {
    replyTo: "",
    bccSelf: false,
    attachPdf: true,
    subject: "Invoice {number}",
    body: "Hi {client}, {total} is due.",
    reminderSubject: "Reminder {number}",
    reminderBody: "Hi {client}",
    autoReminders: false,
    reminderDays: [],
  },
} as unknown as Settings;

export const system = (canEmail = false): SystemInfo => ({
  version: "1.0.0",
  setupComplete: true,
  demo: false,
  empty: false,
  email: { configured: canEmail, from: canEmail ? "hi@park.example" : null },
  pdf: { available: true },
  today: TODAY,
  timezone: "Australia/Sydney",
  lastBackupAt: null,
});
