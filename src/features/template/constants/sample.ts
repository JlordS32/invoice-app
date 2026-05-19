import type { Invoice } from "@/features/invoices";

export const SAMPLE_INVOICE: Invoice = {
  id: "RT2080",
  createdAt: "2026-05-08",
  paymentDue: "2026-05-22",
  description: "Logo Re-design",
  paymentTerms: 14,
  clientId: "alysa-werner",
  clientName: "Alysa Werner",
  clientEmail: "alysa@werner.studio",
  status: "pending",
  senderAddress: {
    street: "Level 4, 18 Sussex Street",
    city: "Sydney",
    postCode: "NSW 2000",
    country: "Australia",
  },
  clientAddress: {
    street: "63 Warwick Road",
    city: "Adelaide",
    postCode: "SA 5000",
    country: "Australia",
  },
  items: [{ name: "Logo Re-design", quantity: 1, price: 102.04, total: 102.04 }],
  total: 102.04,
};

export const SAMPLE_BANK = {
  bank: "Commonwealth Bank",
  bsb: "062-001",
  account: "•••• 4521",
  payId: "pay@parkstudio.com.au",
} as const;

export const SAMPLE_STUDIO = {
  mark: "OP",
  name: "Park Studio",
  meta: "parkstudio.com.au",
  signatory: "Olivia Park",
} as const;
