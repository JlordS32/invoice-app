import { useMutation, useQueryClient } from "@tanstack/react-query";
import { parseApiError, showApiError } from "@/lib/api-error";
import type {
  BatchRequest,
  BatchResult,
} from "@/lib/batch-result";
import { invoicesKeys } from "./use-invoices";

const batchUnarchiveInvoices = async (ids: string[]): Promise<BatchResult> => {
  const res = await fetch("/api/v1/invoices:batchUnarchive", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ids } satisfies BatchRequest),
  });
  if (!res.ok) throw await parseApiError(res);
  return (await res.json()) as BatchResult;
};

export const useBatchUnarchiveInvoices = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: batchUnarchiveInvoices,
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: invoicesKeys.list() }),
    onError: showApiError,
  });
};
