import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Invoice, InvoiceStatus, InvoiceAddress } from "../types/invoice";
import type { InvoicePatchBody } from "../types/invoice-form";
import { invoicesKeys } from "./use-invoices";
import { invoiceDetailKey } from "./use-invoice";
import { parseApiError, showApiError } from "@/lib/api-error";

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

const markPaid = async (id: string): Promise<Invoice> => {
  const res = await fetch(
    `/api/v1/invoices/${encodeURIComponent(id)}/mark-paid`,
    { method: "POST" },
  );
  if (!res.ok) throw await parseApiError(res);
  const dto = (await res.json()) as ServerInvoiceDto;
  return dtoToInvoice(dto);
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
  if (!res.ok) throw await parseApiError(res);
  const dto = (await res.json()) as ServerInvoiceDto;
  return dtoToInvoice(dto);
};

export const useMarkInvoicePaid = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => markPaid(id),
    onSuccess: (invoice, id) => {
      qc.invalidateQueries({ queryKey: invoicesKeys.list() });
      qc.setQueryData(invoiceDetailKey(id), invoice);
    },
    onError: showApiError,
  });
};

export interface UpdateInvoiceVariables {
  id: string;
  body: InvoicePatchBody;
}

export const useUpdateInvoice = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: UpdateInvoiceVariables) =>
      patchInvoiceFull(id, body),
    onSuccess: (invoice) => {
      qc.invalidateQueries({ queryKey: invoicesKeys.list() });
      qc.setQueryData(invoiceDetailKey(invoice.id), invoice);
    },
    onError: showApiError,
  });
};
