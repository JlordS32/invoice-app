import type { QueryClient } from "@tanstack/react-query";

export const keys = {
  invoices: ["invoices"] as const,
  invoice: (id: string) => ["invoices", "detail", id] as const,
  clients: ["clients"] as const,
  client: (id: string) => ["clients", "detail", id] as const,
  events: ["events"] as const,
  reports: ["reports"] as const,
  recurring: ["recurring"] as const,
  settings: ["settings"] as const,
  system: ["system"] as const,
  session: ["session"] as const,
  backups: ["backups"] as const,
};

export const refreshMoney = (qc: QueryClient) =>
  Promise.all(
    [
      keys.invoices,
      keys.clients,
      keys.events,
      keys.reports,
      keys.recurring,
      keys.settings,
      keys.system,
    ].map((queryKey) => qc.invalidateQueries({ queryKey })),
  );
