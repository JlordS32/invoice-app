import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Client } from "../types/client";
import type { ClientPostBody } from "./use-create-client";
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

export type ClientPatchBody = Partial<ClientPostBody>;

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

const patchClient = async (
  id: string,
  body: ClientPatchBody,
): Promise<Client> => {
  const res = await fetch(`/api/v1/clients/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw await parseApiError(res);
  const dto = (await res.json()) as ServerClientDto;
  return toClient(dto);
};

export interface UpdateClientVariables {
  id: string;
  body: ClientPatchBody;
}

export const useUpdateClient = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: UpdateClientVariables) => patchClient(id, body),
    onSuccess: (client) => {
      qc.invalidateQueries({ queryKey: clientsKeys.list() });
      qc.setQueryData(clientsKeys.detail(client.id), client);
    },
    onError: showApiError,
  });
};
