import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { BackupInfo, SessionInfo, SystemInfo } from "@shared/contract";
import { showApiError } from "@/lib/api-error";
import { apiUrl, http, type Query } from "@/lib/http";
import { keys } from "@/lib/query-keys";

export const exportUrl = (kind: "invoices" | "clients" | "payments", filter: Query = {}) =>
  apiUrl(`/export/${kind}.csv`, filter);
export const backupUrl = () => apiUrl("/backup");

export const useSession = () =>
  useQuery({
    queryKey: keys.session,
    queryFn: () => http.get<SessionInfo>("/auth/session"),
    staleTime: Infinity,
  });

export const useSystem = () =>
  useQuery({ queryKey: keys.system, queryFn: () => http.get<SystemInfo>("/system") });

export const useBackups = () =>
  useQuery({ queryKey: keys.backups, queryFn: () => http.get<BackupInfo[]>("/backups") });

const useWholeAppMutation = <V>(mutationFn: (vars: V) => Promise<unknown>) => {
  const qc = useQueryClient();
  return useMutation({ mutationFn, onSuccess: () => qc.resetQueries() });
};

export const useLogin = () =>
  useWholeAppMutation((password: string) => http.post("/auth/login", { password }));
export const useLogout = () => useWholeAppMutation(() => http.post("/auth/logout"));
export const useLoadDemo = () => useWholeAppMutation(() => http.post("/demo"));
export const useClearDemo = () => useWholeAppMutation(() => http.post("/demo/clear"));
export const useRestoreBackup = () =>
  useWholeAppMutation((file: Blob) => http.upload("/restore", file));

export const useTestEmail = () =>
  useMutation({
    mutationFn: (to: string) => http.post("/email/test", { to }),
    onError: showApiError,
  });
