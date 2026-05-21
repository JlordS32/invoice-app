import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Client } from "../types/client";
import { clientsKeys } from "./use-clients";
import { parseApiError, showApiError } from "@/lib/api-error";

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

export interface ClientPostBody {
  name: string;
  email: string;
  phone: string;
  address: {
    street: string;
    city: string;
    postCode: string;
    country: string;
  };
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

const postClient = async (body: ClientPostBody): Promise<Client> => {
  const res = await fetch("/api/v1/clients", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw await parseApiError(res);
  const dto = (await res.json()) as ServerClientDto;
  return toClient(dto);
};

export const useCreateClient = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: postClient,
    onSuccess: (client) => {
      qc.invalidateQueries({ queryKey: clientsKeys.list() });
      qc.setQueryData(clientsKeys.detail(client.id), client);
    },
    onError: showApiError,
  });
};
