import { useQuery } from "@tanstack/react-query";
import type { Invoice, InvoiceStatus } from "../types/invoice";
import { invoicesKeys } from "./use-invoices";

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

const normAddr = (a: ServerAddress) => ({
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

const fetchInvoice = async (id: string): Promise<Invoice> => {
  const res = await fetch(`/api/v1/invoices/${encodeURIComponent(id)}`);
  if (res.status === 404) throw new Error("not-found");
  if (!res.ok) throw new Error(`Failed to load invoice (${res.status})`);
  const dto = (await res.json()) as ServerInvoiceDto;
  return toInvoice(dto);
};

export const invoiceDetailKey = (id: string) =>
  [...invoicesKeys.all, "detail", id] as const;

export const useInvoice = (id: string | undefined) =>
  useQuery({
    queryKey: invoiceDetailKey(id ?? ""),
    queryFn: () => fetchInvoice(id!),
    enabled: !!id,
    staleTime: 60_000,
    retry: (failureCount, err) => {
      if (err instanceof Error && err.message === "not-found") return false;
      return failureCount < 1;
    },
  });
