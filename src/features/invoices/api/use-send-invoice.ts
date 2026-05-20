import { useMutation, useQueryClient } from "@tanstack/react-query";
import { invoicesKeys } from "./use-invoices";

export interface SendInvoicePayload {
  id: string;
  to: string;
  cc?: string;
  subject: string;
  body: string;
}

const sendInvoice = async (payload: SendInvoicePayload): Promise<void> => {
  const { id, ...rest } = payload;
  const res = await fetch(`/api/v1/invoices/${encodeURIComponent(id)}/send`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(rest),
  });
  if (res.status === 404 || res.status === 405 || res.status === 501) {
    console.warn("[invoices] /send not supported by backend; ignoring.");
    return;
  }
  if (!res.ok) throw new Error(`Send failed (${res.status})`);
};

export const useSendInvoice = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: sendInvoice,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: invoicesKeys.list() });
    },
  });
};
