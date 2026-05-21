import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Invoice, InvoiceStatus, InvoiceAddress } from "../types/invoice";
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

const patchArchive = async (id: string, archived: boolean): Promise<Invoice | null> => {
  const res = await fetch(`/api/v1/invoices/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ archived }),
  });
  if (res.status === 405 || res.status === 501) {
    console.warn("[invoices] PATCH archive not supported by backend; ignoring.");
    return null;
  }
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || `Archive update failed (${res.status})`);
  }
  const dto = (await res.json()) as ServerInvoiceDto;
  return dtoToInvoice(dto);
};

const buildHook = (archived: boolean) => () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => patchArchive(id, archived),
    onSuccess: (invoice, id) => {
      qc.invalidateQueries({ queryKey: invoicesKeys.list() });
      if (invoice) qc.setQueryData(invoiceDetailKey(id), invoice);
      else qc.invalidateQueries({ queryKey: invoiceDetailKey(id) });
    },
  });
};

export const useArchiveInvoice = buildHook(true);
export const useUnarchiveInvoice = buildHook(false);
