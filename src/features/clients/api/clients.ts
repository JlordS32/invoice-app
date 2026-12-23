import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { BatchResult, ClientDto, ClientInput, ClientPatch } from "@shared/contract";
import { showApiError } from "@/lib/api-error";
import { runBatch } from "@/lib/batch-result";
import { fetchAll, http } from "@/lib/http";
import { keys, refreshMoney } from "@/lib/query-keys";

type ArchivedFilter = "true" | "false" | "all";

const pathOf = (id: string) => `/clients/${encodeURIComponent(id)}`;

export const useClients = (params: { archived?: ArchivedFilter } = {}) => {
  const query = { archived: params.archived ?? "all" };
  return useQuery({
    queryKey: [...keys.clients, "list", query],
    queryFn: () => fetchAll<ClientDto>("/clients", query),
  });
};

export const useClient = (id: string | undefined) =>
  useQuery({
    queryKey: keys.client(id ?? ""),
    queryFn: () => http.get<ClientDto>(pathOf(id ?? "")),
    enabled: Boolean(id),
  });

export const useCreateClient = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: ClientInput) => http.post<ClientDto>("/clients", body),
    onSuccess: () => refreshMoney(qc),
  });
};

export const useUpdateClient = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: ClientPatch }) =>
      http.patch<ClientDto>(pathOf(id), body),
    onSuccess: () => refreshMoney(qc),
  });
};

export const useDeleteClient = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => http.delete(pathOf(id)),
    onSuccess: (_data, id) => {
      qc.removeQueries({ queryKey: keys.client(id) });
      return refreshMoney(qc);
    },
    onError: showApiError,
  });
};

const useClientBatch = (action: "batchArchive" | "batchUnarchive" | "batchDelete") => {
  const qc = useQueryClient();
  return useMutation<BatchResult, unknown, string[]>({
    mutationFn: (ids) => runBatch(`/clients:${action}`, ids),
    onSettled: () => refreshMoney(qc),
    onError: showApiError,
  });
};

export const useBatchArchiveClients = () => useClientBatch("batchArchive");
export const useBatchUnarchiveClients = () => useClientBatch("batchUnarchive");
export const useBatchDeleteClients = () => useClientBatch("batchDelete");
