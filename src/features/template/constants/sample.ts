import { MOCK_INVOICES } from "@/features/invoices/constants/mock-data";
import type { Invoice } from "@/features/invoices/types/invoice";

const FALLBACK_SAMPLE: Invoice = {
  id: "INV-2026-0042",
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
  items: [
    { name: "Logo concept exploration", quantity: 1, price: 1200, total: 1200 },
    { name: "Mark refinement & lockup", quantity: 1, price: 850, total: 850 },
    { name: "Final files & guidelines", quantity: 1, price: 540, total: 540 },
  ],
  total: 2590,
};

export const SAMPLE_INVOICE: Invoice =
  MOCK_INVOICES.find((i) => i.id === "RT2080") ?? MOCK_INVOICES[0] ?? FALLBACK_SAMPLE;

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
