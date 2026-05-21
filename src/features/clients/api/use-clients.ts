import { useQuery } from "@tanstack/react-query";
import type { Client } from "../types/client";
import { CLIENTS_FETCH_LIMIT } from "../constants/api";
import { parseApiError } from "@/lib/api-error";

interface ServerAddress {
  street: string | null;
  city: string | null;
  postCode: string | null;
  country: string | null;
}

interface ServerClientDto {
  id: string;
  name: string;
  email: string | null;
  phone?: string | null;
  address: ServerAddress;
  createdAt: number | string;
  archived?: boolean;
}

interface ServerClientListResponse {
  data: ServerClientDto[];
  total: number;
  limit: number;
  offset: number;
}

export type ClientsArchivedFilter = "true" | "false" | "all";

interface FetchResult {
  clients: Client[];
  total: number;
}

const normAddr = (a: ServerAddress) => ({
  street: a.street ?? "",
  city: a.city ?? "",
  postCode: a.postCode ?? "",
  country: a.country ?? "",
});

const toIsoString = (v: number | string) =>
  typeof v === "number" ? new Date(v).toISOString() : v;

const toClient = (dto: ServerClientDto): Client => ({
  id: dto.id,
  name: dto.name,
  email: dto.email ?? "",
  phone: dto.phone ?? "",
  address: normAddr(dto.address),
  createdAt: toIsoString(dto.createdAt),
  archived: dto.archived ?? false,
});

// TODO: switch to server-driven pagination (offset/limit) when we wire infinite scroll.
const fetchClients = async (
  archived: ClientsArchivedFilter,
): Promise<FetchResult> => {
  const res = await fetch(
    `/api/v1/clients?limit=${CLIENTS_FETCH_LIMIT}&archived=${archived}`,
  );
  if (!res.ok) throw await parseApiError(res);
  const json = (await res.json()) as ServerClientListResponse;
  return {
    clients: json.data.map(toClient),
    total: json.total ?? json.data.length,
  };
};

export const clientsKeys = {
  all: ["clients"] as const,
  list: () => [...clientsKeys.all, "list"] as const,
  detail: (id: string) => [...clientsKeys.all, "detail", id] as const,
};

export interface UseClientsParams {
  archived?: ClientsArchivedFilter;
}

export const useClients = (params?: UseClientsParams) => {
  const archived = params?.archived ?? "all";
  const query = useQuery({
    queryKey: [...clientsKeys.list(), { archived }],
    queryFn: () => fetchClients(archived),
    staleTime: 60_000,
  });
  return {
    ...query,
    data: query.data?.clients,
    total: query.data?.total ?? 0,
  };
};
