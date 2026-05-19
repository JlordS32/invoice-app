import { useMutation, useQueryClient } from "@tanstack/react-query";
import { invoicesKeys } from "./use-invoices";
import { invoiceDetailKey } from "./use-invoice";

const deleteInvoice = async (id: string): Promise<void> => {
  const res = await fetch(`/api/v1/invoices/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  if (res.status === 405 || res.status === 501) {
    console.warn("[invoices] DELETE not supported by backend; ignoring.");
    return;
  }
  if (!res.ok && res.status !== 404) throw new Error(`Delete failed (${res.status})`);
};

export const useDeleteInvoice = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteInvoice(id),
    onSuccess: (_data, id) => {
      qc.invalidateQueries({ queryKey: invoicesKeys.list() });
      qc.removeQueries({ queryKey: invoiceDetailKey(id) });
    },
  });
};
