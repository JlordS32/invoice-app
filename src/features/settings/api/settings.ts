import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Settings, SettingsPatch } from "@shared/contract";
import { http } from "@/lib/http";
import { keys } from "@/lib/query-keys";

export const useSettings = () =>
  useQuery({
    queryKey: keys.settings,
    queryFn: () => http.get<Settings>("/settings"),
    staleTime: Infinity,
  });

export const useSaveSettings = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (patch: SettingsPatch) => http.patch<Settings>("/settings", patch),
    onSuccess: (settings) => {
      qc.setQueryData(keys.settings, settings);
      return Promise.all(
        [keys.system, keys.invoices, keys.reports].map((queryKey) =>
          qc.invalidateQueries({ queryKey }),
        ),
      );
    },
  });
};
