import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { RecurringDto, RecurringInput } from "@shared/contract";
import { showApiError } from "@/lib/api-error";
import { http } from "@/lib/http";
import { keys, refreshMoney } from "@/lib/query-keys";

export const useRecurring = () =>
  useQuery({ queryKey: keys.recurring, queryFn: () => http.get<RecurringDto[]>("/recurring") });

const useRecurringMutation = <V>(mutationFn: (vars: V) => Promise<unknown>) => {
  const qc = useQueryClient();
  return useMutation({ mutationFn, onSuccess: () => refreshMoney(qc), onError: showApiError });
};

export const useCreateRecurring = () =>
  useRecurringMutation((body: RecurringInput) => http.post<RecurringDto>("/recurring", body));
export const useUpdateRecurring = () =>
  useRecurringMutation(({ id, body }: { id: string; body: Partial<RecurringInput> }) =>
    http.patch<RecurringDto>(`/recurring/${id}`, body),
  );
export const useDeleteRecurring = () =>
  useRecurringMutation((id: string) => http.delete(`/recurring/${id}`));
