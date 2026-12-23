import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { RecurringDto, RecurringInput, RecurringPatch } from "@shared/contract";
import { isChangedElsewhere } from "@/lib/api-error";
import { http } from "@/lib/http";
import { keys, refreshMoney } from "@/lib/query-keys";

export const useRecurring = () =>
  useQuery({ queryKey: keys.recurring, queryFn: () => http.get<RecurringDto[]>("/recurring") });

const useRecurringMutation = <V>(mutationFn: (vars: V) => Promise<unknown>) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => refreshMoney(qc),
    onError: (error) => {
      if (isChangedElsewhere(error)) void qc.invalidateQueries({ queryKey: keys.recurring });
    },
  });
};

export const useCreateRecurring = () =>
  useRecurringMutation((body: RecurringInput) => http.post<RecurringDto>("/recurring", body));
export const useUpdateRecurring = () =>
  useRecurringMutation(({ id, body }: { id: string; body: RecurringPatch }) =>
    http.patch<RecurringDto>(`/recurring/${id}`, body),
  );
export const useDeleteRecurring = () =>
  useRecurringMutation((id: string) => http.delete(`/recurring/${id}`));
