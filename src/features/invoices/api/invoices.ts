import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  BatchResult,
  EmailInput,
  EmailResult,
  InvoiceDetail,
  InvoiceInput,
  InvoicePatch,
  InvoiceSummary,
  PaymentInput,
  VersionInput,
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

export const useLoadInvoice = () => {
  const qc = useQueryClient();
  return (id: string) =>
    qc.fetchQuery({
      queryKey: keys.invoice(id),
      queryFn: () => http.get<InvoiceDetail>(pathOf(id)),
      staleTime: 0,
    });
};

const useMoneyMutation = <V, R>(
  mutationFn: (vars: V) => Promise<R>,
  invoiceOf: (result: R) => InvoiceDetail,
) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: async (result) => {
      const invoice = invoiceOf(result);
      await refreshMoney(qc);
      qc.setQueryData(keys.invoice(invoice.id), invoice);
    },
    onError: (error) => {
      if (isChangedElsewhere(error)) void qc.invalidateQueries({ queryKey: keys.invoices });
    },
  });
};

const useInvoiceMutation = <V>(mutationFn: (vars: V) => Promise<InvoiceDetail>) =>
  useMoneyMutation(mutationFn, (invoice) => invoice);

export const useCreateInvoice = () =>
  useInvoiceMutation((body: InvoiceInput) => http.post<InvoiceDetail>("/invoices", body));

export const useUpdateInvoice = () =>
  useInvoiceMutation(({ id, body }: { id: string; body: InvoicePatch }) =>
    http.patch<InvoiceDetail>(pathOf(id), body),
  );

const useVersionedAction = (action: "issue" | "mark-sent" | "void") =>
  useInvoiceMutation(({ id, version }: Pick<InvoiceDetail, "id" | "version">) =>
    http.post<InvoiceDetail>(`${pathOf(id)}/${action}`, { version } satisfies VersionInput),
  );

export const useIssueInvoice = () => useVersionedAction("issue");
export const useMarkSent = () => useVersionedAction("mark-sent");
export const useVoidInvoice = () => useVersionedAction("void");
export const useDuplicateInvoice = () =>
  useInvoiceMutation((id: string) => http.post<InvoiceDetail>(`${pathOf(id)}/duplicate`));

const useEmailInvoice = (action: "send" | "remind") =>
  useMoneyMutation(
    ({ id, body }: { id: string; body: EmailInput }) =>
      http.post<EmailResult>(`${pathOf(id)}/${action}`, body),
    ({ invoice }) => invoice,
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
