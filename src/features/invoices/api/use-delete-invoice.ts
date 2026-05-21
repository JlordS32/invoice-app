import { useMutation, useQueryClient } from "@tanstack/react-query";
import { invoicesKeys } from "./use-invoices";
import { invoiceDetailKey } from "./use-invoice";
import { parseApiError, showApiError } from "@/lib/api-error";

const deleteInvoice = async (id: string): Promise<void> => {
  const res = await fetch(`/api/v1/invoices/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  if (!res.ok) throw await parseApiError(res);
};

export const useDeleteInvoice = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteInvoice(id),
    onSuccess: (_data, id) => {
      qc.invalidateQueries({ queryKey: invoicesKeys.list() });
      qc.removeQueries({ queryKey: invoiceDetailKey(id) });
    },
    onError: showApiError,
  });
};
