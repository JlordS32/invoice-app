import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Client } from "../types/client";
import { clientsKeys } from "./use-clients";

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

const patchArchive = async (id: string, archived: boolean): Promise<Client | null> => {
  const res = await fetch(`/api/v1/clients/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ archived }),
  });
  if (res.status === 405 || res.status === 501) {
    console.warn("[clients] PATCH archive not supported by backend; ignoring.");
    return null;
  }
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || `Archive update failed (${res.status})`);
  }
  const dto = (await res.json()) as ServerClientDto;
  return toClient(dto);
};

const buildHook = (archived: boolean) => () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => patchArchive(id, archived),
    onSuccess: (client, id) => {
      qc.invalidateQueries({ queryKey: clientsKeys.list() });
      if (client) qc.setQueryData(clientsKeys.detail(id), client);
      else qc.invalidateQueries({ queryKey: clientsKeys.detail(id) });
    },
  });
};

export const useArchiveClient = buildHook(true);
export const useUnarchiveClient = buildHook(false);
