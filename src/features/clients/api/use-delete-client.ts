import { useMutation, useQueryClient } from "@tanstack/react-query";
import { clientsKeys } from "./use-clients";
import { parseApiError, showApiError } from "@/lib/api-error";

const deleteClient = async (id: string): Promise<void> => {
  const res = await fetch(`/api/v1/clients/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  if (!res.ok) throw await parseApiError(res);
};

export const useDeleteClient = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteClient(id),
    onSuccess: (_data, id) => {
      qc.invalidateQueries({ queryKey: clientsKeys.list() });
      qc.removeQueries({ queryKey: clientsKeys.detail(id) });
    },
    onError: showApiError,
  });
};
