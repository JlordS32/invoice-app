import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Invoice, InvoiceStatus, InvoiceAddress } from "../types/invoice";
import type { InvoicePatchBody } from "../types/invoice-form";
import { invoicesKeys } from "./use-invoices";
import { invoiceDetailKey } from "./use-invoice";

interface ServerAddress {
  street: string | null;
  city: string | null;
  postCode: string | null;
  country: string | null;
}

interface ServerInvoiceDto {
  id: string;
  status: InvoiceStatus;
  storedStatus: InvoiceStatus;
  description: string;
  paymentTerms: number;
  createdAt: string;
  paymentDue: string;
  total: number;
  senderAddress: ServerAddress;
  client: {
    id: string;
    name: string;
    email: string | null;
    address: ServerAddress;
  };
  items: { name: string; quantity: number; price: number; total: number }[];
  archived?: boolean;
}

const normAddr = (a: ServerAddress): InvoiceAddress => ({
  street: a.street ?? "",
  city: a.city ?? "",
  postCode: a.postCode ?? "",
  country: a.country ?? "",
});

const dtoToInvoice = (dto: ServerInvoiceDto): Invoice => ({
  id: dto.id,
  createdAt: dto.createdAt,
  paymentDue: dto.paymentDue,
  description: dto.description,
  paymentTerms: dto.paymentTerms,
  clientId: dto.client.id,
  clientName: dto.client.name,
  clientEmail: dto.client.email ?? "",
  status: dto.status,
  senderAddress: normAddr(dto.senderAddress),
  clientAddress: normAddr(dto.client.address),
  items: dto.items,
  total: dto.total,
  archived: dto.archived ?? false,
});

interface StatusOnlyPayload {
  status: InvoiceStatus;
}

const patchInvoiceStatus = async (
  id: string,
  body: StatusOnlyPayload,
): Promise<Invoice> => {
  const res = await fetch(`/api/v1/invoices/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Update failed (${res.status})`);
  return (await res.json()) as Invoice;
};

const patchInvoiceFull = async (
  id: string,
  body: InvoicePatchBody,
): Promise<Invoice> => {
  const res = await fetch(`/api/v1/invoices/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || `Update failed (${res.status})`);
  }
  const dto = (await res.json()) as ServerInvoiceDto;
  return dtoToInvoice(dto);
};

export const useMarkInvoicePaid = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => patchInvoiceStatus(id, { status: "paid" }),
    onSuccess: (_data, id) => {
      qc.invalidateQueries({ queryKey: invoicesKeys.list() });
      qc.invalidateQueries({ queryKey: invoiceDetailKey(id) });
    },
  });
};

export interface UpdateInvoiceVariables {
  id: string;
  body: InvoicePatchBody;
}

export const useUpdateInvoice = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: UpdateInvoiceVariables) => patchInvoiceFull(id, body),
    onSuccess: (invoice) => {
      qc.invalidateQueries({ queryKey: invoicesKeys.list() });
      qc.setQueryData(invoiceDetailKey(invoice.id), invoice);
    },
  });
};
