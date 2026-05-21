import { useQuery } from "@tanstack/react-query";
import type { Client } from "../types/client";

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

const CLIENTS_LIMIT = 100;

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

const fetchClients = async (): Promise<Client[]> => {
  const res = await fetch(`/api/v1/clients?limit=${CLIENTS_LIMIT}`);
  if (!res.ok) throw new Error(`Failed to load clients (${res.status})`);
  const json = (await res.json()) as { data: ServerClientDto[] };
  return json.data.map(toClient);
};

export const clientsKeys = {
  all: ["clients"] as const,
  list: () => [...clientsKeys.all, "list"] as const,
  detail: (id: string) => [...clientsKeys.all, "detail", id] as const,
};

export const useClients = () =>
  useQuery({
    queryKey: clientsKeys.list(),
    queryFn: fetchClients,
    staleTime: 60_000,
  });
