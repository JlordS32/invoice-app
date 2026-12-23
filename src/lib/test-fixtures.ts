import { vi } from "vitest";
import type { ClientDto, InvoiceSummary, Settings, SystemInfo } from "@shared/contract";

const noAddress = { street: null, city: null, postCode: null, country: null };

export const settingsFixture: Settings = {
  business: {
    ownerName: "Rosa Lind",
    displayName: "Lind Studio",
    legalName: "",
    taxId: "",
    email: "",
    phone: "",
    website: "",
    address: { street: "", city: "", postCode: "", country: "" },
    currency: "AUD",
    timezone: "UTC",
    logo: null,
  },
  banking: { accountName: "", bankName: "", bsb: "", accountNumber: "", swift: "", payId: "" },
  invoicing: {
    prefix: "INV-",
    nextNumber: 7,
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
    subject: "Invoice {number}",
    body: "Hi {client}",
    reminderSubject: "Reminder {number}",
    reminderBody: "Hi {client}",
    autoReminders: false,
    reminderDays: [3, 7],
  },
  template: {
    accent: "#7A5CFA",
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
    footerNote: "",
  },
};

export const systemFixture: SystemInfo = {
  version: "1.0.0",
  setupComplete: true,
  demo: false,
  empty: false,
  email: { configured: false, from: null },
  pdf: { available: true },
  today: "2026-06-15",
  timezone: "UTC",
  lastBackupAt: null,
};

export const clientFixture: ClientDto = {
  id: "c1",
  name: "Zoë Bakery",
  email: "hello@zoe.test",
  phone: null,
  taxId: null,
  notes: null,
  address: noAddress,
  archived: false,
  createdAt: 0,
  stats: { invoiceCount: 1, invoiced: 110, collected: 0, outstanding: 110, lastInvoiceAt: null },
};

export const invoiceFixture: InvoiceSummary = {
  version: 1,
  id: "i1",
  number: "INV-0006",
  status: "pending",
  description: "Shop sign",
  createdAt: "2026-06-01",
  paymentDue: "2026-06-20",
  paymentTerms: 14,
  currency: "AUD",
  taxLabel: "GST",
  taxRate: 10,
  discountPercent: 0,
  subtotal: 100,
  discountAmount: 0,
  deductions: 0,
  taxAmount: 10,
  total: 110,
  amountPaid: 0,
  amountDue: 110,
  sentAt: 1,
  emailedAt: null,
  lastReminderAt: null,
  paidOn: null,
  archived: false,
  client: { id: "c1", name: "Zoë Bakery", email: null, phone: null, taxId: null, address: noAddress },
};

export interface FakeRequest {
  method: string;
  path: string;
  body: unknown;
}

type Reply = { status?: number; body?: unknown };

export const fakeApi = (reply: (request: FakeRequest) => Reply | undefined) => {
  const requests: FakeRequest[] = [];
  vi.stubGlobal("fetch", async (url: string, init: RequestInit = {}) => {
    const request = {
      method: init.method ?? "GET",
      path: url.replace("/api/v1", "").split("?")[0],
      body: typeof init.body === "string" ? (JSON.parse(init.body) as unknown) : undefined,
    };
    requests.push(request);
    const { status = 200, body = {} } = reply(request) ?? { status: 404 };
    return new Response(status === 204 ? null : JSON.stringify(body), {
      status,
      headers: { "Content-Type": "application/json" },
    });
  });
  return requests;
};

export const pageOf = <T>(data: T[]) => ({ data, total: data.length, limit: 1000, offset: 0 });
