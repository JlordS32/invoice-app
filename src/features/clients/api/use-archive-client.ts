import { useMutation, useQueryClient } from "@tanstack/react-query";
import { clientsKeys } from "./use-clients";

const archiveClient = async (id: string): Promise<void> => {
  const res = await fetch(`/api/v1/clients/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  if (res.status === 405 || res.status === 501) {
    console.warn("[clients] DELETE not supported by backend; ignoring.");
    return;
  }
  if (!res.ok && res.status !== 404) {
    throw new Error(`Archive failed (${res.status})`);
  }
};

export const useArchiveClient = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => archiveClient(id),
    onSuccess: (_data, id) => {
      qc.invalidateQueries({ queryKey: clientsKeys.list() });
      qc.removeQueries({ queryKey: clientsKeys.detail(id) });
    },
  });
};
