import { useQuery } from "@tanstack/react-query";
import type { Invoice, InvoiceStatus } from "../types/invoice";
import { INVOICES_FETCH_LIMIT } from "../constants/api";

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

const fetchInvoices = async (): Promise<Invoice[]> => {
  const res = await fetch(`/api/v1/invoices?limit=${INVOICES_FETCH_LIMIT}`);
  if (!res.ok) throw new Error(`Failed to load invoices (${res.status})`);
  const json = (await res.json()) as { data: ServerInvoiceDto[] };
  return json.data.map(toInvoice);
};

export const invoicesKeys = {
  all: ["invoices"] as const,
  list: () => [...invoicesKeys.all, "list"] as const,
};

export const useInvoices = () =>
  useQuery({
    queryKey: invoicesKeys.list(),
    queryFn: fetchInvoices,
    staleTime: 60_000,
  });
