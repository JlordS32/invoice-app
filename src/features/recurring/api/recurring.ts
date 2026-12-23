import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { InvoiceSummary, Page, RecurringDto, RecurringInput, RecurringPatch } from "@shared/contract";
import { isChangedElsewhere } from "@/lib/api-error";
import { http } from "@/lib/http";
import { keys, refreshMoney } from "@/lib/query-keys";

export const useRecurring = () =>
  useQuery({ queryKey: keys.recurring, queryFn: () => http.get<RecurringDto[]>("/recurring") });

const useRecurringMutation = <V, R>(mutationFn: (vars: V) => Promise<R>) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => refreshMoney(qc),
    onError: (error) => {
      if (isChangedElsewhere(error)) void qc.invalidateQueries({ queryKey: keys.recurring });
    },
  });
};

const countInvoices = async (clientId: string): Promise<number> => {
  const query = { clientId, archived: "all", limit: 1 };
  return (await http.get<Page<InvoiceSummary>>("/invoices", query)).total;
};

const withDraftsMade = async (clientId: string, save: () => Promise<RecurringDto>) => {
  const before = await countInvoices(clientId);
  await save();
  const after = await countInvoices(clientId).catch(() => before);
  return { draftsMade: Math.max(0, after - before) };
};

export const useCreateRecurring = () =>
  useRecurringMutation((body: RecurringInput) =>
    withDraftsMade(body.clientId, () => http.post<RecurringDto>("/recurring", body)),
  );
export const useUpdateRecurring = () =>
  useRecurringMutation(
    ({ id, clientId, body }: { id: string; clientId: string; body: RecurringPatch }) =>
      withDraftsMade(clientId, () => http.patch<RecurringDto>(`/recurring/${id}`, body)),
  );
export const useDeleteRecurring = () =>
  useRecurringMutation((id: string) => http.delete(`/recurring/${id}`));
