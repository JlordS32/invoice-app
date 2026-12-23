import type { InvoiceDetail, Settings } from "@shared/contract";
import { addDays, dayInZone } from "@/lib/date";

const SAMPLE_TAX_RATE = 10;

const SAMPLE_INVOICE: InvoiceDetail = {
  version: 1,
  id: "sample",
  number: "INV-0001",
  status: "pending",
  description: "Website refresh",
  createdAt: "",
  paymentDue: "",
  paymentTerms: 14,
  currency: "AUD",
  taxLabel: "GST",
  taxRate: SAMPLE_TAX_RATE,
  discountPercent: 0,
  subtotal: 1350,
  discountAmount: 0,
  deductions: 0,
  taxAmount: 135,
  total: 1485,
  amountPaid: 0,
  amountDue: 1485,
  sentAt: null,
  emailedAt: null,
  lastReminderAt: null,
  paidOn: null,
  archived: false,
  clientEmail: "accounts@example.com",
  notes: "Your invoice notes appear here.",
  client: {
    id: "sample-client",
    name: "Sample Client",
    email: "accounts@example.com",
    phone: null,
    taxId: null,
    address: { street: "1 Example Street", city: "Sydney", postCode: "2000", country: "Australia" },
  },
  sender: {
    name: "Your business",
    legalName: null,
    website: null,
    email: null,
    phone: null,
    taxId: null,
    address: { street: null, city: null, postCode: null, country: null },
  },
  items: [
    { id: 1, name: "Homepage design", quantity: 1, price: 900, total: 900 },
    { id: 2, name: "Copy edits, hours", quantity: 4.5, price: 100, total: 450 },
  ],
  payments: [],
};

export const buildSampleInvoice = ({ business, invoicing }: Settings): InvoiceDetail => {
  const taxed = invoicing.taxRegistered && invoicing.taxRate > 0;
  const taxAmount = taxed ? Math.round(SAMPLE_INVOICE.subtotal * invoicing.taxRate) / 100 : 0;
  const createdAt = dayInZone(Date.now(), business.timezone);
  const total = SAMPLE_INVOICE.subtotal + taxAmount;
  return {
    ...SAMPLE_INVOICE,
    number: `${invoicing.prefix}${String(invoicing.nextNumber).padStart(invoicing.padding, "0")}`,
    createdAt,
    paymentDue: addDays(createdAt, invoicing.paymentTerms),
    paymentTerms: invoicing.paymentTerms,
    currency: business.currency,
    taxLabel: invoicing.taxLabel,
    taxRate: taxed ? invoicing.taxRate : 0,
    taxAmount,
    total,
    amountDue: total,
    notes: invoicing.notes || SAMPLE_INVOICE.notes,
    sender: {
      name: business.displayName || business.legalName || SAMPLE_INVOICE.sender.name,
      legalName: business.legalName || null,
      website: business.website || null,
      email: business.email || null,
      phone: business.phone || null,
      taxId: business.taxId || null,
      address: business.address,
    },
  };
};
