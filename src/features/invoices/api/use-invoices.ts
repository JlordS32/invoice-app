import { useQuery } from "@tanstack/react-query";
import type { Invoice, InvoiceStatus } from "../types/invoice";
import { INVOICES_FETCH_LIMIT } from "../constants/api";
import { parseApiError } from "@/lib/api-error";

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

interface ServerInvoiceListResponse {
  data: ServerInvoiceDto[];
  total: number;
  limit: number;
  offset: number;
}

export type InvoicesArchivedFilter = "true" | "false" | "all";

interface FetchResult {
  invoices: Invoice[];
  total: number;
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

// TODO: switch to server-driven pagination (offset/limit) when we wire infinite scroll.
const fetchInvoices = async (
  archived: InvoicesArchivedFilter,
): Promise<FetchResult> => {
  const res = await fetch(
    `/api/v1/invoices?limit=${INVOICES_FETCH_LIMIT}&archived=${archived}`,
  );
  if (!res.ok) throw await parseApiError(res);
  const json = (await res.json()) as ServerInvoiceListResponse;
  return {
    invoices: json.data.map(toInvoice),
    total: json.total ?? json.data.length,
  };
};

export const invoicesKeys = {
  all: ["invoices"] as const,
  list: () => [...invoicesKeys.all, "list"] as const,
};

export interface UseInvoicesParams {
  archived?: InvoicesArchivedFilter;
}

export const useInvoices = (params?: UseInvoicesParams) => {
  const archived = params?.archived ?? "all";
  const query = useQuery({
    queryKey: [...invoicesKeys.list(), { archived }],
    queryFn: () => fetchInvoices(archived),
    staleTime: 60_000,
  });
  return {
    ...query,
    data: query.data?.invoices,
    total: query.data?.total ?? 0,
  };
};
