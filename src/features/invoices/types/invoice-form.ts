import { z } from "zod";
import type { InvoiceAddress } from "./invoice";
import {
  MAX_DESCRIPTION_LENGTH,
  MAX_ITEMS,
  MAX_PAYMENT_TERMS,
  MIN_ITEMS,
} from "../constants/form";

export interface InvoiceFormItem {
  name: string;
  quantity: number;
  price: number;
}

export interface InvoiceFormState {
  clientId: string | null;
  clientName: string;
  clientEmail: string;
  clientAddress: InvoiceAddress;
  senderAddress: InvoiceAddress;
  createdAt: string;
  paymentTerms: number;
  paymentDue: string;
  description: string;
  items: InvoiceFormItem[];
}

export interface InvoicePostBody {
  clientId?: string;
  client?: {
    name: string;
    email?: string | null;
    address?: Partial<InvoiceAddress>;
  };
  description: string;
  status?: "draft" | "pending";
  paymentTerms: number;
  createdAt: string;
  paymentDue: string;
  senderAddress?: Partial<InvoiceAddress>;
  items: InvoiceFormItem[];
}

export interface InvoicePatchBody {
  description?: string;
  paymentTerms?: number;
  createdAt?: string;
  paymentDue?: string;
  senderAddress?: Partial<InvoiceAddress>;
  items?: InvoiceFormItem[];
}

const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;

export const invoiceFormSchema = z
  .object({
    clientId: z.string().nullable(),
    clientName: z.string(),
    clientEmail: z.string(),
    createdAt: z.string().regex(isoDateRegex, "Use YYYY-MM-DD"),
    paymentTerms: z
      .number()
      .int("Whole days only")
      .min(0, "Cannot be negative")
      .max(MAX_PAYMENT_TERMS, `Max ${MAX_PAYMENT_TERMS} days`),
    paymentDue: z.string().regex(isoDateRegex, "Use YYYY-MM-DD"),
    description: z
      .string()
      .trim()
      .min(1, "Description is required")
      .max(MAX_DESCRIPTION_LENGTH, `Max ${MAX_DESCRIPTION_LENGTH} characters`),
    items: z
      .array(
        z.object({
          name: z.string().trim().min(1, "Item name is required"),
          quantity: z.number().int("Whole units only").positive("Must be > 0"),
          price: z.number().min(0, "Cannot be negative"),
        }),
      )
      .min(MIN_ITEMS, "Add at least one item")
      .max(MAX_ITEMS, `Max ${MAX_ITEMS} items`),
  })
  .superRefine((data, ctx) => {
    if (!data.clientId && !data.clientName.trim()) {
      ctx.addIssue({
        code: "custom",
        path: ["clientName"],
        message: "Client name is required",
      });
    }
    if (
      isoDateRegex.test(data.createdAt) &&
      isoDateRegex.test(data.paymentDue) &&
      data.paymentDue < data.createdAt
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["paymentDue"],
        message: "Must be on or after invoice date",
      });
    }
  });

export type InvoiceFormSchema = z.infer<typeof invoiceFormSchema>;
