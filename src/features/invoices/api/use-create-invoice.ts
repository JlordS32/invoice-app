import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Invoice, InvoiceStatus, InvoiceAddress } from "../types/invoice";
import type { InvoicePostBody } from "../types/invoice-form";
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

const toInvoice = (dto: ServerInvoiceDto): Invoice => ({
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

const postInvoice = async (body: InvoicePostBody): Promise<Invoice> => {
  const res = await fetch("/api/v1/invoices", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw await parseApiError(res);
  const dto = (await res.json()) as ServerInvoiceDto;
  return toInvoice(dto);
};

export const useCreateInvoice = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: postInvoice,
    onSuccess: (invoice) => {
      qc.invalidateQueries({ queryKey: invoicesKeys.list() });
      qc.setQueryData(invoiceDetailKey(invoice.id), invoice);
    },
    onError: showApiError,
  });
};
