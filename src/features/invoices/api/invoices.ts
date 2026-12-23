import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  BatchResult,
  EmailInput,
  InvoiceDetail,
  InvoiceInput,
  InvoicePatch,
  InvoiceSummary,
  PaymentInput,
} from "@shared/contract";
import { isChangedElsewhere, showApiError } from "@/lib/api-error";
import { runBatch } from "@/lib/batch-result";
import { apiUrl, fetchAll, http } from "@/lib/http";
import { keys, refreshMoney } from "@/lib/query-keys";

type ArchivedFilter = "true" | "false" | "all";

const pathOf = (id: string) => `/invoices/${encodeURIComponent(id)}`;

export const invoicePdfUrl = (id: string) => apiUrl(`${pathOf(id)}/pdf`);

export const useInvoices = (params: { archived?: ArchivedFilter; clientId?: string } = {}) => {
  const query = { archived: params.archived ?? "all", clientId: params.clientId };
  return useQuery({
    queryKey: [...keys.invoices, "list", query],
    queryFn: () => fetchAll<InvoiceSummary>("/invoices", query),
  });
};

export const useInvoice = (id: string | undefined) =>
  useQuery({
    queryKey: keys.invoice(id ?? ""),
    queryFn: () => http.get<InvoiceDetail>(pathOf(id ?? "")),
    enabled: Boolean(id),
  });

const useInvoiceMutation = <V>(mutationFn: (vars: V) => Promise<InvoiceDetail>) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: async (invoice) => {
      await refreshMoney(qc);
      qc.setQueryData(keys.invoice(invoice.id), invoice);
    },
    onError: (error) => {
      if (isChangedElsewhere(error)) void qc.invalidateQueries({ queryKey: keys.invoices });
    },
  });
};

export const useCreateInvoice = () =>
  useInvoiceMutation((body: InvoiceInput) => http.post<InvoiceDetail>("/invoices", body));

export const useUpdateInvoice = () =>
  useInvoiceMutation(({ id, body }: { id: string; body: InvoicePatch }) =>
    http.patch<InvoiceDetail>(pathOf(id), body),
  );

const useInvoiceAction = (action: "issue" | "void" | "duplicate") =>
  useInvoiceMutation((id: string) => http.post<InvoiceDetail>(`${pathOf(id)}/${action}`));

export const useIssueInvoice = () => useInvoiceAction("issue");
export const useVoidInvoice = () => useInvoiceAction("void");
export const useDuplicateInvoice = () => useInvoiceAction("duplicate");

const useEmailInvoice = (action: "send" | "remind") =>
  useInvoiceMutation(({ id, body }: { id: string; body: EmailInput }) =>
    http.post<InvoiceDetail>(`${pathOf(id)}/${action}`, body),
  );

export const useSendInvoice = () => useEmailInvoice("send");
export const useRemindInvoice = () => useEmailInvoice("remind");

export const useAddPayment = () =>
  useInvoiceMutation(({ id, body }: { id: string; body: PaymentInput }) =>
    http.post<InvoiceDetail>(`${pathOf(id)}/payments`, body),
  );

export const useRemovePayment = () =>
  useInvoiceMutation(({ id, paymentId }: { id: string; paymentId: string }) =>
    http.delete<InvoiceDetail>(`${pathOf(id)}/payments/${encodeURIComponent(paymentId)}`),
  );

export const useDeleteInvoice = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => http.delete(pathOf(id)),
    onSuccess: (_data, id) => {
      qc.removeQueries({ queryKey: keys.invoice(id) });
      return refreshMoney(qc);
    },
    onError: showApiError,
  });
};

const useInvoiceBatch = (action: "batchArchive" | "batchUnarchive" | "batchDelete") => {
  const qc = useQueryClient();
  return useMutation<BatchResult, unknown, string[]>({
    mutationFn: (ids) => runBatch(`/invoices:${action}`, ids),
    onSettled: () => refreshMoney(qc),
    onError: showApiError,
  });
};

export const useBatchArchiveInvoices = () => useInvoiceBatch("batchArchive");
export const useBatchUnarchiveInvoices = () => useInvoiceBatch("batchUnarchive");
export const useBatchDeleteInvoices = () => useInvoiceBatch("batchDelete");
