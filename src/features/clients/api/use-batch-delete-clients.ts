import { useMutation, useQueryClient } from "@tanstack/react-query";
import { parseApiError, showApiError } from "@/lib/api-error";
import type {
  BatchRequest,
  BatchResult,
} from "@/lib/batch-result";
import { clientsKeys } from "./use-clients";

const batchDeleteClients = async (ids: string[]): Promise<BatchResult> => {
  const res = await fetch("/api/v1/clients:batchDelete", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ids } satisfies BatchRequest),
  });
  if (!res.ok) throw await parseApiError(res);
  return (await res.json()) as BatchResult;
};

export const useBatchDeleteClients = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: batchDeleteClients,
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: clientsKeys.list() }),
    onError: showApiError,
  });
};
